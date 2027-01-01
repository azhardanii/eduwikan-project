import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import express from 'express';
import { chromium } from 'playwright-core';
import { HOME_EXAMPLE } from '../src/app/admin/homePrompt.js';

/** Product addresses and the split between the main domain and the app domain. */
export async function siteFlow({ app, db, request, users, storage, real, base, browse }) {
  const before = (await request('admin', 'admin')).products.find((p) => p.id === 'excel');
  const put = (slug, status = 200, key = 'excel') =>
    request('admin/products/' + key, 'admin', status, 'PUT', { ...before, mayarUrl: '', slug });
  const row = await db.product.findUniqueOrThrow({ where: { id: 'excel' } });
  for (const bad of ['dua kata', '-excel', 'a/b']) await put(bad, 400);
  for (const used of ['login', 'admin', 'privacy-policy', 'career']) await put(used, 409);
  await put('Belajar-Excel');
  await put('belajar-excel', 409, 'accounting');
  const listed = (await request('products')).find((p) => p.id === 'excel');
  assert.equal(listed.slug, 'belajar-excel');
  assert.ok(listed.contents.length && listed.contents.every((c) => Object.keys(c).join() === 'title,type'));

  // Uploaded landing pages get a free address, share one namespace with products and follow their product.
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test';
  const plain = randomUUID();
  const custom = randomUUID();
  storage[plain] = '<!DOCTYPE html><html lang="id"><head><title>Promo</title></head><body><h1>Promo Excel</h1><script>document.body.dataset.ran = 1</script></body></html>';
  storage[custom] = '<!DOCTYPE html><html><head><title>Diskon</title></head><body><h1>Diskon Excel</h1><a href="#beli"><b>Ambil diskon</b></a><a id="mayar" href="https://store.myr.id/pl/uji?x=1">Mayar</a></body></html>';
  const add = (id, body, status = 200, role = 'admin') =>
    request('admin/landings/' + id, role, status, 'PUT', { productId: 'excel', title: 'Promo', fileId: plain, ...body });
  await add('lp-a', {}, 403, 'member');
  await add('lp-a', {});
  await add('lp-b', { title: 'Diskon', fileId: custom });
  const landings = async () => (await request('admin', 'admin')).products.find((p) => p.id === 'excel').landings;
  assert.deepEqual((await landings()).map((l) => l.slug), ['belajar-excel-1', 'belajar-excel-2']);
  for (const used of ['belajar-excel', 'belajar-excel-1', 'career', 'login']) await add('lp-b', { slug: used }, 409);
  await add('lp-b', { slug: 'dua kata' }, 400);
  await add('lp-b', { title: 'Diskon', fileId: custom, slug: 'Diskon-Excel' });
  await put('diskon-excel', 409);
  await add('lp-c', { productId: 'tidak-ada' }, 404);
  assert.equal((await request('member', 'member')).products.find((p) => p.id === 'excel').landings, undefined);
  assert.ok((await request('products')).every((p) => !('landings' in p)));
  await db.product.update({ where: { id: 'excel' }, data: { mayarUrl: 'https://store.myr.id/pl/uji' } });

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

  const shared = await visit('/diskon-excel?reff=dewi1', 'app.eduwikan.id');
  assert.match(shared.headers.get('content-security-policy'), /sandbox(?!.*allow-same-origin)/);
  assert.match(shared.headers.get('set-cookie'), /^referral=DEWI1\./);
  assert.match(await shared.text(), /^<!DOCTYPE html><html><head><meta charset="utf-8"><script>[^]*Ambil diskon/);
  await db.product.update({ where: { id: 'excel' }, data: { sellOnline: false } });
  assert.equal((await visit('/diskon-excel')).status, 404);
  await db.product.update({ where: { id: 'excel' }, data: { sellOnline: true } });

  // The home page can be a built-in version or an uploaded page, and never goes down with the file storage.
  const homeRow = { productId: null, title: 'Beranda AI' };
  const homeFile = randomUUID();
  storage[homeFile] = HOME_EXAMPLE;
  const setHome = (value, status = 200, role = 'admin') => request('admin/settings/home', role, status, 'PUT', { value });
  await add('lp-home', { ...homeRow, fileId: homeFile });
  await setHome('v2', 403, 'member');
  for (const bad of ['v9', 'lp-a']) await setHome(bad, 404);
  await setHome('v2');
  assert.match(await (await visit('/')).text(), /<meta name="home-page" content="v2">/);
  await setHome('lp-home');
  const uploaded = await visit('/?reff=dewi1', 'app.eduwikan.id');
  assert.match(uploaded.headers.get('set-cookie'), /^referral=DEWI1\./);
  assert.ok((await uploaded.text()).includes('data-daftar-produk'));
  assert.match(await (await visit('/?v=1')).text(), /id="root"/);
  assert.match(await (await visit('/excel')).text(), /content="upload"/);
  assert.equal((await visit('/utama-1')).headers.get('x-robots-tag'), 'noindex');
  await request('admin/landings/lp-home', 'admin', 409, 'DELETE');
  await add('lp-home', { ...homeRow, fileId: randomUUID(), slug: 'utama-1' });
  const fallback = await visit('/');
  assert.equal(fallback.status, 200);
  assert.match(await fallback.text(), /id="root"/);
  await setHome('v1');
  await request('admin/landings/lp-home', 'admin', 200, 'DELETE');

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
  assert.equal(await target('app.eduwikan.test', '/diskon-excel?reff=DEWI1'), main + '/diskon-excel?reff=DEWI1');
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
      args: [
        '--host-resolver-rules=MAP *.eduwikan.test 127.0.0.1, MAP eduwikan.test 127.0.0.1',
        // Copying and random ids need the secure context that HTTPS gives in production.
        '--unsafely-treat-insecure-origin-as-secure=' + main + ',' + dashboard,
      ],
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

      // An uploaded page without a buy button gets one. Its own buttons and Mayar links lead to the same checkout.
      const bought = (url) => url.origin === dashboard && url.pathname === '/login' && url.searchParams.get('buy') === 'excel';
      await tab.setViewportSize({ width: 320, height: 700 });
      await tab.goto(main + '/belajar-excel-1?reff=dewi2');
      assert.equal(await tab.evaluate(() => document.body.dataset.ran), '1');
      await tab.getByRole('link', { name: 'Beli sekarang' }).waitFor();
      assert.ok((await tab.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
      await shot('landing-upload-320');
      await tab.getByRole('link', { name: 'Beli sekarang' }).click();
      await tab.waitForURL(bought);
      assert.match(await tab.evaluate(() => document.cookie), /referral=DEWI2\./);
      for (const name of ['Ambil diskon', 'Mayar']) {
        await tab.goto(main + '/diskon-excel');
        await tab.waitForTimeout(1500);
        assert.equal(await tab.locator('#eduwikan-beli').count(), 0);
        await tab.getByText(name).click();
        await tab.waitForURL(bought);
      }

      // The admin uploads two pages at once, copies a link, renames it, replaces the file and deletes it.
      await tab.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: dashboard });
      await tab.evaluate(
        (id) =>
          localStorage.setItem(
            'sb-auth-auth-token',
            JSON.stringify({ access_token: 'admin', expires_at: Date.now() / 1000 + 3600, refresh_token: 'fixture', user: { id } }),
          ),
        users.admin,
      );
      await tab.route('**/api/admin/files', (route) => {
        const fileId = randomUUID();
        storage[fileId] = route.request().postData();
        return route.fulfill({ json: { fileId } });
      });
      const html = (name, body) => ({
        name,
        mimeType: 'text/html',
        buffer: Buffer.from('<!doctype html><html><head><title></title></head><body>' + body + '</body></html>'),
      });
      await tab.goto(dashboard + '/admin/products');
      await tab.getByRole('button', { name: 'Landing page ' + before.title }).click();
      const modal = tab.getByRole('dialog', { name: /^Landing page/ });
      await modal.getByLabel(/Unggah landing page/).setInputFiles([
        html('ramadan.html', '<h1>Ramadan</h1><img src="foto/a.png">'),
        html('guru.html', '<h1>Guru</h1><a href="#beli">Beli</a>'),
        { name: 'rusak.html', mimeType: 'text/html', buffer: Buffer.from('halo') },
      ]);
      await modal.getByText('rusak.html: Isinya bukan halaman HTML lengkap.').waitFor();
      await modal.getByText(/1 gambar atau berkas tidak akan muncul.*foto\/a\.png/).waitFor();
      const row = modal.getByRole('listitem').filter({ has: tab.getByRole('heading', { name: 'guru' }) });
      await row.getByText('belajar-excel-3').waitFor();
      await tab.evaluate(() => document.querySelector('[role=dialog] h3').scrollIntoView({ block: 'center' }));
      assert.ok((await tab.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
      assert.ok((await modal.locator('> div:nth-child(2)').evaluate((el) => el.scrollWidth - el.clientWidth)) <= 0);
      process.env.PREVIEW_DIR && (await tab.screenshot({ path: process.env.PREVIEW_DIR + '/landing-admin-320.png' }));
      await tab.setViewportSize({ width: 1366, height: 900 });
      process.env.PREVIEW_DIR && (await tab.screenshot({ path: process.env.PREVIEW_DIR + '/landing-admin-1366.png' }));
      await row.getByRole('button', { name: 'Salin link guru' }).click();
      await row.getByText('Link tersalin').waitFor();
      assert.equal(await tab.evaluate(() => navigator.clipboard.readText()), main + '/belajar-excel-3');
      await row.getByRole('button', { name: 'Ubah link guru' }).click();
      await row.getByLabel('Alamat link').fill('diskon-excel');
      await row.getByRole('button', { name: 'Simpan' }).click();
      await tab.getByText(/sudah dipakai landing page Diskon/).waitFor();
      await row.getByLabel('Alamat link').fill('Excel Guru');
      await row.getByRole('button', { name: 'Simpan' }).click();
      await row.getByRole('button', { name: 'Salin link guru' }).waitFor();
      assert.equal((await visit('/excel-guru')).status, 200);
      await row.getByLabel('Ganti file guru').setInputFiles(html('baru.html', '<h1>Versi baru</h1>'));
      await row.getByText(/belum punya tombol beli/).waitFor();
      assert.match(await (await visit('/excel-guru')).text(), /Versi baru/);
      await row.getByRole('button', { name: 'Hapus guru' }).click();
      await tab.locator('.popup-confirm').click();
      await row.waitFor({ state: 'detached' });
      assert.equal((await visit('/excel-guru')).status, 404);

      // Every built-in version sells every product, and all its links lead somewhere.
      const onSale = await request('products');
      // The first tab is signed in as the admin by now.
      const guest = await (await browser.newContext({ viewport: { width: 1366, height: 900 } })).newPage();
      guest.setDefaultTimeout(10000);
      await guest.route('https://**', (route) => route.abort());
      guest.on('pageerror', (e) => errors.push(e.message));
      const guestShot = (name) =>
        process.env.PREVIEW_DIR && guest.screenshot({ path: process.env.PREVIEW_DIR + '/' + name + '.png', fullPage: true });
      for (const version of ['v1', 'v2', 'v3']) {
        await setHome(version);
        for (const product of onSale) {
          await guest.goto(main + '/?reff=dewi3');
          if (version === 'v3') await guest.getByRole('button', { name: new RegExp('^' + product.title) }).click();
          const buy = version === 'v1'
            ? guest.locator('#produk article').filter({ hasText: product.title }).getByRole('button')
            : guest.getByRole('button', { name: 'Beli ' + product.title });
          await buy.click();
          await guest.waitForURL((url) => url.origin === dashboard && url.pathname === '/login');
        }
        await guest.goto(main + '/');
        await guest.getByText(onSale[0].title).first().waitFor();
        const dead = await guest.evaluate(() =>
          [...document.querySelectorAll('a')].map((a) => a.getAttribute('href')).filter((h) => !h || (h.startsWith('#') && h !== '#' && !document.getElementById(h.slice(1)))),
        );
        assert.deepEqual(dead, [], version);
        await guest.goto(main + '/#produk');
        await guest.waitForTimeout(600);
        assert.ok(Math.abs(await guest.locator('#produk').evaluate((el) => el.getBoundingClientRect().top)) < 300, version);
        await guest.evaluate(() => document.querySelectorAll('.reveal, [class*=reveal]').forEach((el) => el.scrollIntoView()));
        await guestShot('home-' + version);
        await guest.setViewportSize({ width: 320, height: 700 });
        assert.ok((await guest.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, version + ' overflows');
        await guestShot('home-' + version + '-320');
        await guest.setViewportSize({ width: 1366, height: 900 });
        await guest.goto(main + '/' + onSale[0].slug);
        await guest.getByRole('navigation').getByRole('link', { name: 'Produk', exact: true }).first().click();
        await guest.waitForURL(main + '/#produk');
        await guest.locator('#produk').waitFor();
      }

      // The admin copies the prompt, is told what a broken page misses and publishes the page that passes.
      await tab.goto(dashboard + '/admin/landing');
      await tab.getByRole('button', { name: 'Salin prompt halaman utama' }).click();
      await tab.getByText('Prompt tersalin').waitFor();
      const prompt = await tab.evaluate(() => navigator.clipboard.readText());
      for (const part of ['data-daftar-produk', 'KODE: belajar-excel', before.title, 'KODE: career']) assert.ok(prompt.includes(part), part);
      await shot('home-admin');
      const pick = tab.getByLabel(/Unggah halaman utama/);
      const broken = HOME_EXAMPLE.replace('href="#tentang"', 'href="#hilang"')
        .replace(' data-beli>', '>')
        .replace('</body>', '<div style="width:900px">x</div><script>tidakAda()</script></body>');
      await pick.setInputFiles({ name: 'rusak.html', mimeType: 'text/html', buffer: Buffer.from(broken) });
      const test = tab.getByRole('dialog', { name: /^Uji/ });
      for (const text of [/Tombol beli untuk/, /menuju #hilang/, /bergeser ke samping/, /tidakAda is not defined/]) await test.getByText(text).first().waitFor();
      await shot('home-test-broken');
      await test.getByRole('button', { name: 'Salin prompt perbaikan' }).click();
      await test.getByText('Prompt tersalin').waitFor();
      assert.match(await tab.evaluate(() => navigator.clipboard.readText()), /MASALAH YANG DITEMUKAN SISTEM\n- /);
      await test.getByRole('button', { name: 'Tutup' }).click();
      await tab.getByLabel('Atau tempel kode dari AI').fill('Ini hasilnya:\n```html\n' + HOME_EXAMPLE + '\n```');
      await tab.getByRole('button', { name: 'Simpan dan uji kode ini' }).click();
      await test.getByText(/^Lolos uji/).waitFor();
      await shot('home-test-ok');
      await test.getByRole('button', { name: 'Jadikan halaman utama' }).click();
      await test.waitFor({ state: 'detached' });
      await tab.setViewportSize({ width: 320, height: 700 });
      assert.ok((await tab.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
      await shot('home-admin-320');

      // Visitors buy every product from the uploaded home page with the affiliate code kept.
      for (const product of onSale) {
        await guest.goto(main + '/?reff=dewi4');
        const card = guest.locator('.kartu').filter({ has: guest.getByRole('heading', { name: product.title }) });
        assert.ok((await card.innerText()).includes('Rp' + product.price.toLocaleString('id-ID')));
        await card.getByRole('button', { name: 'Beli sekarang' }).click();
        await guest.waitForURL((url) => url.origin === dashboard && url.searchParams.get('buy') === product.id);
        assert.match(await guest.evaluate(() => document.cookie), /referral=DEWI4\./);
      }
      await guest.goto(main + '/');
      await guest.getByRole('link', { name: 'Lihat detail' }).first().click();
      await guest.getByRole('link', { name: 'Eduwikan beranda' }).click();
      await guest.locator('.kartu').first().waitFor();
      await guest.goto(main + '/');
      await guest.locator('.kartu').first().waitFor();
      await guestShot('home-upload');
      // The broken upload above fails on purpose.
      assert.deepEqual(errors.filter((text) => text !== 'tidakAda is not defined'), []);
    } finally {
      await browser.close();
    }
  }
  server.close();
  server.closeAllConnections();
  await db.setting.deleteMany();
  await db.landingPage.deleteMany();
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  await put('');
  assert.equal((await request('products')).find((p) => p.id === 'excel').slug, 'excel');
  await db.product.update({ where: { id: 'excel' }, data: row });
  console.log('Domains OK');
}
