import { randomUUID } from 'node:crypto';
import { promisify } from 'node:util';
import { gunzip, gzip } from 'node:zlib';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';
import { check, db, url, env, audit } from './common.js';
const bucket = 'eduwikan-private';
const compress = promisify(gzip);
const expand = promisify(gunzip);
let bucketChecked = false;
async function files() {
  check(env.SUPABASE_SERVICE_ROLE_KEY && url, 503, 'Storage belum dikonfigurasi');
  const storage = createClient(url, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).storage;
  if (!bucketChecked) {
    const { data, error } = await storage.getBucket(bucket);
    check(!error && data?.public === false, 503, 'Pastikan bucket eduwikan-private tersedia dan privat');
    bucketChecked = true;
  }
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
  await audit(db, req.user.id, 'download', 'Membuka ' + item.title);
  // The browser may keep its copy, but must ask here first, so revoked access still blocks it.
  res.set({ 'Cache-Control': 'private, no-cache', ETag: `W/"${fileId}"`, Vary: 'Accept-Encoding' });
  if (req.fresh) return res.status(304).end();
  try {
    if (!page) return res.type('application/pdf').send(await fetchFile(fileId + '.pdf'));
    const body = await compressedPage(fileId);
    res.type('application/octet-stream');
    if (!req.acceptsEncodings('gzip')) return res.send(await expand(body));
    res.set('Content-Encoding', 'gzip').send(body);
  } catch (err) {
    res.set('Cache-Control', 'private, no-store').removeHeader('ETag');
    throw err;
  }
}
async function fetchFile(name) {
  const { data, error } = await (await files()).download(name);
  check(data && !error, 404, 'Berkas tidak ditemukan');
  return Buffer.from(await data.arrayBuffer());
}
// Uploads never overwrite a file id, so compressed lessons can stay in memory.
const pages = new Map();
const pageLimit = 64 * 1024 * 1024;
function compressedPage(fileId) {
  let entry = pages.get(fileId);
  if (!entry) {
    entry = { size: 0 };
    entry.body = fetchFile(fileId + '.html').then((body) => compress(body));
    entry.body.then(
      ({ length }) => {
        entry.size = length;
        let total = [...pages.values()].reduce((sum, page) => sum + page.size, 0);
        for (const [key, page] of pages) {
          if (total <= pageLimit) break;
          total -= page.size;
          pages.delete(key);
        }
      },
      () => pages.delete(fileId),
    );
  }
  // Moving the entry to the end keeps recently opened lessons.
  pages.delete(fileId);
  pages.set(fileId, entry);
  return entry.body;
}
/** Reads a lesson page for the server itself. Callers must check access first. */
export async function readPage(fileId) {
  return (await expand(await compressedPage(z.uuid().parse(fileId)))).toString('utf8');
}
