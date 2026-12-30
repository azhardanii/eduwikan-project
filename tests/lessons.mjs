import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createServer } from 'vite';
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
