import { LESSON_EXAMPLE } from '../src/app/admin/lessonPrompt.js';
import jsQR from 'jsqr';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { lessonScreens } from './lessons.mjs';
/** A page that follows the AI prompt but looks different: its second section sits behind a tab. */
function aiPage() {
  const tail = '<p>' + 'Isi materi yang panjang. '.repeat(120) + '</p>';
  const second = `<section data-bagian="Rumus &amp; logika" hidden><h2>Rumus &amp; logika</h2>
    <article data-topik="Fungsi IF"><h3>Fungsi IF</h3>${tail}<iframe title="Contoh IF" src="https://www.youtube.com/embed/FarDiJcJ2dU"></iframe><div data-progress></div></article></section>`;
  return LESSON_EXAMPLE.replace('LINK_YOUTUBE', 'https://www.youtube.com/watch?v=FarDiJcJ2dU')
    .replace('LINK_UNDUHAN', 'https://example.com/latihan.xlsx')
    .replace(' target="_blank" rel="noopener"', '')
    .replaceAll('NAMA BAGIAN PERTAMA', 'Dasar')
    .replaceAll('JUDUL TOPIK PERTAMA', 'Fungsi SUM')
    .replace('<main>', '<main><button type="button" id="tab" data-buka="Rumus &amp; logika">Logika</button>')
    .replace('</section>', '</section>' + second)
    .replace('<script>', `<script>localStorage.setItem('a', 1);
      document.querySelector('#tab').onclick = () => document.querySelectorAll('[data-bagian]').forEach((s, i) => { s.hidden = i !== 1; });`);
}

async function aiLesson(page, button, capture) {
  await button('Tambah File Akses').click();
  await page.getByRole('button', { name: /Materi Interaktif/ }).click();
  await page.getByPlaceholder('Ratusan Rumus Excel').fill('Materi AI');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await button('Salin prompt materi baru').click();
  await button('Prompt tersalin').waitFor();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /data-bagian[^]*data-topik[^]*data-progress/);
  await page.setViewportSize({ width: 320, height: 700 });
  const extra = () => page.locator('.studio > div:nth-child(2)').evaluate((el) => el.scrollWidth - el.clientWidth);
  assert.ok((await extra()) <= 0);
  await capture('ai-prompt-320');
  const code = page.getByLabel(/tempel kodenya di sini/);
  await code.fill('Ini kodenya');
  await button('Pakai kode ini').click();
  await page.getByText('Kodenya belum lengkap').waitFor();
  await button('Mengerti').click();
  const good = aiPage();
  // A broken answer is explained, can be copied into a repair prompt and is not saved by accident.
  await code.fill('Tentu!\n```html\n' + good.replace('href="https://example.com/latihan.xlsx"', 'href="#"') + '\n```');
  await button('Pakai kode ini').click();
  await page.getByText('1 hal perlu diperbaiki').waitFor();
  assert.ok((await extra()) <= 0);
  await capture('ai-problem-320');
  await page.setViewportSize({ width: 1366, height: 900 });
  await button('Salin prompt perbaikan').click();
  await button('Prompt tersalin').waitFor();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /MASALAH YANG DITEMUKAN SISTEM\n- Link “#”/);
  await button('Simpan').click();
  await button('Perbaiki dulu').click();
  await page.locator('.studio input[type=file]').setInputFiles({ name: 'materi.html', mimeType: 'text/html', buffer: Buffer.from(good) });
  await page.locator('.popup-confirm').click();
  await page.getByText('Semua penanda terbaca').waitFor();
  await page.getByText('Terbaca: 2 bagian, 2 topik dengan centang progres, 2 video, 1 link.').waitFor();
  await capture('ai-ok');
  await button('Pratinjau').click();
  const frame = page.frameLocator('iframe[title="Pratinjau materi"]');
  const box = (name) => frame.getByRole('checkbox', { name: 'Sudah dipelajari: ' + name });
  await box('Fungsi SUM').check();
  assert.equal(await frame.locator('[data-progress] .edu-done').count(), 2);
  const player = page.getByRole('dialog', { name: 'Video pembahasan' });
  const plays = async (name) => {
    // Headless Chrome can send mouse clicks to the wrong frame this late in a long session.
    await frame.getByRole('button', { name }).press('Enter');
    await player.locator('iframe').waitFor();
    const { width, height } = await player.locator('iframe').boundingBox();
    assert.ok(width > height);
    await player.getByRole('button', { name: 'Tutup' }).click();
    await player.waitFor({ state: 'hidden' });
  };
  await plays('Tonton video');
  await page.context().route('https://example.com/**', (route) => route.fulfill({ contentType: 'text/html', body: '<h1>File</h1>' }));
  const opened = page.waitForEvent('popup');
  await frame.getByRole('link', { name: 'Unduh latihan' }).click();
  const tab = await opened;
  await tab.getByText('File').waitFor();
  // The new tab must be a normal page. A sandboxed one has the origin "null" and cannot use cookies.
  assert.equal(await tab.evaluate(() => self.origin), 'https://example.com');
  await tab.close();
  await frame.locator('#q').fill('sum');
  await page.getByLabel('Coba lompat ke bagian').selectOption('Rumus & logika');
  await box('Fungsi IF').check();
  assert.equal(await frame.locator('#q').inputValue(), '');
  await plays('Putar video: Contoh IF');
  await capture('ai-preview');
  await button('Kembali ke editor').click();
  const sent = page.waitForRequest((r) => r.url().includes('/api/admin/access/') && r.method() === 'PUT');
  await button('Simpan').click();
  await sent;
  await page.locator('.studio').waitFor({ state: 'detached' });
  assert.equal(await page.locator('dialog.popup').count(), 0);
  await page.setViewportSize({ width: 390, height: 844 });
  console.log('AI lesson OK');
}
async function lessonSections(page, button, capture) {
  const popup = page.locator('dialog.popup');
  const titles = () => page.locator('.record-list > button strong').allInnerTexts();
  const title = page.getByLabel('Judul materi', { exact: true });
  const section = page.locator('.record').getByLabel('Bagian', { exact: true });
  const start = await titles();
  await button('Tambah bagian').click();
  await popup.getByLabel('Nama bagian').fill('bagian PERTAMA');
  await page.keyboard.press('Enter');
  await popup.getByText('Bagian ini sudah ada.').waitFor();
  await popup.getByLabel('Nama bagian').fill('Surat lamaran');
  await capture('popup-section');
  await page.keyboard.press('Enter');
  await popup.waitFor({ state: 'detached' });
  await page.waitForFunction(() => document.activeElement.hasAttribute('data-first'));
  await title.fill('Pembuka');
  await button('Tambah materi').click();
  await title.fill('Penutup');
  assert.equal(await section.inputValue(), 'Surat lamaran');
  // Adding from a section heading puts the row inside that section, not at the end.
  await button('Tambah materi di Bagian pertama').click();
  await title.fill('Portofolio');
  assert.deepEqual(await titles(), [...start, 'Portofolio', 'Pembuka', 'Penutup']);
  await button('Ganti nama bagian Surat lamaran').click();
  await popup.getByLabel('Nama bagian').fill('Email lamaran');
  await popup.getByRole('button', { name: 'Simpan' }).click();
  await section.selectOption('Email lamaran');
  assert.deepEqual(await titles(), [...start, 'Pembuka', 'Penutup', 'Portofolio']);
  await button('Pindah ke atas').click();
  assert.deepEqual(await titles(), [...start, 'Pembuka', 'Portofolio', 'Penutup']);
  await capture('sections-desktop');
  await page.setViewportSize({ width: 390, height: 844 });
  await capture('sections-mobile');
  await page.locator('.record').getByRole('button', { name: 'Hapus', exact: true }).click();
  await popup.getByRole('heading', { name: /^Hapus materi/ }).waitFor();
  await page.waitForTimeout(300);
  await capture('popup-delete-mobile');
  // Escape closes only the popup and changes nothing.
  await page.keyboard.press('Escape');
  await popup.waitFor({ state: 'detached' });
  assert.equal((await titles()).length, start.length + 3);
  await page.setViewportSize({ width: 1366, height: 960 });
  await button('Pratinjau').click();
  const preview = page.frameLocator('iframe[title="Pratinjau materi"]');
  await preview.getByRole('heading', { name: 'Bagian 2. Email lamaran' }).waitFor();
  await button('Kembali ke editor').click();
  console.log('Lesson sections editor OK');
}
async function affiliateScreens(page, base, users, capture) {
  const signIn = (role) =>
    page.evaluate(
      ({ role, id }) =>
        localStorage.setItem(
          'sb-auth-auth-token',
          JSON.stringify({
            access_token: role,
            expires_at: Date.now() / 1000 + 3600,
            refresh_token: 'fixture',
            user: { id },
          }),
        ),
      { role, id: users[role] },
    );
  const noOverflow = async (name) => {
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(extra <= 0, name + ' overflows by ' + extra);
  };
  const shots = async (name) => {
    for (const width of [390, 768, 1366]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(150);
      await noOverflow(name + width);
      await capture(name + '-' + width);
    }
    await page.setViewportSize({ width: 390, height: 844 });
  };
  const state = await (await page.request.get(base + '/api/member', { headers: { Authorization: 'Bearer member' } })).json();
  let affiliate = null;
  const offered = state.products.slice(0, 3).map((p) => p.id);
  let sent;
  await page.route('**/api/affiliate', async (route) => {
    sent = route.request().postDataJSON();
    if (sent.code === 'DIPAKAI')
      return route.fulfill({ status: 409, json: { error: 'Kode DIPAKAI sudah dipakai. Pilih kode lain.' } });
    affiliate = { ...sent, status: 'PENDING', products: offered, mayarCode: null };
    return route.fulfill({ json: { ok: true } });
  });
  const product = { ...state.products.find((p) => p.id === 'excel') || state.products[0], ready: true };
  const partner = { id: 'aaaaaaaa-0000-4000-8000-000000000001', amount: 99000, method: 'partner',
    label: 'Halaman pembayaran Mayar', action: 'https://store.myr.id/pl/sample?ma=dewi1',
    expiresAt: new Date(Date.now() + 8e7).toISOString(), code: null, awaitingCode: false };
  let order = null;
  await page.route('**/api/member', (route) =>
    route.fulfill({ json: { ...state, affiliate, referrals: 3, canPay: true, owned: [],
      products: [product, ...state.products.filter((p) => p.id !== product.id)],
      orders: order ? [{ ...order, productId: product.id, status: 'pending', checkout: order }] : [] } }));

  await page.goto(base + '/?reff=dewi1');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('referral')));
  assert.equal(saved.code, 'DEWI1');
  assert.ok(Math.abs(saved.until - Date.now() - 2592e6) < 60000);
  await page.goto(base + '/?reff=x');
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('referral')).code), 'DEWI1');

  await page.goto(base + '/dashboard/affiliate');
  const invite = page.getByRole('link', { name: 'Daftar di Mayar' });
  assert.match(await invite.getAttribute('href'), /^https:\/\/web\.mayar\.id\/sign-in\/referral\//);
  await shots('affiliate-apply');
  await page.getByLabel('Kode referral').fill('dipakai');
  await page.getByLabel('Nomor WhatsApp').fill('08123456789');
  await page.getByRole('button', { name: 'Kirim pengajuan' }).click();
  await page.getByRole('alert').getByText('sudah dipakai').waitFor();
  await page.getByLabel('Kode referral').fill('dewi-01');
  await page.getByRole('button', { name: 'Kirim pengajuan' }).click();
  await page.getByText('Pengajuan sedang ditinjau').waitFor();
  assert.equal(sent.code, 'DEWI01');
  await shots('affiliate-pending');
  await page.route('**/api/affiliate/link', (route) => {
    if (!route.request().postDataJSON().link.includes('?ma='))
      return route.fulfill({ status: 400, json: { error: 'Link Excel tidak memuat ?ma=.' } });
    affiliate = { ...affiliate, mayarCode: 'UYJ3Jne' };
    return route.fulfill({ json: { ok: true } });
  });
  await page.getByLabel('Link affiliate Mayar').fill('https://store.myr.id/pl/a');
  await page.getByRole('button', { name: 'Simpan link' }).click();
  await page.getByRole('alert').getByText('tidak memuat').waitFor();
  await page.getByLabel('Link affiliate Mayar').fill('https://store.myr.id/pl/a?ma=b');
  await page.getByRole('button', { name: 'Simpan link' }).click();
  await page.getByText('Link Mayar tersambung').waitFor();
  assert.equal(await page.getByLabel('Link affiliate Mayar').isVisible(), false);
  await page.getByText('Ganti link').click();
  await page.getByLabel('Link affiliate Mayar').waitFor();
  affiliate = { ...affiliate, status: 'APPROVED' };
  await page.reload();
  await page.getByText(base + '/?reff=DEWI01').waitFor();
  const choice = page.getByLabel('Link untuk');
  await choice.selectOption({ index: 1 });
  await page.getByText(base + '/' + (await choice.inputValue()) + '?reff=DEWI01').waitFor();
  assert.notEqual(await choice.inputValue(), '');
  await shots('affiliate-approved');
  affiliate = null;

  let query;
  await page.route('**/api/payment-methods?*', (route) => {
    query = new URL(route.request().url()).searchParams;
    return route.fulfill({ json: [{ id: 'partner', label: partner.label, amount: 99000 }] });
  });
  await page.route('**/api/checkout', (route) => {
    assert.equal(route.request().postDataJSON().referral, 'DEWI1');
    order = partner;
    return route.fulfill({ json: partner });
  });
  await page.route('https://store.myr.id/**', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: `<p id="p"></p><script>addEventListener('message', (e) => {
        if (e.data.target === 'mayar-checkout-embed')
          p.textContent = 'Kode ' + new URLSearchParams(location.search).get('ma') + ', mode ' + e.data.data.layoutMode;
      })</script>`,
    }),
  );
  await page.route('**/api/orders/*/check', (route) => route.fulfill({ json: { ok: true } }));
  await page.goto(base + '/dashboard?buy=' + product.id);
  const pay = page.getByRole('button', { name: 'Lanjut ke pembayaran' });
  await pay.waitFor();
  assert.equal(query.get('ref'), 'DEWI1');
  await shots('partner-confirm');
  await pay.click();
  const open = page.getByRole('link', { name: 'Buka di tab baru' });
  assert.equal(await open.getAttribute('href'), partner.action);
  const checkout = page.frameLocator('iframe[title="Pembayaran Mayar"]');
  await checkout.getByText('Kode dewi1, mode SIMPLE').waitFor();
  await shots('partner-pay');
  await page.getByRole('button', { name: 'Salin email' }).click();
  const checked = page.waitForRequest('**/api/orders/*/check', { timeout: 15000 });
  await checked;
  for (const path of ['member', 'affiliate', 'affiliate/link', 'checkout', 'payment-methods?*', 'orders/*/check'])
    await page.unroute('**/api/' + path);

  await signIn('admin');
  const admin = await (await page.request.get(base + '/api/admin', { headers: { Authorization: 'Bearer admin' } })).json();
  const entry = admin.affiliates[0];
  admin.affiliates = [
    { ...entry, status: 'PENDING' },
    { ...entry, userId: 'b', status: 'PENDING', mayarCode: null },
    { ...entry, userId: 'c', status: 'APPROVED' },
  ];
  admin.purchases = [{ id: 'c', productId: admin.products[0].id, email: 'pembeli.dengan.email.panjang@example.com',
    name: 'Pembeli', amount: 99000, createdAt: new Date().toISOString() }];
  let put;
  await page.route('**/api/admin', (route) => route.fulfill({ json: admin }));
  await page.route(/api\/admin\/(affiliates|purchases)\//, (route) => {
    put = route.request().postDataJSON();
    return route.fulfill({ json: { ok: true } });
  });
  await page.goto(base + '/admin/affiliates');
  await page.getByText('Menunggu link Mayar dari affiliate').waitFor();
  await shots('admin-affiliates');
  const approve = page.getByRole('button', { name: 'Setujui' });
  assert.equal(await approve.nth(1).isDisabled(), true);
  await approve.first().click();
  await page.getByText('Perubahan tersimpan').waitFor();
  assert.deepEqual(put, { status: 'APPROVED' });
  await page.getByRole('button', { name: 'Tolak' }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Tolak' }).click();
  await page.getByRole('dialog').waitFor({ state: 'detached' });
  assert.deepEqual(put, { status: 'REJECTED' });
  await page.goto(base + '/admin/orders');
  await page.getByText('Pembelian belum diklaim').waitFor();
  await shots('admin-unclaimed');
  const account = admin.users.find((u) => u.active);
  await page.getByLabel(/^Akun untuk pembelian/).selectOption(account.id);
  await page.getByRole('button', { name: 'Buka akses' }).click();
  await page.locator('.popup-confirm').click();
  await page.getByText('Perubahan tersimpan').waitFor();
  assert.deepEqual(put, { userId: account.id });
  await page.unroute('**/api/admin');
  await page.unroute(/api\/admin\/(affiliates|purchases)\//);
  console.log('Affiliate screens OK');
}
export default async function (base, users) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*', async (route) => {
      const target = new URL(route.request().url());
      if (target.origin === base) return route.continue();
      if (target.hostname === 'auth.example.com') {
        if (target.pathname.endsWith('/authorize')) {
          assert.equal(target.searchParams.get('provider'), 'google');
          assert.equal(target.searchParams.get('redirect_to'), base + '/auth/callback');
          assert.ok(target.searchParams.get('code_challenge'));
          return route.fulfill({ status: 302, headers: { location: base + '/auth/callback?code=abc' } });
        }
        if (target.pathname.endsWith('/token')) {
          assert.ok(route.request().postDataJSON().code_verifier);
          return route.fulfill({
            headers: { 'Access-Control-Allow-Origin': '*' },
            json: {
              access_token: 'member',
              refresh_token: 'test',
              expires_in: 3600,
              token_type: 'bearer',
              user: { id: users.member },
            },
          });
        }
      }
      return route.abort();
    });
    await page.goto(base + '/admin');
    await page.waitForURL(base + '/login', { timeout: 4000 });
    await page.goto(base + '/login?buy=live');
    await page.getByText('Login with Google').click({ timeout: 5000 });
    await page.waitForURL(base + '/dashboard', { timeout: 7000 });
    await page.getByRole('dialog').waitFor({ timeout: 3000 });
    const capture = async (name) => {
      if (process.env.PREVIEW_DIR)
        await page.screenshot({ path: process.env.PREVIEW_DIR + '/' + name + '.png' });
    };
    page.setDefaultTimeout(4500);
    await page.getByText('BRI VA', { exact: true }).waitFor();
    assert.equal(await page.locator('dialog input[name=mobile]').inputValue(), '0811111111');
    assert.doesNotMatch(await page.innerText('dialog'), /mayar/i);
    await capture('billing');
    await page.route('**/api/checkout', (route) => {
      assert.equal(route.request().postDataJSON().mobile, '08123456789');
      const method = route.request().postDataJSON().paymentMethod;
      return route.fulfill({
        json: {
          id: 'test',
          amount: 42000,
          label: {
            'va/bri': 'BRI VA',
            qris: 'QRIS',
            'retail/alfamart': 'Alfamart',
            'retail/indomaret': 'Indomaret',
          }[method],
          method,
          expiresAt: new Date(Date.now() + 60000).toISOString(),
          action: null,
          code:
            method === 'qris' ? 'not-a-real-payment' : method === 'va/bri' ? '12345678901234' : 'STORE01234',
        },
      });
    });
    await page.locator('input[name="mobile"]').fill('08123456789');
    await page.getByRole('button', { name: /Bayar Rp/ }).click();
    await page.locator('dialog svg title').waitFor({ state: 'attached' });
    assert.equal(new URL(page.url()).pathname, '/dashboard');
    await page.keyboard.press('Escape');
    for (const label of ['BRI VA', 'Alfamart', 'Indomaret']) {
      await page.getByRole('button', { name: 'Beli', exact: true }).first().click();
      await page.getByText(label, { exact: true }).click();
      await page.locator('input[name="mobile"]').fill('08123456789');
      await page.getByRole('button', { name: /Bayar Rp/ }).click();
      if (label === 'BRI VA') await page.getByText('12345678901234').waitFor();
      else {
        await page.getByText('STORE01234').waitFor();
        await page.getByText('Cara bayar di ' + label).waitFor();
        await capture('outlet');
      }
      assert.equal(await page.locator('dialog iframe').count(), 0);
      assert.doesNotMatch(await page.innerText('dialog'), /mayar/i);
      await page.keyboard.press('Escape');
    }
    await page.getByRole('button', { name: 'Buka menu' }).click();
    await page.getByRole('button', { name: /Dokumen/ }).click();
    await page.getByRole('link', { name: 'PDF', exact: true }).waitFor();
    await page.getByRole('button', { name: 'Tutup menu' }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await capture('home-mobile');
    await page.setViewportSize({ width: 1440, height: 960 });
    await capture('home');
    await page.getByRole('textbox', { name: 'Cari materi' }).fill('PDF');
    await page.getByRole('link', { name: /^PDF/ }).first().click();
    await page.getByRole('heading', { name: 'PDF', exact: true }).waitFor();
    await page.setViewportSize({ width: 390, height: 844 });
    console.log('PKCE OK');
    // Only the site origin should leave the dashboard, even for links with query parameters.
    await page.route('**/api/member', async (route) => {
      const response = await route.fetch();
      const data = await response.json();
      const url = 'https://youtu.be/abcdefghijk';
      data.owned = ['live'];
      data.access.find((item) => item.id === 'pdf1').pdf = { fileId: 'fixture', name: 'Modul.pdf' };
      data.products.find((p) => p.id === 'live').accessIds.push('course', 'template', 'lesson');
      data.access.push(
        { id: 'lesson', type: 'interactive', title: 'Rumus Excel', page: { fileId: 'lesson' } },
        { id: 'course', type: 'video', title: 'Kursus', videos: [{ id: 'intro', title: 'Intro', url }] },
        { id: 'template', type: 'template', title: 'Contoh', tutorial: { kind: 'video', url } },
      );
      await route.fulfill({ response, json: data });
    });
    await page.goto(base + '/dashboard/p/live');
    await page.getByText('Excel · Sheets', { exact: true }).waitFor();
    await page.getByText('Video Course · 1 video', { exact: true }).waitFor();
    assert.match(await page.locator('a[href$="/akses/pdf1"] span.text-ew-muted').innerText(), /^PDF$/);
    await page.route('**/api/files/lesson', (route) =>
      route.fulfill({
        contentType: 'application/octet-stream',
        body: process.env.LESSON_FILE
          ? readFileSync(process.env.LESSON_FILE)
          : `<html><body>
          <header><div class="w"><div class="top"><h1>Rumus Excel</h1></div><input id="q"></div></header>
          <article><h3>1. SUM</h3><code>=SUM(D4:D303)</code>
          <button data-v="001" data-y="FarDiJcJ2dU">SUM</button>
          <a class="yt" href="https://youtube.com/shorts/FarDiJcJ2dU" target="_blank">Tonton video pembahasan</a>
          <a class="un" href="latihan/001-Latihan-Rumus-SUM.xlsx" download="001 Latihan Rumus SUM.xlsx">Unduh latihan</a></article>
          <dialog><iframe id="yf"></iframe></dialog></body></html>`,
      }),
    );
    await page.getByRole('link', { name: 'Rumus Excel Materi Interaktif' }).click();
    const lesson = page.frameLocator('iframe[title="Rumus Excel"]');
    await lesson.locator('#q').waitFor();
    assert.equal(await lesson.locator('body').evaluate(() => window.origin), 'null');
    await lesson.locator('header .top h1').waitFor();
    assert.equal(await page.locator('main h1').count(), 0);
    const reader = page.locator('iframe[title="Rumus Excel"]');
    assert.deepEqual(await reader.boundingBox(), { x: 0, y: 72, width: 390, height: 772 });
    const shorts = 'https://www.youtube.com/embed/FarDiJcJ2dU**';
    await page.route(shorts, (route) => route.fulfill({ contentType: 'text/html', body: 'Video' }));
    const player = page.waitForRequest(shorts);
    await lesson.locator('[data-y="FarDiJcJ2dU"]').first().click();
    assert.equal(await (await player).headerValue('referer'), base + '/');
    await page.locator('dialog[open] iframe').waitFor();
    await page.getByRole('button', { name: 'Tutup', exact: true }).click();
    await page.locator('dialog[open] iframe').waitFor({ state: 'detached' });
    const tabs = page.context().pages().length;
    // Same Chrome limit as in aiLesson: the dialog above the frame has only just closed.
    await page.waitForTimeout(700);
    await lesson.locator('a.yt').first().click();
    await page.locator('dialog[open] iframe').waitFor();
    assert.equal(page.context().pages().length, tabs);
    await page.getByRole('button', { name: 'Tutup', exact: true }).click();
    await page.waitForTimeout(700);
    const practice = page.waitForEvent('download');
    await lesson.locator('a.un').first().click();
    const file = await practice;
    assert.equal(file.suggestedFilename(), '001 Latihan Rumus SUM.xlsx');
    assert.equal(
      readFileSync(await file.path())
        .subarray(0, 2)
        .toString(),
      'PK',
    );
    console.log('Workbook download OK');
    await page.unroute(shorts);
    console.log('Lesson Shorts OK');
    const fixture = await browser.newPage();
    await fixture.setContent('<p style="break-after:page">Halaman pertama</p><p>Halaman kedua</p>');
    const pdf = await fixture.pdf();
    await fixture.close();
    let downloads = 0;
    await page.route('**/api/files/fixture', (route) => {
      downloads++;
      return route.fulfill({ contentType: 'application/pdf', body: pdf });
    });
    await page.goto(base + '/dashboard/akses/pdf1');
    await page.getByText('2 halaman').waitFor();
    await page.waitForFunction(() => document.querySelector('canvas')?.width > 300);
    const expand = page.getByRole('button', { name: 'Layar penuh', exact: true });
    const collapse = page.getByRole('button', { name: 'Keluar dari layar penuh' });
    await expand.click();
    await collapse.waitFor();
    assert.ok(await page.evaluate(() => !!document.fullscreenElement));
    await page.getByRole('button', { name: 'Perbesar' }).click();
    await page.getByText('120%').waitFor();
    await page.waitForFunction(() => document.querySelector('canvas')?.width > 400);
    await capture('pdf-fullscreen');
    await collapse.click();
    await expand.waitFor();
    await page.evaluate(() => Object.defineProperty(document, 'fullscreenEnabled', { value: false }));
    await expand.click();
    await collapse.waitFor();
    assert.equal(await page.evaluate(() => document.body.style.overflow), 'hidden');
    await page.keyboard.press('Escape');
    await expand.waitFor();
    assert.equal(downloads, 1);
    console.log('PDF fullscreen OK');
    const embed = 'https://www.youtube.com/embed/**';
    await page.route(embed, (route) => route.fulfill({ contentType: 'text/html', body: 'Video' }));
    for (const item of ['course', 'template']) {
      const request = page.waitForRequest(embed);
      await page.goto(base + '/dashboard/akses/' + item + '?ref=test');
      assert.equal(await (await request).headerValue('referer'), base + '/');
    }
    await page.unroute(embed);
    await page.unroute('**/api/member');
    console.log('YouTube Referer OK');
    await affiliateScreens(page, base, users, capture);
    await lessonScreens(page, base, users, capture);
    await page.evaluate(() => localStorage.clear());
    for (let [key, paths] of Object.entries({
      public: ['/', '/excel', '/login', '/privacy-policy', '/terms-of-service'],
      admin: [
        '/admin',
        '/admin/products',
        '/admin/access',
        '/admin/landing',
        '/admin/users',
        '/admin/orders',
        '/admin/activity',
        '/admin/affiliates',
      ],
      member: [
        '/dashboard',
        '/dashboard/produk',
        '/dashboard/account',
        '/dashboard/affiliate',
        '/dashboard/interview/questions',
        '/dashboard/checklist',
        '/dashboard/tracker',
        '/dashboard/career',
        '/dashboard?buy=career',
      ],
    })) {
      if (users[key])
        await page.evaluate(
          ({ key, id }) =>
            localStorage.setItem(
              'sb-auth-auth-token',
              JSON.stringify({
                access_token: key,
                expires_at: Date.now() / 1000 + 3600,
                refresh_token: 'fixture',
                user: { id },
              }),
            ),
          { key, id: users[key] },
        );
      for (const path of paths) {
        await page.goto(base + path);
        await page.waitForTimeout(350);
        const size = page.viewportSize();
        await page.setViewportSize({ width: 320, height: 700 });
        const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(extra <= 0, path + ' overflows a 320px phone by ' + extra);
        await page.setViewportSize(size);
        if (path === '/admin/access') {
          page.setDefaultTimeout(7000);
          await capture('access-mobile');
          await page.getByRole('button', { name: 'Tambah File Akses' }).click();
          await page.getByRole('button', { name: /Kuis Bersertifikat/ }).click();
          await page.getByPlaceholder('Kuis Akuntansi').fill('Kuis Matematika');
          for (let i = 0; i < 2; i++) {
            if (i) await page.getByRole('button', { name: /Tambah soal/ }).click();
            await page.getByPlaceholder('Tulis pertanyaan').fill('Berapa 1 + ' + i + '?');
            for (let n = 1; n <= 4; n++) await page.getByPlaceholder('Pilihan ' + n).fill(String(n));
            await page.getByLabel('Kunci jawaban ' + (i + 1)).check();
          }
          const saved = page.waitForResponse(
            (r) => r.url().includes('/api/admin/access/') && r.request().method() === 'PUT',
          );
          await page.getByRole('button', { name: 'Simpan', exact: true }).click();
          const response = await saved;
          assert.equal(response.status(), 200);
          assert.deepEqual(
            response
              .request()
              .postDataJSON()
              .questions.map((q) => q.correct),
            [0, 1],
          );
          await page.getByText('Kuis Matematika', { exact: true }).waitFor();
          console.log('Quiz admin OK');
          const button = (name) => page.getByRole('button', { name, exact: true });
          await button('Edit Kuis Excel').click();
          assert.equal(await page.locator('.record-list>button').count(), 30);
          await capture('quiz-mobile');
          await page.setViewportSize({ width: 1366, height: 960 });
          await capture('quiz-desktop');
          await page.locator('.record-list>button').nth(4).click();
          const before = await page.getByPlaceholder('Tulis pertanyaan').inputValue();
          await page.locator('.record').getByRole('button', { name: 'Hapus', exact: true }).click();
          await page.locator('.popup-confirm').click();
          await button('Urungkan penghapusan soal').click();
          assert.equal(await page.getByPlaceholder('Tulis pertanyaan').inputValue(), before);
          await button('Batal').click();
          await button('Buang perubahan').click();
          let html;
          const fileId = 'ae75ea5b-e054-4a08-a227-1d4bfe3777b0';
          await page.route('**/api/admin/files', (route) => {
            html = route.request().postDataBuffer();
            return route.fulfill({ json: { fileId } });
          });
          await page.route('**/api/files/' + fileId, (route) =>
            route.fulfill({ contentType: 'application/octet-stream', body: html }),
          );
          await button('Tambah File Akses').click();
          await page.getByRole('button', { name: /Materi Interaktif/ }).click();
          await page.getByPlaceholder('Ratusan Rumus Excel').fill('Karier');
          await button('Pakai template').click();
          await page.getByLabel('Judul materi', { exact: true }).fill('Membuat CV');
          await page.getByLabel('Tautan unduhan', { exact: true }).fill('https://example.com/cv.xlsx');
          await button('Tambah materi').click();
          await page.getByLabel('Judul materi', { exact: true }).fill('Wawancara');
          await button('Pratinjau').click();
          const preview = page.frameLocator('iframe[title="Pratinjau materi"]');
          await preview.getByText('2. Wawancara').waitFor();
          assert.equal(await preview.locator('a.un').getAttribute('href'), 'https://example.com/cv.xlsx');
          await button('Kembali ke editor').click();
          await button('Simpan').click();
          await button('Edit Karier').click();
          await page.locator('.record-list>button').first().waitFor();
          assert.equal(await page.getByLabel('Judul materi', { exact: true }).inputValue(), 'Membuat CV');
          if (process.env.LESSON_FILE) {
            await page.locator('.studio input[type="file"]').setInputFiles(process.env.LESSON_FILE);
            await page.locator('.popup-confirm').click();
            await page.locator('.record-list>button').nth(99).waitFor();
            await capture('excel-editor');
            await button('25 tanpa video').click();
            assert.equal(await page.locator('.record-list>button').count(), 25);
            await page.locator('.studio').getByRole('button', { name: 'Tampilkan semua' }).click();
            await page.getByLabel('Tautan unduhan', { exact: true }).fill('https://example.com/custom.xlsx');
            await page.getByLabel('Judul materi', { exact: true }).fill('SUM baru');
            await button('Pratinjau').click();
            await preview.getByText('1. SUM baru', { exact: true }).waitFor();
            assert.equal(
              await preview.locator('a.un').first().getAttribute('href'),
              'https://example.com/custom.xlsx',
            );
            await capture('excel-preview');
            await button('Simpan').click();
            await button('Edit Karier').click();
            await page.locator('.record-list>button').nth(99).waitFor();
            assert.equal(await page.getByLabel('Judul materi', { exact: true }).inputValue(), 'SUM baru');
          }
          await lessonSections(page, button, capture);
          await button('Batal').click();
          await button('Buang perubahan').click();
          await page.setViewportSize({ width: 390, height: 844 });
          await button('Tambah File Akses').click();
          await page.getByRole('button', { name: /Materi Interaktif/ }).click();
          await page.locator('.studio input[type=file]').setInputFiles({
            name: 'halaman.html',
            mimeType: 'text/html',
            buffer: Buffer.from(
              '<!doctype html><html lang="id"><body><h1>Jurnal</h1><a href="https://example.com/a">Unduh</a></body></html>',
            ),
          });
          await page.locator('.studio textarea').nth(1).fill('Jurnal umum');
          await button('Pratinjau').click();
          await preview.getByText('Jurnal umum', { exact: true }).waitFor();
          await button('Batal').click();
          await button('Buang perubahan').click();
          console.log('Lesson editor OK');
          await aiLesson(page, button, capture);
        }
        if (path === '/admin') {
          await capture('admin-mobile');
          await page.setViewportSize({ width: 1300, height: 900 });
          await capture('admin');
          await page.setViewportSize({ width: 390, height: 844 });
        }
        const body = await page.innerText('body');
        console.log(path, body.slice(0, 42));
        assert.ok(body.length > 30, path);
        assert.deepEqual(errors, []);
      }
    }
  } finally {
    await browser.close();
  }
}

export async function quizBrowser(base, users) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    page.setDefaultTimeout(8000);
    page.on('pageerror', (e) => console.error(e));
    await page.addInitScript(
      (id) =>
        localStorage.setItem(
          'sb-auth-auth-token',
          JSON.stringify({
            access_token: 'member',
            refresh_token: 'fixture',
            expires_at: Date.now() / 1000 + 3600,
            user: { id },
          }),
        ),
      users.member,
    );
    await page.goto(base + '/dashboard/akses/quiz-excel');
    await page.getByRole('button', { name: 'Mulai kuis' }).click();
    await page.locator('.quiz-sheet table').waitFor();
    for (let i = 0; i < 20; i++) {
      await page.getByRole('radio').first().check();
      await page.getByRole('button', { name: i === 19 ? 'Kumpulkan' : 'Selanjutnya', exact: true }).click();
    }
    await page.getByRole('link', { name: 'Sertifikat Saya', exact: true }).last().click();
    await page.getByRole('button', { name: 'Lihat sertifikat' }).first().click();
    const image = page.locator('img[alt^="Sertifikat "]');
    await image.waitFor();
    assert.equal(
      await image.evaluate(async (i) => {
        await i.decode();
        return i.naturalWidth;
      }),
      3072,
    );
    await image.screenshot({ path: '/tmp/edu-quiz-cert.png' });
    const publicUrl = await page.getByRole('link', { name: 'Verifikasi sertifikat' }).getAttribute('href');
    const guest = await browser.newPage({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
    for (const type of ['PDF', 'PNG']) {
      const download = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Unduh ' + type }).click();
      const file = await download;
      assert.equal(await file.failure(), null);
      const bytes = readFileSync(await file.path());
      // jsPDF embeds the original JPEG stream in the downloaded PDF.
      const start = type === 'PDF' ? bytes.indexOf(Buffer.from([255, 216, 255])) : 0;
      assert.ok(start >= 0);
      const raster =
        type === 'PDF' ? bytes.subarray(start, bytes.indexOf(Buffer.from([255, 217]), start) + 2) : bytes;
      const rgba = await page.evaluate(
        async (src) => {
          const img = new Image();
          img.src = src;
          await img.decode();
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 400;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 2365, 1440, 400, 400, 0, 0, 400, 400);
          return Array.from(ctx.getImageData(0, 0, 400, 400).data);
        },
        'data:image/' + (type === 'PDF' ? 'jpeg' : 'png') + ';base64,' + raster.toString('base64'),
      );
      const decoded = jsQR(new Uint8ClampedArray(rgba), 400, 400);
      assert.equal(decoded?.data, publicUrl);
      assert.equal((await guest.goto(decoded.data)).status(), 200);
      await guest.getByRole('heading', { name: 'Sertifikat terverifikasi' }).waitFor();
      assert.equal(await guest.locator('dd').first().innerText(), 'Anggota');
      console.log(type + ' QR scan OK');
    }
    await guest.screenshot({ path: '/tmp/edu-verified.png', fullPage: true });
    await page.getByRole('button', { name: 'Lihat sertifikat' }).first().click();
    const previous = await page.getByRole('link', { name: 'Verifikasi sertifikat' }).getAttribute('href');
    assert.notEqual(previous, publicUrl);
    await guest.goto(previous);
    assert.equal(await guest.locator('dd').first().innerText(), 'Dewi');
    await guest.close();
    console.log('Quiz browser OK');
  } finally {
    await browser.close();
  }
}
