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
    await page.getByRole('button', { name: 'Lanjut ke Mayar' }).waitFor({ timeout: 3000 });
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
