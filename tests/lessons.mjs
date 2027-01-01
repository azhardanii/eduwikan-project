import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { checkLesson } from '../server/lessonContract.js';
import { LESSON_EXAMPLE } from '../src/app/admin/lessonPrompt.js';
import { parseOutline } from '../server/outlines.js';
import { INTERVIEW_QUESTIONS } from '../server/questions.js';

const filler = 'Penjelasan rumus dengan contoh dari laporan penjualan harian. '.repeat(6);
const names = {
  'Rumus dasar': ['SUM', 'AVERAGE', 'COUNT'],
  'Rumus logika': ['Nested IF', 'IF', 'AND & OR'],
  'Rumus pencarian': ['VLOOKUP', 'XLOOKUP', 'INDEX'],
};

const application = {
  id: 'a1',
  company: 'PT Contoh Sejahtera Nusantara',
  position: 'Staff Administrasi Keuangan',
  source: 'LinkedIn',
  status: 'Interview',
  appliedAt: '2026-12-01',
  interviewAt: '2026-12-20T09:00',
  notes: 'Bawa portofolio',
};

/** Renders a lesson with the same template code that the admin editor uses. */
async function templateLesson() {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true, include: [] }, appType: 'custom', logLevel: 'error' });
  try {
    const { newLesson, newTopic, renderLesson } = await vite.ssrLoadModule('/src/app/admin/lessonDocument.js');
    const items = Object.entries(names).flatMap(([section, titles]) =>
      titles.map((title) => ({ ...newLesson(section), title, summary: filler, body: filler, example: '=' + title })),
    );
    return renderLesson({ ...newTopic(), logo: 'data:,', items }, 'Rumus Excel', 'Belajar rumus');
  } finally {
    await vite.close();
  }
}

/** Mimics the first Excel lesson, which draws its cards from JSON and redraws them while searching. */
function bankLesson() {
  const bank = Object.entries(names).map(([t, titles]) => ({
    t,
    r: titles.map((title, i) => [i + 1, title, filler, '', '', '', filler, '=' + title, []]),
  }));
  return `<!doctype html><html><head></head><body><input id="q"><main id="m"></main><dialog><iframe id="yf"></iframe></dialog>
  <script>const B=${JSON.stringify(bank)}; const $ = (s) => document.querySelector(s);
  function draw(q) { let n = 0; $('#m').innerHTML = B.map((b, i) => '<section><h2>Bagian ' + (i + 1) + '. ' + b.t + '</h2>' +
    b.r.map((r) => (n++, r[1].toLowerCase().includes(q) ? '<article><h3>' + n + '. ' + r[1].replace('&', '&amp;') + '</h3><p>' + r[2] + '</p></article>' : '')).join('') + '</section>').join(''); }
  $('#q').oninput = (e) => draw(e.target.value.toLowerCase()); draw('');</script></body></html>`;
}

export async function lessonOutlines({ db, request, users, storage, real, base }) {
  const source = await templateLesson();
  const outline = parseOutline('lesson', source);
  assert.deepEqual(outline.map((s) => [s.title, s.items.map((i) => i.title)]), Object.entries(names));
  assert.deepEqual(parseOutline('lesson', bankLesson()), outline);
  const keys = outline.flatMap((s) => s.items.map((i) => i.key));
  assert.equal(new Set(keys).size, 9);
  assert.ok(keys.every((key) => /^[\w-]{1,100}$/.test(key)));
  assert.deepEqual(
    parseOutline('x', '<style>h2{}</style><h2 class="a">Satu &amp; <b>dua</b></h2><h2>Tiga</h2>').map((s) => s.title),
    ['Satu & dua', 'Tiga'],
  );
  assert.deepEqual(parseOutline('x', '<p>Tanpa judul</p>'), []);
  const marks = `<!-- <p data-topik="Komentar"> --><section data-bagian='Rumus &amp; "dasar"'><h2>Lain</h2><article class=a data-topik="A > B"></article>
    <article data-topik="SUM"></article></section><script>'<p data-topik="Skrip">'</script><section data-bagian="Dua"><article data-topik="SUM"></article></section>`;
  const read = parseOutline('x', marks);
  assert.deepEqual(read.map((s) => [s.title, s.items.map((i) => i.title)]), [['Rumus & "dasar"', ['A > B', 'SUM']], ['Dua', ['SUM']]]);
  assert.notEqual(read[0].items[1].key, read[1].items[0].key);
  assert.deepEqual(checkLesson(marks).problems, []);
  // Same title, same key: a repaired lesson keeps the progress that members already have.
  assert.equal(read[0].items[1].key, parseOutline('x', '<h2>SUM</h2>')[0].items[0].key);
  for (const html of [source, bankLesson()]) assert.deepEqual(checkLesson(html).problems, []);
  const faults = {
    'JavaScript': '<div id="r"></div><script>r.innerHTML = "<p data-topik=1>"</script>',
    'data-bagian dan data-topik': '<h2>Satu</h2>',
    'lebih dari sekali': marks + marks,
    'di luar bagian': '<article data-topik="A"></article>',
    'belum punya topik': marks + '<section data-bagian="Kosong"></section>',
    'kembar': marks + '<article data-topik="sum"></article>',
    'data-buka': marks + '<button data-buka="Tiga">x</button>',
    'bukan link YouTube': marks + '<button data-video="https://youtu.be/x">x</button>',
    'tidak akan berfungsi': marks + '<a href="file.xlsx">x</a>',
    'tidak ada': marks + '<a href="#x">x</a>',
    'tidak ikut terunggah': marks + '<img src="a.png">',
    'CDN': marks + '<script src="https://cdn.example.com/a.js"></script>',
  };
  for (const [text, html] of Object.entries(faults))
    assert.ok(checkLesson(html).problems.some((p) => p.includes(text)), text);

  const headers = (role) => ({ Authorization: 'Bearer ' + role, 'X-Forwarded-For': '192.0.2.1' });
  const [good, broken] = [randomUUID(), randomUUID()];
  storage[good] = source;
  const lesson = { type: 'interactive', description: '' };
  await db.material.create({ data: { ...lesson, id: 'lesson-a', title: 'A', content: { page: { fileId: good } } } });
  await db.material.create({ data: { ...lesson, id: 'lesson-b', title: 'B', content: { page: { fileId: broken } } } });
  await db.product.create({
    data: {
      id: 'lesson-product', title: 'Kelas', short: 'Kelas', description: '', emoji: '', brand: '', tagline: '', mayarUrl: '', features: [], price: 1, position: 99,
      materials: { create: [{ materialId: 'lesson-a', position: 0 }, { materialId: 'lesson-b', position: 1 }] },
    },
  });
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test';
  await request('outlines', undefined, 401);
  assert.deepEqual(await request('outlines', 'late'), {});
  const grant = { userId: users.late, productId: 'lesson-product' };
  await db.enrollment.create({ data: grant });
  const result = await request('outlines', 'late');
  // The unreadable lesson is left out and the readable one still arrives.
  assert.deepEqual(result, { 'lesson-a': parseOutline('lesson-a', source) });
  const open = (extra) => real(base + '/api/files/' + good, { headers: { ...headers('late'), ...extra } });
  delete storage[good];
  const first = await open();
  // The outline request already loaded this lesson, so storage is not needed again.
  assert.equal(await first.text(), source);
  assert.equal(first.headers.get('content-encoding'), 'gzip');
  assert.equal(first.headers.get('cache-control'), 'private, no-cache');
  assert.equal(await (await open({ 'Accept-Encoding': 'identity' })).text(), source);
  const known = { 'If-None-Match': first.headers.get('etag'), 'Cache-Control': 'max-age=0' };
  assert.equal((await open(known)).status, 304);
  const missing = await real(base + '/api/files/' + broken, { headers: headers('late') });
  assert.equal(missing.status, 404);
  assert.ok(!missing.headers.get('etag')?.includes(broken));
  await db.enrollment.updateMany({ where: grant, data: { revokedAt: new Date() } });
  assert.deepEqual(await request('outlines', 'late'), {});
  assert.equal((await open(known)).status, 403);
  await db.enrollment.deleteMany({ where: grant });
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  await db.product.delete({ where: { id: 'lesson-product' } });
  await db.material.deleteMany({ where: { id: { in: ['lesson-a', 'lesson-b'] } } });
  console.log('Lesson outlines OK');
}

export async function lessonScreens(page, base, users, capture) {
  await page.evaluate(
    (id) =>
      localStorage.setItem(
        'sb-auth-auth-token',
        JSON.stringify({ access_token: 'member', expires_at: Date.now() / 1000 + 3600, refresh_token: 'fixture', user: { id } }),
      ),
    users.member,
  );
  const headers = { Authorization: 'Bearer member' };
  const state = await (await page.request.get(base + '/api/member', { headers })).json();
  const files = { template: await templateLesson(), bank: bankLesson() };
  const product = { ...state.products[0], id: 'kelas', short: 'Kelas Excel', title: 'Kelas Excel', accessIds: ['template', 'bank'] };
  let saved = { progress: { watchedVideos: [], usedFiles: [], learnedQuestions: [], checked: [] }, applications: [] };
  const member = async (route) => {
    if (route.request().method() === 'PATCH') {
      saved = route.request().postDataJSON().state;
      return route.fulfill({ json: { ok: true } });
    }
    const access = Object.keys(files).map((id) => ({ id, type: 'interactive', title: 'Rumus ' + id, description: '', page: { fileId: id } }));
    return route.fulfill({ json: { ...state, state: saved, orders: [], products: [product], owned: ['kelas'], access } });
  };
  const outline = (route) =>
    route.fulfill({ json: Object.fromEntries(Object.entries(files).map(([id, html]) => [id, parseOutline(id, html)])) });
  const file = (route) =>
    route.fulfill({ contentType: 'application/octet-stream', body: files[route.request().url().split('/').at(-1)] });
  await page.route('**/api/member', member);
  await page.route('**/api/outlines', outline);
  await page.route('**/api/files/*', file);
  const near = async (frame, name) => {
    const heading = frame.getByRole('heading', { name, exact: true });
    let top;
    for (let n = 0; n < 40; n++) {
      top = await heading.evaluate((el) => el.getBoundingClientRect().top);
      if (Math.abs(top) < 120) return;
      await page.waitForTimeout(100);
    }
    await capture('lesson-missed');
    assert.fail(name + ' stopped at ' + top);
  };
  await page.setViewportSize({ width: 1366, height: 900 });
  await loaderScreens(page, base, capture);
  for (const id of ['template', 'bank']) {
    await page.goto(base + '/dashboard/p/kelas');
    const menu = page.getByRole('navigation', { name: 'Menu member' });
    await menu.getByRole('button', { name: 'Bagian Rumus ' + id }).click();
    await menu.getByRole('link', { name: /^Rumus logika/ }).click();
    const frame = page.frameLocator('iframe[title="Rumus ' + id + '"]');
    await near(frame, 'Bagian 2. Rumus logika');
    assert.equal(await frame.locator('.edu-done').count(), 9);
    // The sidebar must return to a section after the reader scrolled away from it.
    await frame.locator('h2').first().evaluate((el) => el.scrollIntoView());
    await menu.getByRole('link', { name: /^Rumus logika/ }).click();
    await near(frame, 'Bagian 2. Rumus logika');

    const box = (title) => frame.getByRole('checkbox', { name: 'Sudah dipelajari: ' + title, exact: true });
    await box('IF').check();
    const keyOf = (title) => parseOutline(id, files[id]).flatMap((s) => s.items).find((i) => i.title === title).key;
    await menu.getByRole('link', { name: /^Rumus logika.*1\/3/ }).waitFor();
    assert.equal(await box('Nested IF').isChecked(), false);
    assert.ok(saved.progress.lessons.includes(keyOf('IF')));
    await box('Nested IF').check();
    await box('AND & OR').check();
    await menu.getByRole('link', { name: /^Rumus logika.*Selesai/ }).waitFor();
    await capture('lesson-' + id + '-1366');
    await frame.locator('#q').fill('vlookup');
    await frame.locator('#q').fill('');
    assert.equal(await box('AND & OR').isChecked(), true);
    await box('AND & OR').uncheck();
    await menu.getByRole('link', { name: /^Rumus logika.*2\/3/ }).waitFor();
    assert.ok(!saved.progress.lessons.includes(keyOf('AND & OR')));
    await page.reload();
    await box('IF').waitFor();
    await page.waitForFunction(() => document.querySelector('nav [aria-current="location"]'));
    assert.equal(await box('IF').isChecked(), true);
    assert.equal(await box('AND & OR').isChecked(), false);
  }
  await page.goto(base + '/dashboard/p/kelas');
  await page.getByText('4 dari 18 topik dipelajari').waitFor();
  await capture('lesson-product');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Buka menu' }).click();
  const drawer = page.getByRole('dialog', { name: 'Navigasi' });
  await drawer.getByRole('button', { name: 'Bagian Rumus template' }).click();
  await page.waitForTimeout(150);
  await capture('lesson-menu-390');
  const target = drawer.getByRole('link', { name: /^Rumus pencarian/ }).first();
  assert.ok((await target.boundingBox()).height >= 44);
  await target.click();
  await drawer.waitFor({ state: 'detached' });
  const mobile = page.frameLocator('iframe[title="Rumus template"]');
  await near(mobile, 'Bagian 3. Rumus pencarian');
  assert.ok((await mobile.locator('.edu-done').first().boundingBox()).height >= 44);
  assert.ok((await mobile.locator('html').evaluate((el) => el.scrollWidth - innerWidth)) <= 0);
  await capture('lesson-390');
  const career = (route) =>
    route.fulfill({
      json: {
        ...state,
        questions: INTERVIEW_QUESTIONS,
        owned: state.products.map((p) => p.id),
        state: { ...saved, applications: [application] },
      },
    });
  await page.route('**/api/member', career);
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ['career', 'interview', 'interview/questions', 'tracker', 'checklist', 'account', 'p/career']) {
    await page.goto(base + '/dashboard/' + path);
    await page.locator('main h1').waitFor();
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(extra <= 0, path + ' overflows a 320px phone by ' + extra);
  }
  await page.goto(base + '/dashboard/tracker');
  await page.getByRole('listitem').filter({ hasText: application.company }).getByRole('button', { name: /^Edit/ }).waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.unroute('**/api/member', career);
  await page.unroute('**/api/member', member);
  await page.unroute('**/api/outlines', outline);
  await page.unroute('**/api/files/*', file);
  console.log('Lesson sections and checkboxes OK');
  // Plays real videos, so it needs the internet.
  if (process.env.YOUTUBE_TEST) await memberVideos(page, base, state);
}

/** Every way a member can open a video must really play, not only show a player. */
async function memberVideos(suite, base, state) {
  // The suite's own page blocks other sites. QUIC is off because some networks drop it halfway through a video.
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-quic'] });
  const page = await browser.newPage();
  page.setDefaultTimeout(8000);
  await page.goto(base + '/privacy-policy');
  const auth = await suite.evaluate(() => localStorage.getItem('sb-auth-auth-token'));
  await page.evaluate((value) => localStorage.setItem('sb-auth-auth-token', value), auth);
  const id = 'FarDiJcJ2dU';
  const wide = 'jNQXAC9IVRw';
  const files = {
    ai: LESSON_EXAMPLE.replace('LINK_YOUTUBE', 'https://youtu.be/' + wide).replace(
      '<h3>',
      '<iframe title="Sematan" src="https://www.youtube.com/embed/' + wide + '"></iframe><a href="https://youtube.com/shorts/' + id + '">Link Shorts</a><h3>',
    ),
    excel: '<html><body><article><h3>1. SUM</h3><button class="yt" data-v="1" data-y="' + id + '">Tonton video pembahasan</button></article></body></html>',
  };
  const url = 'https://www.youtube.com/watch?v=' + wide;
  const access = [
    ...Object.keys(files).map((key) => ({ id: key, type: 'interactive', title: 'Materi ' + key, description: '', page: { fileId: key } })),
    { id: 'kursus', type: 'video', title: 'Kursus', description: '', videos: [{ id: 'v1', title: 'Intro', url }] },
    { id: 'sheet', type: 'template', title: 'Sheet', description: '', sheetUrl: '', tutorial: { kind: 'video', url } },
  ];
  const product = { ...state.products[0], id: 'video', short: 'Video', title: 'Video', accessIds: access.map((a) => a.id) };
  const fresh = { progress: { watchedVideos: [], usedFiles: [], learnedQuestions: [], checked: [] }, applications: [] };
  const member = (route) =>
    route.request().method() === 'PATCH'
      ? route.fulfill({ json: { ok: true } })
      : route.fulfill({ json: { ...state, state: fresh, orders: [], products: [product], owned: ['video'], access } });
  const outline = (route) => route.fulfill({ json: Object.fromEntries(Object.entries(files).map(([key, html]) => [key, parseOutline(key, html)])) });
  const file = (route) => route.fulfill({ contentType: 'application/octet-stream', body: files[route.request().url().split('/').at(-1)] });
  const routes = [['**/api/member', member], ['**/api/outlines', outline], ['**/api/files/*', file]];
  for (const [pattern, handler] of routes) await page.route(pattern, handler);
  const played = async (name, root) => {
    const video = root.frameLocator('iframe[src*="youtube.com/embed"]').locator('video').first();
    await video.waitFor({ state: 'attached', timeout: 45000 });
    if (!name.startsWith('Materi')) await root.frameLocator('iframe').locator('.ytp-large-play-button, .ytmCuedOverlayPlayButton').first().click({ timeout: 45000 });
    let time = 0;
    for (let n = 0; n < 160 && !(time > 0.5); n++) {
      await page.waitForTimeout(250);
      time = await video.evaluate((el) => el.currentTime);
    }
    const size = page.viewportSize().width;
    if (process.env.PREVIEW_DIR)
      await page.screenshot({ path: process.env.PREVIEW_DIR + '/video-' + name.toLowerCase().replace(/\W+/g, '-') + '-' + size + '.png' });
    assert.ok(time > 0.5, name + ' does not play at ' + size);
    console.log('Plays', name, size, time.toFixed(1) + 's');
  };
  for (const [width, height] of [[1366, 900], [390, 844]]) {
    await page.setViewportSize({ width, height });
    for (const [key, role, names] of [['ai', 'button', ['Tonton video', 'Putar video: Sematan']], ['ai', 'link', ['Link Shorts']], ['excel', 'button', ['Tonton video pembahasan']]]) {
      await page.goto(base + '/dashboard/akses/' + key, { waitUntil: 'domcontentloaded' });
      for (const name of names) {
        await page.frameLocator('iframe[title="Materi ' + key + '"]').getByRole(role, { name, exact: true }).click();
        const player = page.getByRole('dialog', { name: 'Video pembahasan' });
        await played('Materi ' + key + ' ' + name, player);
        await player.getByRole('button', { name: 'Tutup' }).click();
        await player.waitFor({ state: 'hidden' });
        assert.equal(await player.locator('iframe').count(), 0);
      }
    }
    for (const key of ['kursus', 'sheet']) {
      await page.goto(base + '/dashboard/akses/' + key, { waitUntil: 'domcontentloaded' });
      await played(key, page.getByRole('main'));
    }
  }
  await browser.close();
  console.log('Member videos OK');
}

/** The loader must stay for as long as the work takes, name the step, and then leave. */
async function loaderScreens(page, base, capture) {
  const hold = async (pattern) => {
    let release;
    const gate = new Promise((resolve) => (release = resolve));
    const handler = async (route) => {
      await gate;
      await route.fallback();
    };
    await page.route(pattern, handler);
    return async () => {
      release();
      await page.unroute(pattern, handler);
    };
  };
  const boot = page.locator('#boot');
  const script = await hold('**/assets/index-*.js');
  await page.goto(base + '/dashboard/akses/template', { waitUntil: 'commit' });
  await boot.getByText('Memuat aplikasi…').waitFor();
  assert.equal(await page.getByText('Kamu bisa melihat informasi produk').count(), 0);
  const member = await hold('**/api/member');
  await script();
  await boot.getByText('Memuat materi dan progres…').waitFor();
  await page.waitForTimeout(1500);
  assert.ok(await boot.isVisible());
  await capture('loader-page-1366');
  await page.setViewportSize({ width: 390, height: 844 });
  await capture('loader-page-390');
  await page.setViewportSize({ width: 1366, height: 900 });
  const file = await hold('**/api/files/*');
  await member();
  await boot.waitFor({ state: 'hidden' });
  const panel = page.getByRole('main').getByRole('status');
  await panel.getByText('Mengunduh materi…').waitFor();
  await page.waitForTimeout(600);
  await capture('loader-lesson-1366');
  await file();
  await panel.waitFor({ state: 'detached' });
  const menu = page.getByRole('navigation', { name: 'Menu member' });
  const frame = page.locator('iframe[title="Rumus template"]');
  assert.equal((await frame.boundingBox()).width, 1106);
  await capture('sidebar-open');
  await page.getByRole('button', { name: 'Tutup sidebar' }).press('Enter');
  await menu.waitFor({ state: 'hidden' });
  assert.equal((await frame.boundingBox()).width, 1366);
  await page.waitForFunction(() => document.activeElement.id === 'sidebar-open');
  await capture('sidebar-closed');
  await page.reload();
  await page.getByRole('button', { name: 'Buka sidebar' }).waitFor();
  assert.equal(await menu.isVisible(), false);
  // A closed desktop sidebar must not affect the phone menu.
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.getByRole('button', { name: 'Buka sidebar' }).isVisible(), false);
  await page.getByRole('button', { name: 'Buka menu' }).click();
  await page.getByRole('dialog', { name: 'Navigasi' }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'Tutup sidebar' }).count(), 0);
  await page.getByRole('button', { name: 'Tutup menu' }).click();
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.getByRole('button', { name: 'Buka sidebar' }).click();
  await menu.waitFor();
  await page.goto(base + '/');
  assert.equal(await boot.isVisible(), false);
  assert.match(await (await page.request.get(base + '/')).text(), /<noscript>[^]*Kebijakan Privasi/);
  console.log('Loader OK');
}
