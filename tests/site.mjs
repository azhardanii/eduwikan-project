import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';
import { chromium } from 'playwright-core';

/** Product addresses and the split between the main domain and the app domain. */
export async function siteFlow({ app, db, request, real, base, browse }) {
  const before = (await request('admin', 'admin')).products.find((p) => p.id === 'excel');
  const put = (slug, status = 200, key = 'excel') =>
    request('admin/products/' + key, 'admin', status, 'PUT', { ...before, mayarUrl: '', slug });
  const row = await db.product.findUniqueOrThrow({ where: { id: 'excel' } });
  for (const bad of ['login', 'admin', 'privacy-policy', 'dua kata', '-excel', 'a/b']) await put(bad, 400);
  await put('career', 409);
  await put('Belajar-Excel');
  await put('belajar-excel', 409, 'accounting');
  const listed = (await request('products')).find((p) => p.id === 'excel');
  assert.equal(listed.slug, 'belajar-excel');
  assert.ok(listed.contents.length && listed.contents.every((c) => Object.keys(c).join() === 'title,type'));

  // Before the main domain is configured, every page keeps working where it is today.
  const visit = (path, host) =>
    real(base + path, { redirect: 'manual', headers: host ? { 'x-forwarded-host': host, 'x-forwarded-proto': 'https' } : {} });
  for (const path of ['/', '/excel', '/belajar-excel']) assert.equal((await visit(path, 'app.eduwikan.id')).status, 200, path);
  const preview = await (await visit('/belajar-excel')).text();
  assert.ok(preview.includes('<link rel="canonical" href="https://app.eduwikan.id/belajar-excel">'));
  assert.ok(!preview.includes('site-origin'));
  assert.equal((await visit('/tidak-ada')).status, 404);
  assert.equal((await visit('/login', 'eduwikan.id')).headers.get('location'), 'https://app.eduwikan.id/login');
  const cookie = (await visit('/?reff=dewi1', 'app.eduwikan.id')).headers.get('set-cookie');
  assert.match(cookie, /^referral=DEWI1\.\d+; Max-Age=2592000; Domain=eduwikan\.id; .*Secure; SameSite=Lax$/);
  assert.equal((await visit('/?reff=<b>', 'app.eduwikan.id')).headers.get('set-cookie'), null);

  // A second server with both domains set, as production runs after the DNS change.
  const shop = express().set('trust proxy', 1);
  const server = shop.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const port = server.address().port;
  const main = 'http://eduwikan.test:' + port;
  const dashboard = 'http://app.eduwikan.test:' + port;
  const old = process.env.APP_ORIGIN;
  Object.assign(process.env, { SITE_ORIGIN: main, APP_ORIGIN: dashboard });
  const { domains, page } = await import('../server/site.js?split');
  process.env.APP_ORIGIN = old;
  delete process.env.SITE_ORIGIN;
  shop.use(domains, express.static('dist', { extensions: ['html'], index: false }));
  shop.use((req, res, next) => (req.path.startsWith('/api/') ? app(req, res, next) : next()));
  shop.get('/{*path}', page);
  const target = async (host, path) =>
    (await real('http://127.0.0.1:' + port + path, { redirect: 'manual', headers: { 'x-forwarded-host': host } })).headers.get('location');
  assert.equal(await target('app.eduwikan.test', '/?reff=DEWI1'), main + '/?reff=DEWI1');
  assert.equal(await target('app.eduwikan.test', '/belajar-excel?reff=DEWI1'), main + '/belajar-excel?reff=DEWI1');
  assert.equal(await target('www.eduwikan.test', '/excel'), main + '/excel');
  assert.equal(await target('eduwikan.test', '/dashboard/akses/x?bagian=1'), dashboard + '/dashboard/akses/x?bagian=1');
  for (const [host, path] of [
    ['eduwikan.test', '/'],
    ['eduwikan.test', '/belajar-excel'],
    ['eduwikan.test', '/privacy-policy'],
    ['app.eduwikan.test', '/login'],
    ['app.eduwikan.test', '/auth/callback?code=1'],
    ['app.eduwikan.test', '/privacy-policy'],
    ['app.eduwikan.test', '/boot.js'],
  ])
    assert.equal(await target(host, path), null, host + path);

  if (browse) {
    const browser = await chromium.launch({
      channel: 'chrome',
      headless: true,
      args: ['--host-resolver-rules=MAP *.eduwikan.test 127.0.0.1, MAP eduwikan.test 127.0.0.1'],
    });
    try {
      const tab = await browser.newPage({ viewport: { width: 390, height: 844 } });
      tab.setDefaultTimeout(10000);
      await tab.route('https://**', (route) => route.abort());
      const errors = [];
      tab.on('pageerror', (e) => errors.push(e.message));
      const shot = (name) =>
        process.env.PREVIEW_DIR && tab.screenshot({ path: process.env.PREVIEW_DIR + '/' + name + '.png', fullPage: true });
      // An old affiliate link on the app domain still credits the affiliate after the move.
      await tab.goto(dashboard + '/belajar-excel?reff=dewi1');
      assert.equal(new URL(tab.url()).origin, main);
      await tab.getByRole('heading', { level: 1, name: before.title }).waitFor();
      assert.equal(await tab.title(), before.title + ' | Eduwikan');
      await shot('product-390');
      await tab.setViewportSize({ width: 320, height: 700 });
      assert.ok((await tab.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
      await tab.setViewportSize({ width: 1366, height: 900 });
      await shot('product-1366');
      await tab.getByRole('navigation').getByRole('link', { name: 'Produk', exact: true }).click();
      await tab.getByRole('link', { name: 'Lihat detail ' + before.title }).click();
      await tab.waitForURL(main + '/belajar-excel');
      await tab.getByRole('button', { name: /Beli sekarang|Lihat di dashboard/ }).first().click();
      await tab.waitForURL((url) => url.origin === dashboard && url.pathname === '/login');
      assert.match(await tab.evaluate(() => document.cookie), /referral=DEWI1\./);
      await tab.goto(main + '/tidak-ada');
      await tab.getByRole('heading', { name: 'Halaman tidak ditemukan' }).waitFor();
      await shot('product-missing');
      await tab.goto(main + '/#produk');
      await tab.getByRole('link', { name: 'Lihat detail ' + before.title }).waitFor();
      await shot('landing-1366');
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  }
  server.close();
  server.closeAllConnections();
  await put('');
  assert.equal((await request('products')).find((p) => p.id === 'excel').slug, 'excel');
  await db.product.update({ where: { id: 'excel' }, data: row });
  console.log('Domains OK');
}
