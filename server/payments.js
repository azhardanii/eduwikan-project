import { readProduct, refreshProduct } from './mayarCatalog.js';
import { findAffiliate, partnerUrl, reconcilePartner, settle } from './affiliates.js';
import { timingSafeEqual } from 'node:crypto';
import { db, env, check, id, mobile, audit } from './common.js';
import { ready, withMaterials } from './catalog.js';
import { z } from 'zod';
const base = 'https://api.mayar.id/hl/v2/';
const origins = ['https://app.eduwikan.id', 'https://eduwikan.id'];
const origin = env.APP_ORIGIN?.replace(/\/$/, '');
export function paymentIssues() {
  const issues = [];
  if (env.PAYMENTS_ENABLED !== 'true') issues.push('Aktifkan pembayaran di konfigurasi aplikasi.');
  if (env.MAYAR_SANDBOX !== 'false') issues.push('Aktifkan mode pembayaran produksi.');
  if (!origins.includes(origin)) issues.push('Periksa APP_ORIGIN untuk domain Eduwikan');
  if (!env.MAYAR_API_KEY?.trim()) issues.push('Periksa izin baca dan tulis kunci pembayaran.');
  if (!z.uuid().safeParse(env.MAYAR_USER_ID).success) issues.push('Periksa ID pemilik akun pembayaran.');
  if (!(env.MAYAR_WEBHOOK_TOKEN?.trim().length >= 32))
    issues.push('Isi token notifikasi pembayaran, minimal 32 karakter.');
  return issues;
}
export function enabled() {
  return paymentIssues().length === 0;
}
export async function mayar(path, body) {
  const response = await fetch(base + path, {
    method: body ? 'POST' : 'GET',
    redirect: 'error',
    signal: AbortSignal.timeout(12000),
    headers: { Authorization: 'Bearer ' + env.MAYAR_API_KEY, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const result = await response.json().catch(() => null);
  check(
    response.status !== 429,
    429,
    'Tunggu satu menit sebelum mencoba lagi. Periksa riwayat agar tidak membayar dua kali.',
  );
  if (
    response.status === 400 &&
    body?.paymentMethod &&
    /not available|disabled|unsupported|invalid payment method/i.test(result?.messages || '')
  ) {
    check(false, 400, 'Metode pembayaran ini sedang tidak tersedia.');
  }
  check(
    response.ok &&
      Number.isInteger(result?.statusCode) &&
      result.statusCode >= 200 &&
      result.statusCode < 300,
    502,
    'Pembayaran belum bisa diproses. Periksa status tagihan sebelum mencoba lagi.',
  );
  if (path.endsWith('/close')) return;
  const { data } = result;
  if (path.startsWith('transactions?')) {
    check(Array.isArray(data), 502, 'Daftar transaksi tidak valid.');
    return data;
  }
  check(z.uuid().safeParse(data?.id).success, 502, 'ID pembayaran tidak valid.');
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
  'retail/alfamart': 'Alfamart',
  'retail/indomaret': 'Indomaret',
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
        // Some merchants report active retail channels but cannot issue cashier codes.
        const retail = new Set((env.CHECKOUT_RETAIL_CHANNELS || '').split(',').map((code) => code.trim()));
        const methods = Object.entries(labels)
          .filter(([id]) => active.has(id) && (!id.startsWith('retail/') || retail.has(id.slice(7))))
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
const walletHosts = [
  'xendit.co',
  'dana.id',
  'gopay.co.id',
  'gojek.com',
  'shopee.co.id',
  'shopeepay.co.id',
  'linkaja.id',
];
function walletUrl(value) {
  if (typeof value !== 'string' || !URL.canParse(value)) return null;
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.port || url.username || url.password) return null;
  return walletHosts.some((host) => url.hostname === host || url.hostname.endsWith('.' + host))
    ? url.href
    : null;
}
export function directCode(method, data, total) {
  const detail = data.paymentDetail;
  if (!detail || detail.errorMessage) return null;
  const [kind, channel] = method.split('/');
  const part = {
    qris: detail.qr_code,
    va: detail.virtual_account,
    retail: detail.over_the_counter,
    ewallet: detail.ewallet,
  }[kind];
  if (!part || (part.currency && part.currency !== 'IDR') || (part.amount != null && part.amount !== total))
    return null;
  const props = part.channel_properties;
  if (kind === 'qris') {
    const raw = props?.qr_string;
    return typeof raw === 'string' && /^000201[ -~]{20,1500}6304[0-9A-Fa-f]{4}$/.test(raw) ? raw : null;
  }
  if (part.channel_code != null && typeof part.channel_code !== 'string') return null;
  const bank = part.channel_code?.toLowerCase().replace(/^id_/, '');
  if (bank && bank !== channel && !(bank === 'alfa_group' && channel === 'alfamart')) return null;
  if (kind === 'va') {
    const number = props?.virtual_account_number;
    return typeof number === 'string' && /^\d{8,24}$/.test(number) ? number : null;
  }
  if (kind === 'retail') {
    const number = props?.payment_code;
    return typeof number === 'string' && /^[A-Za-z0-9-]{4,40}$/.test(number) ? number : null;
  }
  if (kind === 'ewallet' && Array.isArray(detail.actions)) {
    for (const action of detail.actions) {
      const url = walletUrl(action?.url);
      if (url && (!action.method || action.method === 'GET')) return url;
    }
  }
  return null;
}
export function methodLabel(method) {
  if (method === 'partner') return 'Halaman pembayaran Mayar';
  const label = labels[method] || 'Pembayaran Eduwikan';
  return method?.startsWith('va/') ? label + ' VA' : label;
}
export function instructions(order) {
  const active = order.status === 'PENDING' && order.expiresAt > new Date();
  const wallet = order.paymentMethod?.startsWith('ewallet/');
  const partner = order.paymentMethod === 'partner';
  return {
    id: order.id,
    amount: order.total,
    expiresAt: order.expiresAt,
    method: order.paymentMethod,
    label: methodLabel(order.paymentMethod),
    code: active && !wallet ? order.paymentCode : null,
    action: active && partner ? order.paymentUrl : active && wallet ? walletUrl(order.paymentCode) : null,
    awaitingCode: !partner && !order.mayarId,
  };
}
// The Mayar page always charges Mayar's own price, even when Eduwikan shows a custom one.
async function partnerOffer(user, product, code) {
  const affiliate = await findAffiliate(user, code);
  const url = partnerUrl(affiliate, product);
  if (!url) return { affiliate };
  const custom = product.customFields.includes('price');
  return { affiliate, url, price: custom ? (await readProduct(product.mayarUrl)).price : product.price };
}
export async function checkoutMethods(req, res) {
  check(enabled(), 503, 'Pembayaran belum dibuka.');
  const { product: key, ref } = req.query;
  if (key && ref) {
    const product = await db.product.findUniqueOrThrow({ where: { id: id.parse(key) } });
    const offer = await partnerOffer(req.user, product, ref);
    if (offer.url) return res.json([{ id: 'partner', label: methodLabel('partner'), amount: offer.price }]);
  }
  res.json(await paymentMethods());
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
        (current.mayarId || current.paymentMethod === 'partner') && current.expiresAt > new Date(),
        409,
        'Tagihan masih diproses. Cek riwayat pembayaran.',
      );
      return res.json(instructions(current));
    }
  }
  if (product.mayarUrl) {
    const latest = await refreshProduct(product);
    check(latest.mayarActive, 409, 'Produk Mayar sudah tidak aktif.');
    check(latest.price === req.body.expectedPrice && latest.price === product.price, 409,
      'Harga berubah. Muat ulang halaman untuk melihat harga terbaru.');
    product.title = latest.title;
  }
  const offer = await partnerOffer(req.user, product, req.body.referral);
  const phone = offer.url ? undefined : mobile.parse(req.body.mobile);
  const method = offer.url ? 'partner' : req.body.paymentMethod;
  check(
    offer.url ||
    (typeof method === 'string' && (await paymentMethods()).some((m) => m.id === method)),
    400,
    'Metode pembayaran tidak tersedia.',
  );
  const total = offer.url ? offer.price : product.price;
  const expiresAt = new Date(Date.now() + (offer.url ? 24 * 60 : 30) * 60000);
  const order = await db.$transaction(
    async (tx) => {
      check(
        !(await tx.enrollment.findFirst({ where: { userId, productId, revokedAt: null } })),
        409,
        'Produk sudah aktif.',
      );
      await tx.profile.update({ where: { id: userId, active: true }, data: { mobile: phone } });
      return tx.order.create({
        data: {
          pendingKey,
          paymentMethod: method,
          userId,
          expiresAt,
          total,
          paymentUrl: offer.url,
          affiliateId: offer.affiliate?.userId,
          items: { create: { productId, price: total } },
        },
      });
    },
    { isolationLevel: 'Serializable' },
  );
  if (offer.url) return res.json(instructions(order));
  try {
    const data = await mayar('payments/create', {
      paymentMethod: method,
      name: req.user.name,
      email: req.user.email,
      mobile: phone,
      amount: order.total,
      expiredAt: expiresAt.toISOString(),
      description: product.title + ' · ' + order.id,
    });
    check(
      (data.transactionId == null || z.uuid().safeParse(data.transactionId).success) &&
        (data.amount == null || data.amount === order.total),
      502,
      'Data tagihan tidak sesuai.',
    );
    const providerExpiry = Date.parse(data.expiredAt);
    const saved = await db.order.update({
      where: { id: order.id },
      data: {
        mayarId: data.id,
        transactionId: data.transactionId,
        ...(Number.isFinite(providerExpiry) && { expiresAt: new Date(Math.min(+expiresAt, providerExpiry)) }),
        paymentCode: directCode(method, data, order.total),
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
  if (order.paymentMethod === 'partner') return reconcilePartner(order);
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
    return data.status;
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
// A legacy or incomplete request cannot be paid in-app. Only its owner can
// explicitly close it, and only after verifying that the provider still sees it as unpaid.
export async function closeIncomplete(req, res) {
  const order = await db.order.findFirstOrThrow({
    where: { id: z.uuid().parse(req.params.key), userId: req.user.id, status: 'PENDING', paymentCode: null },
  });
  if (order.paymentMethod === 'partner') {
    await reconcile(order);
    await db.order.updateMany({
      where: { id: order.id, status: 'PENDING' },
      data: { status: 'EXPIRED', pendingKey: null },
    });
    return res.json({ ok: true });
  }
  check(order.mayarId, 409, 'Tagihan masih dibuat.');
  const status = await reconcile(order);
  if (status === 'unpaid') {
    await mayar('payments/' + encodeURIComponent(order.mayarId) + '/close', {});
    await reconcile(order);
  }
  const current = await db.order.findUniqueOrThrow({ where: { id: order.id } });
  check(current.status !== 'PENDING', 409, 'Penutupan belum terkonfirmasi. Periksa status lagi.');
  res.json({ ok: true });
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
    const transactionId = data.transactionId || data.id;
    if (order) await reconcile(order);
    else if (z.uuid().safeParse(transactionId).success) await settle(transactionId);
  }
  res.json({ ok: true });
}
