import express from 'express';
import { resolve } from 'node:path';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { db, url, anon, authenticate, admin, check, audit } from './common.js';
import { change, ready, withMaterials } from './catalog.js';
import { dashboard, save, apply } from './dashboard.js';
import { enabled, checkout, webhook, reconcile, paymentMethods } from './payments.js';
import { download, upload } from './storage.js';
export const app = express();
app.set('trust proxy', 1);
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        'connect-src': ["'self'", ...(url ? [url] : [])],
        'img-src': ["'self'", 'data:', 'blob:', 'https:'],
        'frame-src': [
          'https://www.youtube.com',
          'https://www.youtube-nocookie.com',
          'https://*.myr.id',
          'https://*.mayar.id',
          'https://mayar.id',
          'https://myr.id',
        ],
        'worker-src': ["'self'", 'blob:'],
        'script-src': ["'self'", "'wasm-unsafe-eval'"],
        'upgrade-insecure-requests': process.env.NODE_ENV === 'production' ? [] : null,
      },
    },
  }),
);
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'private, no-store');
  next();
});
app.get('/api/health', async (req, res) => {
  await db.profile.findFirst({ select: { lastSeen: true } });
  res.json({ ok: true });
});
app.get('/api/config', (req, res) => {
  check(url && anon, 503);
  if (!anon.startsWith('sb_publishable_')) {
    const payload = JSON.parse(Buffer.from(anon.split('.')[1], 'base64url').toString());
    check(payload.role === 'anon', 503);
  }
  res.json({ url, anon });
});
app.get('/api/products', async (req, res) => {
  const rows = await db.product.findMany({
    where: { sellOnline: true },
    orderBy: { position: 'asc' },
    include: withMaterials,
  });
  res.json(
    rows.map(({ materials, mayarUrl, ...p }) => ({
      ...p,
      available: enabled() && ready({ ...p, materials }),
    })),
  );
});
app.post('/api/mayar/webhook', express.json({ limit: '128kb' }), webhook);
app.use('/api', rateLimit({ windowMs: 60000, limit: 150 }), authenticate);
app.post('/api/admin/files', admin, express.raw({ type: 'application/pdf', limit: '25mb' }), upload);
app.get('/api/files/:key', download);
app.use('/api', express.json({ limit: '3mb' }));
app.post('/api/login', async (req, res) => {
  await audit(db, req.user.id, 'login', 'Login Google');
  res.json({ ok: true });
});
app.get('/api/member', dashboard);
app.get('/api/payment-methods', async (_req, res) => {
  check(enabled(), 503, 'Pembayaran belum dibuka.');
  res.json(await paymentMethods());
});
app.patch('/api/member', save);
app.post('/api/affiliate', apply);
app.get('/api/admin', admin, dashboard);
app.route('/api/admin/:kind/:key').put(admin, change).delete(admin, change);
app.post(
  '/api/checkout',
  rateLimit({ windowMs: 60000, limit: 5, keyGenerator: (req) => req.user.id }),
  checkout,
);
app.post('/api/orders/:key/check', async (req, res) => {
  const order = await db.order.findFirstOrThrow({
    where: { id: z.uuid().parse(req.params.key), ...(req.user.role !== 'ADMIN' && { userId: req.user.id }) },
  });
  await reconcile(order);
  res.json({ ok: true });
});
app.use('/api', (_req, res) => res.sendStatus(404));
app.use((err, req, res, next) => {
  const status =
    err.publicStatus ||
    (err instanceof z.ZodError
      ? 400
      : err.code === 'P2025'
        ? 404
        : ['P2002', 'P2003', 'P2034'].includes(err.code)
          ? 409
          : err.status === 413
            ? 413
            : err.status === 400
              ? 400
              : 503);
  if (status >= 500) console.error('Request failed', err.code || err.name);
  res.status(status).json({
    error: err.publicStatus
      ? err.message
      : status === 409
        ? 'Data bentrok atau masih dipakai. Muat ulang dan periksa kembali.'
        : status === 400
          ? 'Periksa format data yang diisi.'
          : 'Permintaan gagal. Coba lagi nanti.',
  });
});
app.use(express.static('dist', { extensions: ['html'] }));
app.get('/{*path}', (_req, res) => res.sendFile(resolve('dist/index.html')));
