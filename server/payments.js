import { timingSafeEqual } from 'node:crypto';
import { db, env, check, id, mobile, audit } from './common.js';
import { ready, withMaterials } from './catalog.js';
const sandbox = env.MAYAR_SANDBOX !== 'false';
const base = sandbox ? 'https://api.mayar.io' : 'https://api.mayar.id';
export function enabled() {
  return (
    env.PAYMENTS_ENABLED === 'true' &&
    !!env.MAYAR_API_KEY &&
    !!env.MAYAR_USER_ID &&
    env.MAYAR_WEBHOOK_TOKEN?.length >= 32 &&
    (!sandbox || env.NODE_ENV !== 'production')
  );
}
async function mayar(path, body) {
  const response = await fetch(base + '/hl/v1/payment/' + path, {
    method: body ? 'POST' : 'GET',
    redirect: 'error',
    signal: AbortSignal.timeout(12000),
    headers: { Authorization: 'Bearer ' + env.MAYAR_API_KEY, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  check(response.ok, 502, 'Mayar belum dapat memproses permintaan. Coba lagi nanti.');
  const { data } = await response.json();
  check(data?.id, 502, 'Data Mayar tidak lengkap');
  return data;
}
export async function checkout(req, res) {
  check(enabled(), 503, 'Pembayaran belum dibuka.');
  const productId = id.parse(req.body.productId);
  const userId = req.user.id;
  const pendingKey = userId + ':' + productId;
  const product = await db.product.findUniqueOrThrow({ where: { id: productId }, include: withMaterials });
  check(ready(product), 409, 'Materi belum lengkap. Checkout belum dibuka.');
  const existing = await db.order.findUnique({ where: { pendingKey } });
  if (existing) {
    await reconcile(existing);
    const current = await db.order.findUniqueOrThrow({ where: { id: existing.id } });
    if (current.status === 'PENDING') {
      check(
        current.paymentUrl && current.total === product.price && current.expiresAt > new Date(),
        409,
        'Tagihan masih diproses. Cek riwayat pembayaran.',
      );
      return res.json({ link: current.paymentUrl });
    }
  }
  const phone = mobile.parse(req.body.mobile);
  const code = req.body.referral;
  const affiliate = code
    ? await db.affiliate.findFirst({
        where: { code: id.parse(code), status: 'APPROVED', userId: { not: userId }, user: { active: true } },
      })
    : null;
  const expiresAt = new Date(Date.now() + 30 * 60000);
  const order = await db.$transaction(
    async (tx) => {
      check(
        !(await tx.enrollment.findFirst({ where: { userId, productId, revokedAt: null } })),
        409,
        'Produk sudah aktif.',
      );
      return tx.order.create({
        data: {
          pendingKey,
          userId,
          expiresAt,
          total: product.price,
          affiliateId: affiliate?.userId,
          items: { create: { productId, price: product.price } },
        },
      });
    },
    { isolationLevel: 'Serializable' },
  );
  try {
    const data = await mayar('create', {
      name: req.user.name,
      email: req.user.email,
      mobile: phone,
      amount: order.total,
      expiredAt: expiresAt.toISOString(),
      description: product.title + ' · ' + order.id,
      redirectUrl: (env.APP_ORIGIN || 'https://eduwikan.id') + '/dashboard/produk?order=' + order.id,
    });
    const link = new URL(data.link);
    check(
      link.protocol === 'https:' && /(^|\.)(myr\.id|mayar\.id|mayar\.io|myr\.io)$/.test(link.hostname),
      502,
      'URL Mayar tidak valid',
    );
    await db.order.update({
      where: { id: order.id },
      data: {
        mayarId: data.id,
        transactionId: data.transactionId || data.transaction_id,
        paymentUrl: link.href,
      },
    });
    res.json({ link: link.href });
  } catch (err) {
    await db.order.updateMany({
      where: { id: order.id, mayarId: null },
      data: { status: 'FAILED', pendingKey: null },
    });
    throw err;
  }
}
export async function reconcile(order) {
  if (!order || order.status !== 'PENDING') return;
  if (!order.mayarId) {
    if (order.expiresAt < new Date())
      await db.order.updateMany({
        where: { id: order.id, mayarId: null },
        data: { pendingKey: null, status: 'FAILED' },
      });
    return;
  }
  check(env.MAYAR_API_KEY && env.MAYAR_USER_ID, 503);
  const data = await mayar(encodeURIComponent(order.mayarId));
  check(
    data.id === order.mayarId &&
      data.userId === env.MAYAR_USER_ID &&
      Number(data.amount) === order.total &&
      data.type === 'payment_request',
    409,
    'Data pembayaran tidak cocok.',
  );
  const paid = data.status === 'paid';
  if (
    !paid &&
    !['expired', 'failed', 'closed'].includes(data.status) &&
    !(data.status === 'unpaid' && order.expiresAt < new Date())
  )
    return;
  await db.$transaction(async (tx) => {
    const updated = await tx.order.updateMany({
      where: { id: order.id, status: 'PENDING' },
      data: { status: paid ? 'PAID' : 'EXPIRED', paidAt: paid ? new Date() : null, pendingKey: null },
    });
    if (!updated.count || !paid) return;
    const items = await tx.orderItem.findMany({ where: { orderId: order.id } });
    for (const { productId } of items) {
      const pair = { userId: order.userId, productId };
      await tx.enrollment.upsert({
        where: { userId_productId: pair },
        create: pair,
        update: { revokedAt: null, grantedAt: new Date() },
      });
    }
    await audit(tx, order.userId, 'pembelian', 'Pembayaran lunas ' + order.id);
  });
}
export async function webhook(req, res) {
  const token = Buffer.from(String(req.query.token || ''));
  const expected = Buffer.from(env.MAYAR_WEBHOOK_TOKEN || '');
  check(expected.length >= 32 && token.length === expected.length && timingSafeEqual(token, expected));
  const { event, data } = req.body;
  if (event === 'payment.received') {
    check(data?.merchantId === env.MAYAR_USER_ID && !!data?.merchantId);
    const keys = [data.id, data.productId, data.transactionId].filter((v) => typeof v === 'string' && v);
    const order = await db.order.findFirst({
      where: { OR: [{ mayarId: { in: keys } }, { transactionId: { in: keys } }] },
    });
    if (order) await reconcile(order);
  }
  res.json({ ok: true });
}
