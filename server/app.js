import { readProduct } from './mayarCatalog.js';
import { startQuiz, finishQuiz, certificates, verify } from './quiz.js';
import express from 'express';
import { resolve } from 'node:path';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { db, url, anon, authenticate, admin, check, audit } from './common.js';
import { apply, saveLink } from './affiliates.js';
import { change, ready, withMaterials } from './catalog.js';
import { dashboard, save } from './dashboard.js';
import { enabled, checkout, webhook, reconcile, checkoutMethods, closeIncomplete } from './payments.js';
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
          "'self'",
          'https://www.youtube.com',
          'https://www.youtube-nocookie.com',
          'https://*.myr.id',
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
// Only the isolated reader may run inline scripts in uploaded lessons.
app.get('/api/reader', (_req, res) => {
  res.set('Content-Security-Policy', [
    "sandbox allow-scripts allow-downloads allow-popups",
    "frame-ancestors 'self'", "default-src 'none'", "script-src 'unsafe-inline'",
    "style-src 'unsafe-inline' https:", "img-src data: blob: https:",
    "font-src data: https:", "media-src data: blob: https:",
    "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
    "form-action 'none'", "base-uri 'none'",
  ].join('; '));
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.send(`<!doctype html><meta charset="utf-8"><script>
    window.addEventListener('message', event => {
      if (event.source !== parent || event.origin !== location.origin || typeof event.data !== 'string') return;
      document.open();
      // The Excel catalog normally opens YouTube inside its own sandboxed dialog.
      // Forward video IDs and exercise descriptions to the dashboard.
      document.addEventListener('click', click => {
        const target = click.target.closest('button[data-v][data-y], a.yt, a.un[download][href^="latihan/"]');
        if (!target) return;
        const card = target.closest('article');
        const video = target.dataset.y || card?.querySelector('button[data-y]')?.dataset.y;
        const exercise = target.matches('a.un[download]');
        if (!click.isTrusted) return;
        if (exercise) {
          if (!card || !card.querySelector('code')) return;
        } else if (!/^[a-zA-Z0-9_-]{11}$/.test(video)) return;
        click.preventDefault();
        click.stopImmediatePropagation();
        parent.postMessage(exercise ? {
          type: 'lesson-practice',
          name: target.download,
          task: card.querySelector('h3')?.textContent,
          formula: card.querySelector('code').textContent,
        } : { type: 'lesson-short', id: video }, event.origin);
      }, true);
      document.addEventListener('DOMContentLoaded', () => {
        parent.postMessage({ type: 'lesson-ready' }, event.origin);
      }, { once: true });
      document.write(event.data);
      document.close();
    });
  </script>`);
});
// Keep QR codes printed on existing certificates working.
app.get(['/verifikasi/:key', '/verifikasi', '/api/certificates/:key'], verify);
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
    where: { sellOnline: true, mayarActive: true },
    orderBy: { position: 'asc' },
    include: withMaterials,
  });
  res.json(
    rows.map(({ materials, mayarUrl, customFields, ...p }) => ({
      ...p,
      available: enabled() && ready({ ...p, materials }),
    })),
  );
});
app.post('/api/mayar/webhook', express.json({ limit: '128kb' }), webhook);
app.use('/api', rateLimit({ windowMs: 60000, limit: 150 }), authenticate);
app.post('/api/admin/files', admin, express.raw({ type: ['application/pdf', 'text/html'], limit: '25mb' }), upload);
app.get('/api/files/:key', download);
app.use('/api', express.json({ limit: '3mb' }));
app.post('/api/login', async (req, res) => {
  await audit(db, req.user.id, 'login', 'Login Google');
  res.json({ ok: true });
});
app.post('/api/quizzes/:key/start', startQuiz);
app.post('/api/quizzes/:key/finish', finishQuiz);
app.get('/api/certificates', certificates);
app.get('/api/member', dashboard);
app.get('/api/payment-methods', checkoutMethods);
app.patch('/api/member', save);
app.post('/api/affiliate', apply);
app.put('/api/affiliate/link', saveLink);
app.post('/api/admin/mayar-preview', admin, async (req,res) => res.json(await readProduct(req.body?.mayarUrl)));
app.get('/api/admin', admin, dashboard);
app.route('/api/admin/:kind/:key').put(admin, change).delete(admin, change);
app.post(
  '/api/checkout',
  rateLimit({ windowMs: 60000, limit: 5, keyGenerator: (req) => req.user.id }),
  checkout,
);
app.post('/api/orders/:key/close-incomplete', closeIncomplete);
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
