import { homeChoice } from './site.js';
import { z } from 'zod';
import { claimPurchases } from './affiliates.js';
import { audit, check, db, mobile, title, id } from './common.js';
import { ready, withMaterials } from './catalog.js';
import { INTERVIEW_QUESTIONS } from './questions.js';
import { enabled, paymentIssues, instructions, methodLabel } from './payments.js';
const date = (d) =>
  d?.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' }) || '—';
const grants = { where: { revokedAt: null }, select: { productId: true } };
const publicUser = {
  id: true,
  email: true,
  name: true,
  active: true,
  role: true,
  createdAt: true,
  lastSeen: true,
};
export async function dashboard(req, res) {
  const admin = req.path === '/api/admin';
  const userId = req.user.id;
  await claimPurchases(req.user);
  const me = await db.profile.findUniqueOrThrow({
    where: { id: userId, active: true },
    include: { grants, affiliate: true },
  });
  check(!admin || me.role === 'ADMIN');
  const owned = me.grants.map((g) => g.productId);
  const products = await db.product.findMany({
    where: admin ? {} : { OR: [{ sellOnline: true, mayarActive: true }, { id: { in: owned } }] },
    orderBy: { position: 'asc' },
    include: { ...withMaterials, landings: admin && { orderBy: { createdAt: 'asc' } } },
  });
  const unlocked = new Set(
    products.filter((p) => owned.includes(p.id)).flatMap((p) => p.materials.map((r) => r.materialId)),
  );
  const materials = admin
    ? await db.material.findMany({ orderBy: { title: 'asc' } })
    : [...new Map(products.flatMap((p) => p.materials.map((r) => [r.materialId, r.material]))).values()];
  const access = materials.map(({ content, ...item }) => {
    if (!admin && item.type === 'quiz') return { ...item, count: content.count || content.questions.length, minutes: content.minutes };
    if (admin || unlocked.has(item.id)) return { ...item, ...content };
    return {
      ...item,
      videos: content.videos?.map((v) => ({ id: v.id, title: v.title })),
      pdf: content.pdf ? {} : null,
      tutorial: { kind: content.tutorial?.kind },
    };
  });
  const orders = await db.order.findMany({
    where: admin ? {} : { userId },
    include: { items: true, user: { select: { name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
  });
  const activities = await db.activity.findMany({
    where: admin ? {} : { actorId: userId },
    include: { actor: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
    take: admin ? 200 : 8,
  });
  const result = {
    questionsCount: INTERVIEW_QUESTIONS.length,
    member: {
      id: userId,
      name: me.name,
      email: me.email,
      ...(!admin && { mobile: me.mobile }),
      role: me.role,
      photo: me.photo,
      joinedAt: date(me.createdAt),
    },
    owned,
    access,
    state: me.state,
    affiliate: me.affiliate && {
      code: me.affiliate.code,
      status: me.affiliate.status,
      name: me.affiliate.name,
      email: me.affiliate.email,
      whatsapp: me.affiliate.whatsapp,
      mayarCode: me.affiliate.mayarCode,
      products: products.filter((p) => p.sellOnline && p.mayarActive && p.mayarUrl).map((p) => p.id),
    },
    canPay: enabled(),
    questions: materials.some((m) => m.type === 'career' && unlocked.has(m.id)) ? INTERVIEW_QUESTIONS : [],
    products: products.map(({ materials, mayarUrl, customFields, ...p }) => ({
      ...p,
      slug: p.slug || p.id,
      ...(admin && { mayarUrl, customFields }),
      ready: ready({ ...p, materials }),
      accessIds: materials.map((m) => m.materialId),
    })),
    orders: orders.map((o) => ({
      id: o.id,
      ref: o.transactionId || o.id,
      buyer: o.user.name,
      buyerEmail: o.user.email,
      amount: o.total,
      method: methodLabel(o.paymentMethod),
      ...(!admin && o.status === 'PENDING' && { checkout: instructions(o) }),
      date: date(o.createdAt),
      status: o.status.toLowerCase(),
      productId: o.items[0]?.productId,
    })),
    activities: activities.map((a) => {
      const [type, ...parts] = a.action.split('|');
      return {
        id: a.id,
        type,
        text: parts.join('|'),
        action: parts.join('|'),
        user: a.actor?.name,
        time: date(a.createdAt),
        ago: date(a.createdAt),
      };
    }),
  };
  if (admin) {
    const users = await db.profile.findMany({
      select: { ...publicUser, grants },
      orderBy: { createdAt: 'desc' },
    });
    result.users = users.map((u) => ({
      ...u,
      role: u.role.toLowerCase(),
      joinedAt: date(u.createdAt),
      lastActive: date(u.lastSeen),
      isSelf: u.id === userId,
      products: u.grants.map((g) => g.productId),
    }));
    result.affiliates = await db.affiliate.findMany({
      include: {
        user: { select: { email: true, name: true } },
        _count: { select: { orders: { where: { status: 'PAID' } } } },
      },
    });
    result.purchases = await db.purchase.findMany({
      where: { userId: null },
      orderBy: { createdAt: 'desc' },
    });
    result.owner = req.owner;
    result.home = await homeChoice();
    result.homePages = await db.landingPage.findMany({ where: { productId: null }, orderBy: { createdAt: 'asc' } });
    result.paymentIssues = paymentIssues();
  } else if (me.affiliate) {
    result.referrals = await db.order.count({ where: { affiliateId: userId, status: 'PAID' } });
  }
  res.json(result);
}
const ids = z.array(z.union([id, z.number().int()])).max(5000);
const state = z.object({
  progress: z.object({ watchedVideos: ids, usedFiles: ids, learnedQuestions: ids, checked: ids, lessons: ids.optional() }),
  applications: z.array(z.record(z.string().max(40), z.string().max(6000))).max(1000),
});
export async function save(req, res) {
  const data = z
    .object({
      name: title.optional(),
      mobile: mobile.nullable().optional(),
      photo: z
        .string()
        .max(2800000)
        .regex(/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/)
        .optional(),
      state: state.optional(),
    })
    .strict()
    .parse(req.body);
  await db.$transaction(async (tx) => {
    await tx.profile.update({ where: { id: req.user.id, active: true }, data });
    await audit(
      tx,
      req.user.id,
      data.state ? 'materi' : 'data',
      data.state ? 'Menyimpan progres belajar' : 'Mengubah profil',
    );
  });
  res.json({ ok: true });
}
