import { readFile } from 'node:fs/promises';
import { db, env } from './common.js';
import { landingHtml } from './landing.js';
import { readPage } from './storage.js';

const origin = (value) => {
  try {
    return new URL(value);
  } catch {
    return null;
  }
};
const app = origin(env.APP_ORIGIN);
// Landing pages move to this domain once it is set. Until then the app domain keeps serving them.
const site = origin(env.SITE_ORIGIN);
const split = !!app && !!site && app.host !== site.host;
const root = site?.hostname || (app?.hostname.startsWith('app.') ? app.hostname.slice(4) : null);
const appPath = /^\/(login|dashboard|admin|auth)(\/|$)/i;
const DAYS_30 = 30 * 24 * 60 * 60 * 1000;

/** Product addresses may not hide a page or file that already exists. */
export const reservedSlugs = new Set([
  'login', 'dashboard', 'admin', 'auth', 'api', 'assets', 'images', 'videos', 'fonts', 'verifikasi',
  'privacy-policy', 'terms-of-service', 'index', '404', 'boot', 'www', 'app', 'produk',
]);
const isProductPath = (path) => /^\/[\w-]{1,100}$/.test(path) && !reservedSlugs.has(path.slice(1).toLowerCase());

/** Sends visitors to the right domain and remembers the affiliate code for both domains. */
export function domains(req, res, next) {
  if (!['GET', 'HEAD'].includes(req.method) || req.path.startsWith('/api/')) return next();
  const host = req.hostname.toLowerCase();
  const code = [req.query.reff, req.query.ref].find((v) => typeof v === 'string' && v)?.toUpperCase();
  if (/^[A-Z0-9]{3,24}$/.test(code || '') && !/\.\w+$/.test(req.path)) {
    const shared = root && (host === root || host.endsWith('.' + root));
    res.cookie('referral', code + '.' + (Date.now() + DAYS_30), {
      maxAge: DAYS_30,
      sameSite: 'lax',
      secure: req.secure,
      ...(shared && { domain: root }),
    });
  }
  const go = (target) => res.set('Cache-Control', 'no-store').redirect(302, target.origin + req.originalUrl);
  const onSite = root && (host === root || host === 'www.' + root);
  if (onSite && app && app.hostname !== host && appPath.test(req.path)) return go(app);
  if (split && host === 'www.' + root) return go(site);
  if (split && host === app.hostname && (req.path === '/' || isProductPath(req.path))) return go(site);
  next();
}

export const publicProduct = (key) =>
  db.product.findFirst({
    where: { ...sold, OR: [{ slug: key.toLowerCase() }, { id: key }] },
    select: { id: true, slug: true, title: true, tagline: true, description: true },
  });

const escape = (text) => text.replace(/[&<>"]/g, (c) => '&#' + c.charCodeAt(0) + ';');
let shell;
const sold = { sellOnline: true, mayarActive: true };
export const homeVersions = ['v1', 'v2', 'v3'];
/** The chosen home page: a built-in version or the id of an uploaded page. */
export const homeChoice = async (tx = db) => (await tx.setting.findUnique({ where: { id: 'home' } }))?.value || 'v1';

/** Sends an uploaded landing page. Returns false when there is none to send. */
async function landing(req, res, where) {
  const found = await db.landingPage.findFirst({ where, include: { product: true } });
  if (!found) return false;
  const main = !found.productId;
  const products = main ? await db.product.findMany({ where: sold, orderBy: { position: 'asc' } }) : [found.product];
  let html;
  try {
    html = landingHtml(await readPage(found.fileId), { products, main, appOrigin: split ? app.origin : '' });
  } catch (err) {
    console.error('Landing page failed', found.slug, err.message);
    // The home page then falls back to version 1.
    if (req.path === '/') return false;
    res
      .status(503)
      .type('html')
      .send('<!doctype html><html lang="id"><meta name="viewport" content="width=device-width"><title>Halaman belum bisa dimuat</title><p>Halaman belum bisa dimuat. Coba muat ulang sebentar lagi.</p></html>');
    return true;
  }
  const own = split && req.hostname.toLowerCase() === site.hostname;
  // Login sessions live on the app domain, so uploaded scripts only run freely on the landing domain.
  // The admin area on the app domain may frame the page to test it.
  res.removeHeader('X-Frame-Options');
  res.set({
    'Content-Security-Policy':
      `frame-ancestors 'self'${split ? ' ' + app.origin : ''}; object-src 'none'; base-uri 'self'` +
      (own ? '' : '; sandbox allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox'),
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cache-Control': 'no-cache',
  });
  // The home page is already listed at the main address.
  if (main && req.path !== '/') res.set('X-Robots-Tag', 'noindex');
  res.type('html').send(html);
  return true;
}

/** Serves the app shell. Product pages get their own title and preview text for shared links. */
export async function page(req, res) {
  const home = await homeChoice().catch(() => 'v1');
  const builtIn = homeVersions.includes(home);
  const where = isProductPath(req.path)
    ? { slug: req.path.slice(1).toLowerCase(), OR: [{ productId: null }, { product: sold }] }
    : req.path === '/' && !builtIn && !req.query.v
      ? { id: home, productId: null }
      : null;
  if (where && (await landing(req, res, where).catch(() => false))) return;
  let html = await (shell ??= readFile('dist/index.html', 'utf8').catch((err) => {
    shell = undefined;
    throw err;
  }));
  const tags = split
    ? ['<meta name="site-origin" content="' + site.origin + '">', '<meta name="app-origin" content="' + app.origin + '">']
    : [];
  tags.push('<meta name="home-page" content="' + (builtIn ? home : 'upload') + '">');
  if (isProductPath(req.path)) {
    // The page itself can explain a database problem, so still send the shell then.
    const product = await publicProduct(req.path.slice(1)).catch(() => undefined);
    if (product === null) res.status(404);
    if (product) {
      const base = (site || app)?.origin || '';
      const title = escape(product.title + ' | Eduwikan');
      const text = escape((product.tagline || product.description).replace(/\s+/g, ' ').trim().slice(0, 200));
      const url = base + '/' + (product.slug || product.id);
      html = html
        .replace(/<title>[\s\S]*?<\/title>/, () => '<title>' + title + '</title>')
        .replace(/<meta\s+name="description"[\s\S]*?\/>/, () => '<meta name="description" content="' + text + '">');
      tags.push(
        '<link rel="canonical" href="' + url + '">',
        '<meta property="og:type" content="product">',
        '<meta property="og:title" content="' + title + '">',
        '<meta property="og:description" content="' + text + '">',
        '<meta property="og:url" content="' + url + '">',
        '<meta property="og:image" content="' + base + '/images/logo-eduwikan.png">',
      );
    }
  }
  res.type('html').set('Cache-Control', 'no-cache').send(html.replace('</head>', () => tags.join('') + '</head>'));
}
