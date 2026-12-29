import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';
import { check, db, url, env, audit } from './common.js';
const bucket = 'eduwikan-private';
async function files() {
  check(env.SUPABASE_SERVICE_ROLE_KEY && url, 503, 'Storage belum dikonfigurasi');
  const storage = createClient(url, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).storage;
  const { data, error } = await storage.getBucket(bucket);
  check(!error && data?.public === false, 503, 'Pastikan bucket eduwikan-private tersedia dan privat');
  return storage.from(bucket);
}
export async function upload(req, res) {
  check(Buffer.isBuffer(req.body) && req.body.subarray(0, 5).toString() === '%PDF-', 400, 'PDF tidak valid');
  const fileId = randomUUID();
  const { error } = await (
    await files()
  ).upload(fileId + '.pdf', req.body, { contentType: 'application/pdf', upsert: false });
  check(!error, 502, 'Gagal mengunggah PDF ke bucket privat');
  res.json({ fileId });
}
export async function download(req, res) {
  const fileId = z.uuid().parse(req.params.key);
  const grant = { product: { grants: { some: { userId: req.user.id, revokedAt: null } } } };
  const item = await db.material.findFirst({
    where: {
      ...(req.user.role !== 'ADMIN' && { products: { some: grant } }),
      OR: [
        ['pdf', 'fileId'],
        ['tutorial', 'pdf', 'fileId'],
      ].map((path) => ({ content: { path, equals: fileId } })),
    },
  });
  check(item);
  const { data, error } = await (await files()).download(fileId + '.pdf');
  check(data && !error, 404, 'Berkas tidak ditemukan');
  await audit(db, req.user.id, 'download', 'Membuka ' + item.title);
  res.type('application/pdf').send(Buffer.from(await data.arrayBuffer()));
}
