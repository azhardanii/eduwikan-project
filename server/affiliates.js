import { z } from 'zod';
import { audit, check, db, env, mobile, title } from './common.js';
import { productUrl } from './mayarCatalog.js';
import { mayar } from './payments.js';

const codeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{3,24}$/);
const reserved = ['ADMIN', 'PROMO', 'EDUWIKAN'];
function parseCode(value) {
  const code = codeSchema.parse(value);
  check(!reserved.includes(code), 409, 'Kode ini tidak bisa dipakai. Pilih kode lain.');
  return code;
}
async function checkFree(tx, code, userId) {
  const taken = await tx.affiliate.findFirst({ where: { code, userId: { not: userId } } });
  check(!taken, 409, 'Kode ' + code + ' sudah dipakai. Pilih kode lain.');
}

export async function apply(req, res) {
  const userId = req.user.id;
  const data = {
    name: title.parse(req.body.name),
    email: z.email().max(200).parse(req.body.email?.trim?.().toLowerCase()),
    whatsapp: mobile.parse(req.body.whatsapp),
    code: parseCode(req.body.code),
  };
  await db.$transaction(async (tx) => {
    await checkFree(tx, data.code, userId);
    const previous = await tx.affiliate.findUnique({ where: { userId } });
    if (req.body.links?.trim?.()) data.links = await readLinks(tx, userId, req.body.links, previous?.links);
    const reapplied = await tx.affiliate.updateMany({
      where: { userId, status: 'REJECTED' },
      data: { ...data, status: 'PENDING' },
    });
    if (!reapplied.count) await tx.affiliate.create({ data: { userId, ...data } });
    await audit(tx, userId, 'data', 'Mengajukan affiliate ' + data.code);
  });
  res.json({ ok: true });
}

const selling = { sellOnline: true, mayarActive: true, mayarUrl: { not: '' } };

/** Sorts pasted Mayar affiliate links by product. Links to other products are ignored. */
async function readLinks(tx, userId, text, current = {}) {
  const pasted = z.string().max(20000).parse(text);
  const found = pasted.match(/(?:https?:\/\/)?[\w-]+\.myr\.id\/pl\/[^\s<>"',;]+/gi) || [];
  const products = await tx.product.findMany({ where: selling });
  const links = { ...current };
  let matched = 0;
  for (const raw of found) {
    const url = raw.replace(/^(?:https?:\/\/)?/i, 'https://').replace(/[.)\]]+$/, '');
    const product = products.find((p) => p.mayarUrl === productUrl(url));
    if (!product) continue;
    // Mayar's product page reads the affiliate from ?ma= and ignores every other parameter.
    const code = new URL(url).searchParams.get('ma');
    check(
      /^[\w.~-]{1,200}$/.test(code || ''),
      400,
      'Link ' +
        product.title +
        ' tidak memuat ?ma=. Salin link affiliate dari dashboard Mayar, bukan link produk biasa.',
    );
    links[product.id] = product.mayarUrl + '?ma=' + code;
    matched++;
  }
  check(
    matched,
    400,
    'Tidak ada link affiliate produk Eduwikan di teks itu. Salin lagi dari dashboard Mayar.',
  );
  const others = await tx.affiliate.findMany({ where: { userId: { not: userId } } });
  const shared = products.find((p) => links[p.id] && others.some((o) => o.links[p.id] === links[p.id]));
  check(
    !shared,
    409,
    'Link ' + shared?.title + ' sudah dipakai affiliate lain. Salin link dari akun Mayar kamu sendiri.',
  );
  return links;
}

export async function saveLinks(req, res) {
  const userId = req.user.id;
  await db.$transaction(async (tx) => {
    const current = await tx.affiliate.findUnique({ where: { userId } });
    check(current && current.status !== 'REJECTED', 409, 'Kirim pengajuan affiliate lebih dulu.');
    const links = await readLinks(tx, userId, req.body.links, current.links);
    await tx.affiliate.update({ where: { userId }, data: { links } });
    await audit(tx, userId, 'data', 'Menyimpan link affiliate Mayar ' + current.code);
  });
  res.json({ ok: true });
}

export async function review(tx, userId, body) {
  const status = z.enum(['APPROVED', 'REJECTED']).parse(body.status);
  const affiliate = await tx.affiliate.findUniqueOrThrow({ where: { userId } });
  if (status === 'APPROVED') {
    const products = await tx.product.findMany({ where: selling });
    check(products.length, 409, 'Hubungkan produk ke link Mayar di Produk & Harga lebih dulu.');
    const missing = products.filter((p) => !partnerUrl(affiliate, p)).map((p) => p.title);
    check(
      !missing.length,
      409,
      'Link belum lengkap: ' + missing.join(', ') + '. Minta affiliate melengkapinya.',
    );
  }
  return tx.affiliate.update({ where: { userId }, data: { status } });
}

export async function findAffiliate(user, value) {
  const code = codeSchema.safeParse(value);
  if (!code.success) return null;
  return db.affiliate.findFirst({
    where: {
      code: code.data,
      status: 'APPROVED',
      userId: { not: user.id },
      email: { not: user.email },
      user: { active: true },
    },
  });
}
export function partnerUrl(affiliate, product) {
  const url = affiliate?.links[product.id];
  return product.mayarUrl && url?.startsWith(product.mayarUrl + '?ma=') ? url : null;
}

export async function assignPurchase(tx, purchaseId, userId) {
  // The conditional update makes repeated webhooks and claims grant access only once.
  const claimed = await tx.purchase.updateMany({
    where: { id: purchaseId, userId: null },
    data: { userId },
  });
  if (!claimed.count) return false;
  const { productId, amount } = await tx.purchase.findUniqueOrThrow({ where: { id: purchaseId } });
  const paid = {
    status: 'PAID',
    total: amount,
    paidAt: new Date(),
    pendingKey: null,
    transactionId: purchaseId,
  };
  const open = await tx.order.findFirst({
    where: {
      userId,
      paymentMethod: 'partner',
      status: { in: ['PENDING', 'EXPIRED'] },
      items: { some: { productId } },
    },
    orderBy: { createdAt: 'desc' },
  });
  if (open) await tx.order.update({ where: { id: open.id }, data: paid });
  else
    await tx.order.create({
      data: { ...paid, userId, paymentMethod: 'partner', items: { create: { productId, price: amount } } },
    });
  const pair = { userId, productId };
  await tx.enrollment.upsert({
    where: { userId_productId: pair },
    create: pair,
    update: { revokedAt: null, grantedAt: new Date() },
  });
  await audit(tx, userId, 'pembelian', 'Pembayaran lunas ' + purchaseId);
  return true;
}

export async function claimPurchases(user) {
  const waiting = await db.purchase.findMany({ where: { email: user.email, userId: null } });
  for (const { id: key } of waiting) await db.$transaction((tx) => assignPurchase(tx, key, user.id));
}

/** Records a paid product-page transaction after reading it back from Mayar. */
export async function settle(transactionId) {
  const data = await mayar('transactions/' + transactionId);
  if (!['paid', 'settled'].includes(data.status)) return;
  check(
    data.id === transactionId && data.user?.id === env.MAYAR_USER_ID,
    409,
    'Data pembayaran tidak cocok.',
  );
  const slug = String(data.paymentLink?.link || '')
    .split('/')
    .at(-1);
  const linked = await db.product.findMany({ where: { mayarUrl: { not: '' } } });
  const product = slug && linked.find((p) => p.mayarUrl.endsWith('/pl/' + slug));
  if (!product) return;
  const email = z.email().parse(data.customer?.email?.trim().toLowerCase());
  await db.purchase.upsert({
    where: { id: transactionId },
    create: {
      id: transactionId,
      productId: product.id,
      email,
      name: String(data.customer.name || email).slice(0, 240),
      amount: z.number().int().nonnegative().parse(data.amount),
    },
    update: {},
  });
  const user = await db.profile.findFirst({ where: { email, active: true } });
  if (user) await claimPurchases(user);
}

let recent;
/** Finds a paid transaction for a pending partner order when its webhook never arrived. */
export async function reconcilePartner(order) {
  if (!(recent?.until > Date.now()))
    recent = { until: Date.now() + 20000, rows: mayar('transactions?limit=50') };
  const rows = await recent.rows.catch((err) => {
    recent = undefined;
    throw err;
  });
  const { email } = await db.profile.findUniqueOrThrow({ where: { id: order.userId } });
  const known = new Set(
    (await db.purchase.findMany({ where: { email }, select: { id: true } })).map((p) => p.id),
  );
  for (const row of rows) {
    const key = row.paymentLinkTransactionId || row.transactionId;
    const own =
      row.customer?.email?.trim().toLowerCase() === email && row.createdAt >= +order.createdAt - 60000;
    if (own && z.uuid().safeParse(key).success && !known.has(key)) await settle(key);
  }
  if (order.expiresAt < new Date())
    await db.order.updateMany({
      where: { id: order.id, status: 'PENDING' },
      data: { status: 'EXPIRED', pendingKey: null },
    });
}
