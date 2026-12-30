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
  const page = req.is('text/html');
  check(Buffer.isBuffer(req.body), 400, 'Berkas tidak valid');
  if (page) {
    check(/<html(?:\s|>)/i.test(req.body.toString('utf8')), 400, 'Pilih dokumen HTML lengkap.');
  } else {
    check(req.body.subarray(0, 5).toString() === '%PDF-', 400, 'PDF tidak valid');
  }
  const fileId = randomUUID();
  const { error } = await (
    await files()
  ).upload(fileId + (page ? '.html' : '.pdf'), req.body, { contentType: page ? 'text/html' : 'application/pdf', upsert: false });
  check(!error, 502, 'Gagal mengunggah berkas ke bucket privat');
  res.json({ fileId });
}
export async function download(req, res) {
  const fileId = z.uuid().parse(req.params.key);
  const grant = { product: { grants: { some: { userId: req.user.id, revokedAt: null } } } };
  const item = await db.material.findFirst({
    where: {
      ...(req.user.role !== 'ADMIN' && { products: { some: grant } }),
      OR: [
        ['page', 'fileId'],
        ['pdf', 'fileId'],
        ['tutorial', 'pdf', 'fileId'],
      ].map((path) => ({ content: { path, equals: fileId } })),
    },
  });
  check(item);
  const page = item.type === 'interactive';
  const { data, error } = await (await files()).download(fileId + (page ? '.html' : '.pdf'));
  check(data && !error, 404, 'Berkas tidak ditemukan');
  await audit(db, req.user.id, 'download', 'Membuka ' + item.title);
  res.type(page ? 'application/octet-stream' : 'application/pdf').send(Buffer.from(await data.arrayBuffer()));
}
