import { readProduct, syncedFields } from './mayarCatalog.js';
import { assignPurchase, review } from './affiliates.js';
import { quizSchema } from './quiz.js';
import { z } from 'zod';
import { reservedSlugs } from './site.js';
import { db, id, title, check, admins, audit } from './common.js';
const file = z.object({ fileId: z.uuid(), name: title, size: z.number().int().positive() }).nullable();
const video = z
  .string()
  .max(500)
  .regex(
    /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/|live\/)|youtu\.be\/)[\w-]{11}/,
  )
  .or(z.literal(''));
const overrides = z.array(z.enum(['title', 'price', 'description'])).max(3).default([]);
const slugify = (text) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60).replace(/^-+|-+$/g, '');
const product = z.object({
  slug: z.string().trim().toLowerCase().max(60).nullish(),
  title,
  short: title,
  emoji: z.string().max(40),
  brand: title,
  tagline: z.string().max(500),
  description: z.string().max(8000),
  price: z.number().int().positive().max(2e9),
  sellOnline: z.boolean(),
  features: z.array(title).max(80),
  accessIds: z.array(id).max(300),
});
const material = z.discriminatedUnion('type', [
  quizSchema,
  z.object({ type: z.literal('video'), videos: z.array(z.object({ id, title, url: video })).max(500) }),
  z.object({ type: z.literal('interactive'), page: file.unwrap() }),
  z.object({ type: z.literal('pdf'), pdf: file }),
  z.object({
    type: z.literal('template'),
    sheetUrl: z
      .string()
      .regex(/^https:\/\/docs\.google\.com\/(spreadsheets|document|presentation)\/.*d\/[\w-]+/)
      .or(z.literal('')),
    tutorial: z.object({ kind: z.enum(['none', 'video', 'pdf']), url: video, pdf: file }),
  }),
]);
export function complete(m) {
  const c = m.content;
  if (m.type === 'quiz') return !!c.questions?.length;
  if (m.type === 'career') return m.builtIn;
  if (m.type === 'interactive') return !!c.page?.fileId;
  if (m.type === 'pdf') return !!c.pdf?.fileId;
  if (m.type === 'video') return !!c.videos?.length && c.videos.every((v) => v.url);
  return (
    !!c.sheetUrl &&
    (c.tutorial.kind === 'none' || (c.tutorial.kind === 'pdf' ? !!c.tutorial.pdf : !!c.tutorial.url))
  );
}
export const withMaterials = { materials: { orderBy: { position: 'asc' }, include: { material: true } } };
export function ready(p) {
  return p.sellOnline && p.mayarActive && p.materials.length > 0 && p.materials.every((r) => complete(r.material));
}
export async function change(req, res) {
  const key = id.parse(req.params.key);
  const kind = req.params.kind;
  const deleting = req.method === 'DELETE';
  const body = req.body;
  const source = kind === 'products' && !deleting && body?.mayarUrl ? await readProduct(body.mayarUrl) : null;
  await db.$transaction(
    async (tx) => {
      if (kind === 'products') {
        if (deleting) await tx.product.delete({ where: { id: key } });
        else {
          if (source) {
            const duplicate = await tx.product.findFirst({ where: { mayarUrl: source.mayarUrl, id: { not: key } } });
            check(!duplicate, 409, 'Link Mayar sudah dipakai produk lain. Edit produk tersebut.');
          }
          const customFields = source ? overrides.parse(body.customFields) : [];
          const synced = source ? syncedFields(source, customFields) : { mayarUrl: '', mayarActive: true };
          if (customFields.includes('description')) {
            const lines = product.shape.description.parse(body.description).split(/\r?\n/).map(line => line.trim()).filter(Boolean);
            synced.tagline = lines[0]?.slice(0, 500) || '';
            synced.features = lines.slice(1, 6).filter(line => line.length <= 240);
          }
          const { accessIds, ...manual } = product.parse(source ? {
            emoji: '📦', sellOnline: true, accessIds: [], ...body, ...synced,
            short: body.short?.trim() || source.title.split(/\s+/)[0],
            brand: body.brand?.trim() || 'Eduwikan',
          } : body);
          const taken = (slug) =>
            tx.product.findFirst({ where: { id: { not: key }, OR: [{ slug }, { id: slug }] }, select: { title: true } });
          let { slug } = manual;
          // Without its own address, a product opens at its id.
          if (slug === key.toLowerCase()) slug = null;
          else if (slug) {
            check(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug), 400, 'Alamat halaman hanya boleh huruf, angka, dan tanda hubung.');
            check(!reservedSlugs.has(slug), 400, 'Alamat "' + slug + '" dipakai halaman lain di Eduwikan. Pilih alamat lain.');
            const other = await taken(slug);
            check(!other, 409, 'Alamat "' + slug + '" sudah dipakai produk ' + other?.title + '.');
          } else if (!(await tx.product.count({ where: { id: key } }))) {
            slug = slugify(manual.short);
            if (reservedSlugs.has(slug) || (slug && (await taken(slug)))) slug = null;
          }
          const fields = { ...synced, ...manual, slug: slug === undefined ? undefined : slug || null, customFields };
          const links = accessIds.map((materialId, position) => ({ position, materialId }));
          await tx.product.upsert({
            where: { id: key },
            create: { id: key, ...fields, position: await tx.product.count(), materials: { create: links } },
            update: { ...fields, materials: { deleteMany: {}, create: links } },
          });
        }
      } else if (kind === 'access') {
        check(key !== 'career-tools');
        if (deleting) await tx.material.delete({ where: { id: key, builtIn: false } });
        else {
          const { type, ...content } = material.parse(body);
          if (type === 'quiz') {
            check(content.count <= content.questions.length, 400, 'Jumlah soal melebihi bank soal.');
            check(content.questions.every(q => new Set(q.o).size === 4), 400, 'Pilihan jawaban harus berbeda.');
          }
          const row = {
            type,
            title: title.parse(body.title),
            description: z
              .string()
              .max(8000)
              .parse(body.description || ''),
            content,
          };
          await tx.material.upsert({ where: { id: key }, create: { id: key, ...row }, update: row });
        }
      } else if (kind === 'users' && !deleting) {
        const data = z
          .object({
            role: z.enum(['admin', 'member']),
            name: title,
            active: z.boolean(),
            products: z.array(id),
            previous: z.array(id),
          })
          .parse(body);
        const target = await tx.profile.findUniqueOrThrow({ where: { id: key } });
        const role = data.role.toUpperCase();
        check(!admins.includes(target.email) || target.id === req.user.id);
        check(target.role === role || (req.owner && key !== req.user.id));
        check(key !== req.user.id || data.active);
        check(req.owner || target.role !== 'ADMIN' || target.id === req.user.id);
        await tx.profile.update({ where: { id: key }, data: { name: data.name, role, active: data.active } });
        for (const productId of data.products.filter((x) => !data.previous.includes(x))) {
          const pair = { userId: key, productId };
          await tx.enrollment.upsert({
            where: { userId_productId: pair },
            create: pair,
            update: { revokedAt: null, grantedAt: new Date() },
          });
        }
        await tx.enrollment.updateMany({
          where: {
            userId: key,
            productId: { in: data.previous.filter((x) => !data.products.includes(x)) },
            revokedAt: null,
          },
          data: { revokedAt: new Date() },
        });
      } else if (kind === 'affiliates' && !deleting) {
        await review(tx, key, body);
      } else if (kind === 'purchases' && !deleting) {
        const target = await tx.profile.findFirstOrThrow({
          where: { id: z.uuid().parse(body.userId), active: true },
        });
        check(await assignPurchase(tx, key, target.id), 409, 'Pembelian ini sudah diklaim. Muat ulang halaman.');
      } else check(false, 404);
      await audit(tx, req.user.id, 'admin', (deleting ? 'Menghapus ' : 'Memperbarui ') + kind + ' ' + key);
    },
    { isolationLevel: 'Serializable' },
  );
  res.json({ ok: true });
}
