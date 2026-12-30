import { timingSafeEqual } from 'node:crypto';
import { db, env, check, id, mobile, audit } from './common.js';
import { ready, withMaterials } from './catalog.js';
import { z } from 'zod';
const base = 'https://api.mayar.id/hl/v2/';
const origins = ['https://app.eduwikan.id', 'https://eduwikan.id'];
const origin = env.APP_ORIGIN?.replace(/\/$/, '');
export function paymentIssues() {
  const issues = [];
  if (env.PAYMENTS_ENABLED !== 'true') issues.push('Set PAYMENTS_ENABLED=true');
  if (env.MAYAR_SANDBOX !== 'false') issues.push('Set MAYAR_SANDBOX=false');
  if (!origins.includes(origin)) issues.push('Periksa APP_ORIGIN untuk domain Eduwikan');
  if (!env.MAYAR_API_KEY?.trim()) issues.push('Isi MAYAR_API_KEY dengan akses Read & Write');
  if (!z.uuid().safeParse(env.MAYAR_USER_ID).success) issues.push('Periksa MAYAR_USER_ID');
  if (!(env.MAYAR_WEBHOOK_TOKEN?.trim().length >= 32))
    issues.push('Isi MAYAR_WEBHOOK_TOKEN minimal 32 karakter');
  return issues;
}
export function enabled() {
  return paymentIssues().length === 0;
}
async function mayar(path, body) {
  const response = await fetch(base + path, {
    method: body ? 'POST' : 'GET',
    redirect: 'error',
    signal: AbortSignal.timeout(12000),
    headers: { Authorization: 'Bearer ' + env.MAYAR_API_KEY, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const result = await response.json().catch(() => null);
  // Only retry the documented rejection that explicitly confirms no redirect was saved.
  if (
    body?.redirectUrl &&
    response.status === 400 &&
    result?.statusCode === 400 &&
    result.messages === 'redirectUrl is not supported on payment requests and was not saved'
  ) {
    return mayar(path, { ...body, redirectUrl: undefined });
  }
  check(
    response.ok &&
      Number.isInteger(result?.statusCode) &&
      result.statusCode >= 200 &&
      result.statusCode < 300,
    502,
    'Mayar belum dapat memproses permintaan. Periksa status tagihan sebelum mencoba lagi.',
  );
  const { data } = result;
  check(z.uuid().safeParse(data?.id).success, 502, 'ID pembayaran Mayar tidak valid.');
  return data;
}

// Only expose active channels that Single Payment Request accepts without extra credentials.
const labels = {
  qris: 'QRIS',
  'ewallet/dana': 'DANA',
  'ewallet/gopay': 'GoPay',
  'ewallet/shopeepay': 'ShopeePay',
  'ewallet/linkaja': 'LinkAja',
  'va/mandiri': 'Mandiri',
  'va/bri': 'BRI',
  'va/bni': 'BNI',
  'va/bsi': 'BSI',
  'va/permata': 'Permata',
  'va/cimb': 'CIMB Niaga',
  'va/bjb': 'BJB',
};
let channels;
let loading;
export async function paymentMethods() {
  if (channels?.until > Date.now()) return channels.methods;
  if (!loading) {
    loading = mayar('payment-channels')
      .then((data) => {
        check(data.userId === env.MAYAR_USER_ID && Array.isArray(data.config), 502);
        const active = new Set(
          data.config
            .filter((c) => c.status === true)
            .map((c) => (c.type === 'qris' ? 'qris' : c.type + '/' + String(c.code).toLowerCase())),
        );
        const methods = Object.entries(labels)
          .filter(([id]) => active.has(id))
          .map(([id, label]) => ({ id, label }));
        channels = { methods, until: Date.now() + 300000 };
        return methods;
      })
      .finally(() => {
        loading = undefined;
      });
  }
  return loading;
}
function paymentCode(method, data) {
  // Only use codes returned by Mayar for this request. A checkout URL is not a QRIS code.
  const value = data.paymentCode ?? data.payment?.code ?? data.qrisString ?? data.virtualAccountNumber;
  if (typeof value !== 'string') return null;
  if (method === 'qris' && /^000201[ -~]{20,1500}6304[0-9A-Fa-f]{4}$/.test(value)) return value;
  if (method?.startsWith('va/') && /^\d{8,24}$/.test(value)) return value;
  return null;
}
export function instructions(order) {
  const active = order.status === 'PENDING' && order.expiresAt > new Date();
  return {
    id: order.id,
    amount: order.total,
    expiresAt: order.expiresAt,
    method: order.paymentMethod,
    label: labels[order.paymentMethod] || 'Mayar',
    code: active ? order.paymentCode : null,
    link: active ? order.paymentUrl : null,
  };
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
      return res.json(instructions(current));
    }
  }
  const phone = mobile.parse(req.body.mobile);
  const method = req.body.paymentMethod;
  if (method !== undefined) {
    check(
      (await paymentMethods()).some((m) => m.id === method),
      400,
      'Metode pembayaran tidak tersedia.',
    );
  }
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
          paymentMethod: method,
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
    const data = await mayar('payments/create', {
      paymentMethod: method,
      name: req.user.name,
      email: req.user.email,
      mobile: phone,
      amount: order.total,
      expiredAt: expiresAt.toISOString(),
      description: product.title + ' · ' + order.id,
      // In-app checkout stays open until the server confirms payment. Never load a nested dashboard.
      redirectUrl: req.body.embedded === true ? undefined : origin + '/dashboard/produk?order=' + order.id,
    });
    check(
      (data.transactionId == null || z.uuid().safeParse(data.transactionId).success) &&
        URL.canParse(data.link) &&
        (data.amount == null || data.amount === order.total),
      502,
      'Data tagihan Mayar tidak lengkap.',
    );
    const link = new URL(data.link);
    check(
      link.protocol === 'https:' &&
        !link.username &&
        !link.password &&
        !link.port &&
        /(^|\.)(myr\.id|mayar\.id)$/.test(link.hostname),
      502,
      'Domain checkout tidak sesuai mode Mayar. Hubungi admin.',
    );
    const saved = await db.order.update({
      where: { id: order.id },
      data: {
        mayarId: data.id,
        transactionId: data.transactionId,
        paymentUrl: link.href,
        paymentCode: paymentCode(method, data),
      },
    });
    res.json(instructions(saved));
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
  check(env.MAYAR_SANDBOX === 'false' && env.MAYAR_API_KEY && env.MAYAR_USER_ID, 503);
  const data = await mayar('payments/' + encodeURIComponent(order.mayarId));
  check(
    data.id === order.mayarId &&
      data.userId === env.MAYAR_USER_ID &&
      data.amount === order.total &&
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
      data: {
        status: paid ? 'PAID' : 'EXPIRED',
        paidAt: paid ? new Date() : null,
        pendingKey: null,
        paymentCode: null,
      },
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
