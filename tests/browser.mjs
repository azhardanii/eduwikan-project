import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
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
    await capture('billing');
    await page.route('**/api/checkout', (route) => {
      assert.equal(route.request().postDataJSON().embedded, true);
      const method = route.request().postDataJSON().paymentMethod;
      return route.fulfill({
        json: {
          id: 'test',
          amount: 42000,
          label: method === 'va/bri' ? 'BRI' : 'QRIS',
          method,
          expiresAt: new Date(Date.now() + 60000).toISOString(),
          link: 'https://example.myr.id/pl/test',
          code: method === 'qris' ? 'not-a-real-payment' : method === 'va/bri' ? '12345678901234' : null,
        },
      });
    });
    await page.locator('input[name="mobile"]').fill('08123456789');
    await page.getByRole('button', { name: /Bayar Rp/ }).click();
    await page.locator('dialog svg title').waitFor({ state: 'attached' });
    assert.equal(new URL(page.url()).pathname, '/dashboard');
    await page.keyboard.press('Escape');
    await page.route('https://example.myr.id/pl/test', (route) =>
      route.fulfill({ contentType: 'text/html', body: 'Test Mayar' }),
    );
    for (const label of ['BRI VA', 'Pilihan lain di Mayar']) {
      await page.getByRole('button', { name: 'Beli', exact: true }).first().click();
      await page.getByText(label, { exact: true }).click();
      await page.locator('input[name="mobile"]').fill('08123456789');
      await page.getByRole('button', { name: /Bayar Rp/ }).click();
      if (label === 'BRI VA') await page.getByText('12345678901234').waitFor();
      else await page.frameLocator('dialog iframe').getByText('Test Mayar').waitFor();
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
    await page.evaluate(() => localStorage.clear());
    for (let [key, paths] of Object.entries({
      public: ['/', '/login', '/privacy-policy', '/terms-of-service'],
      admin: [
        '/admin',
        '/admin/products',
        '/admin/access',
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
