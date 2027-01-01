import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
// BROWSER_PART=main, quiz or site runs one part, so the parts can run side by side.
const browserPart = (name) =>
  process.env.BROWSER_TEST === '1' && [undefined, '', name].includes(process.env.BROWSER_PART);
const connection = new URL(process.env.TEST_DATABASE_URL);
assert.equal(connection.hostname, '127.0.0.1');
assert.equal(connection.searchParams.get('schema'), 'eduwikan');
assert.equal(connection.pathname, '/eduwikan_test');
Object.assign(process.env, {
  DATABASE_URL: connection.href,
  DIRECT_URL: connection.href,
  ADMIN_EMAILS: 'admin@example.com',
  VITE_SUPABASE_URL: 'https://auth.example.com',
  VITE_SUPABASE_ANON_KEY: 'sb_publishable_test',
  PAYMENTS_ENABLED: 'true',
  CHECKOUT_RETAIL_CHANNELS: 'alfamart,indomaret',
  MAYAR_SANDBOX: 'false',
  APP_ORIGIN: 'https://app.eduwikan.id',
  NODE_ENV: 'production',
  MAYAR_API_KEY: 'test-key',
  MAYAR_USER_ID: randomUUID(),
  MAYAR_WEBHOOK_TOKEN: randomUUID(),
});
for (let n = 0; n < 2; n++) execFileSync('npm', ['run', 'db:setup'], { stdio: 'inherit' });
execFileSync(
  'node_modules/.bin/prisma',
  [
    'migrate',
    'diff',
    '--from-schema-datasource',
    'prisma/schema.prisma',
    '--to-schema-datamodel',
    'prisma/schema.prisma',
    '--exit-code',
  ],
  { stdio: 'inherit' },
);
const { db } = await import('../server/common.js');
const { app } = await import('../server/app.js');
const { directCode } = await import('../server/payments.js');
const qr = '000201' + '0'.repeat(50) + '6304ABCD';
const qrData = {
  paymentDetail: { qr_code: { channel_properties: { qr_string: qr }, amount: 42000, currency: 'IDR' } },
};
assert.equal(directCode('qris', qrData, 42000), qr);
assert.equal(directCode('qris', qrData, 500), null);
assert.equal(directCode('va/bri', qrData, 42000), null);
const retailData = {
  paymentDetail: {
    over_the_counter: { channel_code: 'ALFA_GROUP', channel_properties: { payment_code: 'ALFA01234' } },
  },
};
assert.equal(directCode('retail/alfamart', retailData, 42000), 'ALFA01234');
assert.equal(directCode('retail/indomaret', retailData, 42000), null);
assert.equal(
  directCode(
    'retail/alfamart',
    { paymentDetail: { code: 'API_VALIDATION_ERROR', errorMessage: 'missing field' } },
    42000,
  ),
  null,
);
assert.equal(
  directCode(
    'ewallet/dana',
    { paymentDetail: { ewallet: {}, actions: [{ url: 'https://dana.id.example.com/' }] } },
    42000,
  ),
  null,
);
const real = global.fetch;
const users = { admin: randomUUID(), member: randomUUID(), late: randomUUID(), invalid: randomUUID() };
const transactions = {};
let transactionLists = 0;
let paid = false,
  amount = 42000;
const paymentId = randomUUID();
const incompleteId = randomUUID();
let closed = false;
let createCalls = 0;
let detailStatus = 200;
const mayarUrl = 'https://store.myr.id/pl/sample';
const sample = {
  __typename: 'PaymentLink', link: 'sample', name: 'Modul', status: 'active',
  userId: process.env.MAYAR_USER_ID, paymentType: 'paid', amount: 22000, description: '$26',
};
const storage = {};
global.fetch = async (url, opts) => {
  const file = String(url).split('https://auth.example.com/storage/v1/')[1];
  if (file) {
    if (file === 'bucket/eduwikan-private') return Response.json({ id: 'eduwikan-private', public: false });
    const page = storage[file.match(/([\w-]+)\.html$/)?.[1]];
    return page ? new Response(page) : Response.json({ message: 'not found' }, { status: 404 });
  }
  if (url === mayarUrl) {
    const row = JSON.stringify({ paymentLinkSSR: { getPaymentLinkByUsername: sample } });
    const stream = '26:T9,<p>Hi</p>20:' + row + '\n';
    return new Response('self.__next_f.push([1,' + JSON.stringify(stream) + '])');
  }
  if (url === 'https://auth.example.com/auth/v1/user') {
    const key = opts.headers.authorization.split(' ')[1];
    if (!users[key]) return new Response('', { status: 401 });
    const email = key + '@example.com';
    return Response.json({
      id: users[key],
      email,
      email_confirmed_at: 'today',
      identities: [{ provider: 'google', identity_data: { email, email_verified: key !== 'invalid' } }],
    });
  }
  const provider = 'https://api.mayar.id';
  assert.equal(opts.headers.Authorization, 'Bearer test-key');
  if (url === provider + '/hl/v2/payment-channels')
    return Response.json({
      statusCode: 200,
      data: {
        id: randomUUID(),
        userId: process.env.MAYAR_USER_ID,
        config: [
          { type: 'retail', code: 'ALFAMART', status: true },
          { type: 'retail', code: 'INDOMARET', status: true },
          { type: 'qris', code: 'QRIS', status: true },
          { type: 'va', code: 'BCA', status: true },
          ...['BRI', 'BSI', 'PERMATA', 'CIMB', 'BNI', 'BJB'].map((code) => ({
            type: 'va',
            code,
            status: true,
          })),
          { type: 'va', code: 'MANDIRI', status: false },
          ...['SHOPEEPAY', 'GOPAY', 'LINKAJA', 'DANA'].map((code) => ({
            type: 'ewallet',
            code,
            status: true,
          })),
        ],
      },
    });
  if (url === provider + '/hl/v2/transactions?limit=50') {
    transactionLists++;
    const rows = Object.values(transactions).map((t) => ({ ...t, id: randomUUID(), paymentLinkTransactionId: t.id }));
    return Response.json({ statusCode: 200, data: rows });
  }
  if (url.startsWith(provider + '/hl/v2/transactions/'))
    return Response.json({ statusCode: 200, data: transactions[url.split('/').at(-1)] });
  if (url === provider + '/hl/v2/payments/create') {
    assert.equal(opts.method, 'POST');
    const input = JSON.parse(opts.body);
    assert.equal(input.amount, 42000);
    assert.equal(input.paymentMethod, 'va/bri');
    createCalls++;
    assert.equal(input.redirectUrl, undefined);
    assert.equal(input.mobile, '08123456789');
    return Response.json({
      statusCode: 200,
      messages: 'success',
      data: {
        link: 'https://shop.myr.id/pl/test',
        id: paymentId,
        transactionId: null,
        amount: 42000,
        paymentDetail: {
          virtual_account: {
            channel_code: 'BRI',
            amount: 42000,
            currency: 'IDR',
            channel_properties: { virtual_account_number: '001234567890123456' },
          },
        },
      },
    });
  }
  if (url === provider + '/hl/v2/payments/' + incompleteId + '/close') {
    assert.equal(opts.method, 'POST');
    closed = true;
    return Response.json({ statusCode: 200 });
  }
  if (url === provider + '/hl/v2/payments/' + incompleteId) {
    return Response.json({
      statusCode: 200,
      data: {
        id: incompleteId,
        type: 'payment_request',
        amount,
        userId: process.env.MAYAR_USER_ID,
        status: closed ? 'closed' : 'unpaid',
      },
    });
  }
  if (url === provider + '/hl/v2/payments/' + paymentId) {
    assert.equal(opts.method, 'GET');
    return Response.json({
      statusCode: detailStatus,
      messages: detailStatus === 200 ? 'success' : 'failed',
      data: {
        id: paymentId,
        type: 'payment_request',
        amount,
        userId: process.env.MAYAR_USER_ID,
        status: paid ? 'paid' : 'unpaid',
      },
    });
  }
  throw Error('Unexpected external call');
};
const server = createServer(app).listen(0, '127.0.0.1');
await once(server, 'listening');
const base = 'http://127.0.0.1:' + server.address().port;
let calls = 0;
async function request(path, role, status = 200, method = 'GET', body) {
  const response = await real(base + '/api/' + path, {
    method,
    headers: {
      ...(role && { Authorization: 'Bearer ' + role }),
      'Content-Type': 'application/json',
      // Keeps these calls out of the browser suite's per-IP rate limit.
      'X-Forwarded-For': '192.0.2.' + (1 + (calls++ % 3)),
    },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  assert.equal(response.status, status, path + ' ' + response.status + ' ' + data.error);
  return data;
}
async function affiliateFlow(member) {
  const reviewPath = 'admin/affiliates/' + member.id;
  const form = { name: 'Dewi', email: 'dewi.mayar@example.com', whatsapp: '08123456789', code: 'abcde' };
  await request('affiliate', 'member', 400, 'POST', { ...form, email: 'bukan-email' });
  await request('affiliate', 'member', 409, 'POST', { ...form, code: 'PROMO' });
  await request('affiliate', 'member', 200, 'POST', form);
  await request('affiliate', 'member', 409, 'POST', form);
  await request('affiliate', 'late', 409, 'POST', form);

  Object.assign(sample, { status: 'active', name: 'Modul', amount: 22000 });
  const partner = { mayarUrl, accessIds: ['career-tools'] };
  await request('admin/products/sample', 'admin', 200, 'PUT', partner);
  const linked = await db.product.findMany({ where: { mayarUrl: { not: '' }, sellOnline: true } });
  const other = linked.find((p) => p.id !== 'sample');
  const approve = { status: 'APPROVED' };
  const setLink = (role, status, link) => request('affiliate/link', role, status, 'PUT', { link });
  await request(reviewPath, 'member', 403, 'PUT', approve);
  await request(reviewPath, 'admin', 409, 'PUT', approve);
  await setLink('admin', 409, mayarUrl + '?ma=dewi1');
  await setLink('member', 400, 'halo');
  await setLink('member', 400, mayarUrl);
  await setLink('member', 400, mayarUrl + '?aff=1');
  await setLink('member', 400, 'https://store.myr.id/pl/lain?ma=dewi1');
  await setLink('member', 400, mayarUrl + '?ma=satu ' + other.mayarUrl + '?ma=dua');
  assert.equal((await request('member', 'member')).affiliate.mayarCode, null);
  // Mayar writes some links with a slash before the query, and people paste without https.
  await setLink('member', 200, other.mayarUrl.replace('https://', '') + '/?ma=dewi1&utm_source=x');
  const methods = 'payment-methods?product=sample&ref=';
  const isPartner = async (code, role) => (await request(methods + code, role))[0].id === 'partner';
  assert.equal(await isPartner('ABCDE', 'admin'), false, 'pending affiliates must not receive buyers');
  await request(reviewPath, 'admin', 200, 'PUT', approve);
  const own = (await request('member', 'member')).affiliate;
  assert.equal(own.code, 'ABCDE', 'the applied code is used');
  assert.equal(own.mayarCode, 'dewi1');
  assert.deepEqual(own.products.sort(), linked.map((p) => p.id).sort());

  assert.equal(await isPartner('ABCDE', 'admin'), true);
  assert.equal(await isPartner('ABCDE', 'member'), false, 'self referral');
  assert.equal(await isPartner('TIDAKADA', 'admin'), false);
  const late = { ...form, code: 'LATE1', email: 'admin@example.com' };
  await request('affiliate', 'late', 409, 'POST', { ...late, link: mayarUrl + '?ma=dewi1' });
  await request('affiliate', 'late', 200, 'POST', { ...late, link: mayarUrl + '?ma=late1' });
  await request('admin/affiliates/' + users.late, 'admin', 200, 'PUT', approve);
  assert.equal(await isPartner('LATE1', 'admin'), false, 'Mayar email equals the buyer email');

  const buy = { productId: 'sample', expectedPrice: 22000, referral: 'ABCDE', paymentMethod: 'partner' };
  await request('checkout', 'late', 400, 'POST', { ...buy, referral: 'LATE1', mobile: '08123456789' });
  const created = await request('checkout', 'admin', 200, 'POST', buy);
  assert.equal(created.action, mayarUrl + '?ma=dewi1');
  assert.equal(created.amount, 22000);
  assert.equal(created.awaitingCode, false);
  assert.equal(createCalls, 0);
  assert.deepEqual(await request('checkout', 'admin', 200, 'POST', buy), created);

  const pay = (email, patch) => {
    const key = randomUUID();
    transactions[key] = {
      id: key, status: 'paid', amount: 22000, createdAt: Date.now(),
      paymentLink: { link: 'sample' }, user: { id: process.env.MAYAR_USER_ID },
      customer: { email, name: 'Pembeli' }, ...patch,
    };
    return key;
  };
  const notify = (key, status = 200) =>
    request('mayar/webhook?token=' + process.env.MAYAR_WEBHOOK_TOKEN, null, status, 'POST', {
      event: 'payment.received',
      data: { id: key, transactionId: key, merchantId: process.env.MAYAR_USER_ID },
    });
  await notify(pay('admin@example.com', { status: 'created' }));
  await notify(pay('admin@example.com', { user: { id: randomUUID() } }), 409);
  await notify(pay('admin@example.com', { paymentLink: { link: 'produk-lain' } }));
  assert.equal(await db.enrollment.count(), 0);
  assert.equal(await db.purchase.count(), 0);
  for (const key of Object.keys(transactions)) delete transactions[key];

  const bought = pay('Admin@Example.com');
  await Promise.all([notify(bought), notify(bought), notify(bought)]);
  const order = await db.order.findFirstOrThrow({ include: { items: true } });
  assert.equal(await db.order.count(), 1);
  assert.equal(order.id, created.id);
  assert.equal(order.status, 'PAID');
  assert.equal(order.affiliateId, member.id);
  assert.equal(order.transactionId, bought);
  assert.equal((await request('member', 'member')).referrals, 1);
  assert.ok((await request('member', 'admin')).owned.includes('sample'));
  await db.enrollment.updateMany({ data: { revokedAt: new Date() } });
  await notify(bought);
  assert.equal((await request('member', 'admin')).owned.length, 0, 'a replay must not restore revoked access');

  // The buyer paid but the webhook was lost: the status check finds the transaction by email.
  const second = await request('checkout', 'admin', 200, 'POST', buy);
  const lost = pay('admin@example.com');
  const now = Date.now;
  Date.now = () => now() + 21000; // The transaction list is cached for 20 seconds.
  await request('orders/' + second.id + '/check', 'admin', 200, 'POST');
  Date.now = now;
  assert.equal((await db.order.findUniqueOrThrow({ where: { id: second.id } })).transactionId, lost);
  assert.equal(transactionLists, 2);

  // A buyer without an account gets access at first login, or when an admin picks the account.
  await notify(pay('baru@example.com'));
  await notify(pay('late@example.com'));
  assert.ok((await request('member', 'late')).owned.includes('sample'));
  const [waiting, ...rest] = (await request('admin', 'admin')).purchases;
  assert.equal(waiting.email, 'baru@example.com');
  assert.equal(rest.length, 0);
  const claim = 'admin/purchases/' + waiting.id;
  await request(claim, 'late', 403, 'PUT', { userId: users.late });
  await request(claim, 'admin', 200, 'PUT', { userId: member.id });
  await request(claim, 'admin', 409, 'PUT', { userId: users.late });
  assert.ok((await request('member', 'member')).owned.includes('sample'));

  // A local price never hides what the Mayar page will charge.
  await db.enrollment.deleteMany();
  await request('admin/products/sample', 'admin', 200, 'PUT', {
    ...partner, customFields: ['price'], price: 15000, title: 'Modul', description: 'Hi',
  });
  assert.equal((await request(methods + 'ABCDE', 'admin'))[0].amount, 22000);
  const third = await request('checkout', 'admin', 200, 'POST', { ...buy, expectedPrice: 15000 });
  assert.equal(third.amount, 22000);
  await request('orders/' + third.id + '/close-incomplete', 'admin', 200, 'POST');
  assert.equal((await db.order.findUniqueOrThrow({ where: { id: third.id } })).status, 'EXPIRED');

  await request(reviewPath, 'admin', 200, 'PUT', { status: 'REJECTED' });
  assert.equal(await isPartner('ABCDE', 'admin'), false);
  await request('affiliate', 'member', 200, 'POST', form);
  await request(reviewPath, 'admin', 200, 'PUT', approve);

  await db.enrollment.deleteMany();
  await db.purchase.deleteMany();
  await db.orderItem.deleteMany();
  await db.order.deleteMany();
  await request('admin/products/sample', 'admin', 200, 'DELETE');
  console.log('Affiliate OK');
}
try {
  // Public verification must work without a session, redirects, or client-side React.
  const publicHtml = async (path) => {
    const response = await real(base + path, { redirect: 'manual' });
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get('content-type'), /text\/html/);
    return response.text();
  };
  const home = await publicHtml('/');
  assert.match(home, /<h1>Eduwikan.id<\/h1>/);
  for (const page of ['privacy-policy', 'terms-of-service']) {
    assert.ok(home.includes('href="https://eduwikan.id/' + page + '"'));
    const html = await publicHtml('/' + page);
    assert.match(html, /halo@eduwikan.id/);
    if (page === 'privacy-policy') {
      for (const section of [
        'Data dari Google',
        'Bagaimana data dilindungi?',
        'Penyimpanan dan hakmu',
        'penghapusan',
      ])
        assert.ok(html.includes(section), section);
    }
  }
  assert.equal((await request('products')).length, 3);
  await request('member', null, 401);
  await request('member', 'invalid', 403);
  await request('admin', 'member', 403);
  await request('member', 'member', 400, 'PATCH', { role: 'ADMIN' });
  const admin = await request('admin', 'admin');
  assert.deepEqual(admin.paymentIssues, []);
  const preview = 'admin/mayar-preview';
  await request(preview, 'member', 403, 'POST', { mayarUrl });
  await request(preview, 'admin', 400, 'POST', { mayarUrl: 'https://localhost/pl/sample' });
  assert.equal((await request(preview, 'admin', 200, 'POST', { mayarUrl })).description, 'Hi');
  await request('admin/products/sample', 'admin', 200, 'PUT', { mayarUrl, accessIds: ['career-tools'] });
  await request('admin/products/copy', 'admin', 409, 'PUT', { mayarUrl: mayarUrl + '?ref=x' });
  sample.amount = 27000;
  await request('checkout', 'admin', 409, 'POST', { productId: 'sample', expectedPrice: 22000 });
  const { refreshProduct } = await import('../server/mayarCatalog.js');
  const saved = await db.product.findUniqueOrThrow({ where: { id: 'sample' } });
  assert.equal(saved.price, 27000);
  const custom = {
    mayarUrl, accessIds: ['career-tools'], customFields: ['title', 'price', 'description'],
    title: 'Nama lokal', price: 19000, description: 'Kelas lokal\nLatihan',
  };
  await request('admin/products/sample', 'admin', 200, 'PUT', custom);
  sample.name = 'Nama baru';
  sample.amount = 33000;
  await assert.rejects(refreshProduct(saved), { code: 'P2025' });
  const getSample = async () => (await request('admin', 'admin')).products.find(p => p.id === 'sample');
  const afterSync = await refreshProduct(await getSample());
  assert.equal(afterSync.title, custom.title);
  assert.equal(afterSync.price, custom.price);
  assert.equal(afterSync.description, custom.description);
  assert.deepEqual(afterSync.features, ['Latihan']);
  await request('admin/products/sample', 'admin', 200, 'PUT', { ...await getSample(), emoji: '📚' });
  assert.equal((await getSample()).price, custom.price);
  await request('admin/products/sample', 'admin', 200, 'PUT', { ...custom, customFields: ['price'] });
  const mixed = await refreshProduct(await getSample());
  assert.equal(mixed.title, sample.name);
  assert.equal(mixed.description, 'Hi');
  assert.equal(mixed.price, custom.price);
  await request('admin/products/sample', 'admin', 200, 'PUT', { ...custom, customFields: [] });
  assert.equal((await getSample()).price, sample.amount);
  sample.status = 'inactive';
  await refreshProduct(saved);
  assert.equal((await request('products', null)).some(p => p.id === 'sample'), false);
  await request('admin/products/sample', 'admin', 200, 'DELETE');
  process.env.MAYAR_SANDBOX = 'true';
  assert.equal((await request('member', 'member')).canPay, false);
  assert.deepEqual((await request('admin', 'admin')).paymentIssues, ['Aktifkan mode pembayaran produksi.']);
  await request('checkout', 'member', 503, 'POST', { productId: 'career' });
  process.env.MAYAR_SANDBOX = 'false';
  assert.equal(admin.access.length, 17);
  assert.equal(admin.users.length, 2);
  const lessonId = randomUUID();
  await request('admin/access/lesson', 'admin', 200, 'PUT', {
    type: 'interactive',
    title: 'Rumus Excel',
    page: { fileId: lessonId, size: 500, name: 'index.html' },
  });
  await request('files/' + lessonId, 'member', 403);
  await request('files/' + lessonId, 'admin', 503);
  await request('admin/access/lesson', 'admin', 200, 'DELETE');
  const fileId = randomUUID();
  await request('admin/access/pdf1', 'admin', 200, 'PUT', {
    type: 'pdf',
    title: 'PDF',
    pdf: { fileId, size: 1, name: 'file.pdf' },
  });
  await request('files/' + fileId, 'member', 403);
  assert.ok(!(await request('member', 'member')).access.some((a) => a.id === 'pdf1'));
  const state = {
    progress: { watchedVideos: ['v1'], usedFiles: [], learnedQuestions: [], checked: [] },
    applications: [],
  };
  await request('member', 'member', 200, 'PATCH', { state, name: 'Anggota' });
  assert.deepEqual((await request('member', 'member')).state, state);
  assert.deepEqual((await request('member', 'admin')).state, {});
  await request('checkout', 'member', 409, 'POST', { productId: 'career' });
  const product = {
    ...admin.products[0],
    mayarUrl: '',
    short: 'Dokumen',
    title: 'Berkas belajar',
    price: 42000,
    accessIds: ['pdf1', 'career-tools', 'quiz-excel'],
  };
  delete product.slug;
  await request('admin/products/live', 'member', 403, 'PUT', product);
  await request('admin/products/live', 'admin', 200, 'PUT', product);
  const catalog = await request('member', 'member');
  assert.deepEqual(catalog.products.find((p) => p.id === 'live').accessIds, product.accessIds);
  assert.equal(catalog.access.find((a) => a.id === 'pdf1').pdf.fileId, undefined);
  const startPath = 'quizzes/quiz-excel/start';
  await request(startPath, 'member', 403, 'POST', { name: 'Dewi' });
  const methods = (await request('payment-methods', 'member')).map((m) => m.id);
  assert.equal(methods[0], 'qris');
  assert.ok(methods.includes('va/bri') && methods.includes('ewallet/dana'));
  assert.ok(!methods.includes('va/mandiri') && !methods.includes('va/bca'));
  const member = admin.users.find((u) => u.role === 'member');
  assert.equal((await request('member', 'member')).questions.length, 0);
  await affiliateFlow(member);
  await (await import('./lessons.mjs')).lessonOutlines({ db, request, users, storage, real, base });
  for (const page of ['/', '/privacy-policy']) {
    const html = await (await real(base + page)).text();
    for (const [, icon] of html.matchAll(/<link rel="(?:icon|apple-touch-icon)"[^>]*href="([^"]+)"/g))
      assert.match((await real(base + icon)).headers.get('content-type'), /^image\//, icon);
    assert.match(html, /rel="icon"/);
  }
  await (await import('./site.mjs')).siteFlow({ app, db, request, users, storage, real, base, browse: browserPart('site') });
  const body = { productId: 'live', amount: 1, mobile: '08123456789', paymentMethod: 'va/bri' };
  await request('member', 'member', 400, 'PATCH', { mobile: 'invalid' });
  await request('member', 'member', 200, 'PATCH', { mobile: '0811111111' });
  if (browserPart('main')) await (await import('./browser.mjs')).default(base, users);
  const first = await request('checkout', 'member', 200, 'POST', body);
  assert.equal(first.code, '001234567890123456');
  assert.equal(first.link, undefined);
  assert.equal((await request('member', 'member')).member.mobile, body.mobile);
  assert.equal((await request('member', 'admin')).member.mobile, null);
  assert.ok((await request('admin', 'admin')).users.every((u) => !('mobile' in u)));
  await request('orders/' + first.id + '/close-incomplete', 'member', 404, 'POST');
  assert.equal(first.amount, 42000);
  assert.deepEqual((await request('member', 'member')).orders[0].checkout, first);
  assert.equal((await request('admin', 'admin')).orders[0].checkout, undefined);
  assert.deepEqual(await request('checkout', 'member', 200, 'POST', body), first);
  assert.equal(createCalls, 1);
  assert.equal(await db.order.count(), 1);
  const event = {
    event: 'payment.received',
    data: { productId: paymentId, merchantId: process.env.MAYAR_USER_ID },
  };
  const hook = 'mayar/webhook?token=' + process.env.MAYAR_WEBHOOK_TOKEN;
  await request('mayar/webhook', null, 403, 'POST', event);
  await request(hook, null, 200, 'POST', event);
  assert.equal(await db.enrollment.count(), 0);
  paid = true;
  detailStatus = 500;
  await request(hook, null, 502, 'POST', event);
  assert.equal((await db.order.findFirst()).status, 'PENDING');
  detailStatus = 200;
  amount = 500;
  await request(hook, null, 409, 'POST', event);
  assert.equal(await db.enrollment.count(), 0);
  amount = 42000;
  await Promise.all([request(hook, null, 200, 'POST', event), request(hook, null, 200, 'POST', event)]);
  assert.equal(await db.enrollment.count(), 1);
  assert.equal((await db.order.findFirst()).paymentCode, null);
  assert.equal((await request('member', 'member')).orders[0].checkout, undefined);
  assert.equal((await request('member', 'member')).questions.length, 32);
  await request('checkout', 'member', 409, 'POST', body);
  assert.equal(await db.order.count(), 1);
  const bank = admin.access.find((a) => a.id === 'quiz-excel').questions;
  assert.equal(bank.length, 30);
  assert.equal(
    (await request('member', 'member')).access.find((a) => a.id === 'quiz-excel').questions,
    undefined,
  );
  const attempt = await request(startPath, 'member', 200, 'POST', { name: 'Dewi' });
  const verifyUrl = base + '/verifikasi/' + attempt.id;
  for (const url of [verifyUrl, base + '/verifikasi/not-valid', base + '/verifikasi/' + randomUUID()]) {
    const res = await real(url);
    assert.equal(res.status, 404);
    assert.match(await res.text(), /Sertifikat tidak ditemukan/);
  }
  assert.equal(attempt.questions.length, 20);
  const answers = attempt.questions.map((q, i) => {
    assert.equal(q.correct, undefined);
    const source = bank.find((b) => b.s === q.s);
    return q.o.indexOf(source.o[i < 15 ? 0 : 1]);
  });
  const finishPath = 'quizzes/' + attempt.id + '/finish';
  await request(finishPath, 'admin', 403, 'POST', { answers });
  const result = await request(finishPath, 'member', 200, 'POST', { answers, score: 100 });
  assert.equal(result.certificate.skor, 75);
  const verification = await real(verifyUrl);
  assert.equal(verification.status, 200);
  assert.match(verification.headers.get('content-type'), /text\/html/);
  assert.match(verification.headers.get('x-robots-tag'), /noindex/);
  const html = await verification.text();
  for (const text of ['Sertifikat terverifikasi', result.certificate.no, 'Dewi', '75 / 100', 'Kuis Excel']) {
    assert.ok(html.includes(text));
  }
  assert.ok(!html.includes(member.email));
  assert.ok(!html.includes(member.id));
  const issued = [];
  for (const [userId, materialId] of [
    [users.admin, 'quiz-excel'],
    [users.admin, 'quiz-career'],
  ]) {
    const cert = await db.quizAttempt.create({
      data: {
        userId,
        materialId,
        name: '<b>Peserta</b>',
        title: materialId,
        subject: materialId,
        total: 1,
        questions: [],
        score: 100,
        correct: 1,
        completedAt: new Date(),
      },
    });
    issued.push(cert.id);
    const body = await (await real(base + '/verifikasi/' + cert.id)).text();
    assert.ok(body.includes('&#60;b&#62;Peserta&#60;/b&#62;') && body.includes(materialId));
    assert.ok(!body.includes(result.certificate.no));
  }
  assert.equal(new Set([attempt.id, ...issued]).size, 3);
  await db.quizAttempt.deleteMany({ where: { id: { in: issued } } });
  await request(finishPath, 'member', 200, 'POST', { answers });
  assert.equal((await request('certificates', 'member')).length, 1);
  assert.deepEqual(await request('certificates', 'admin'), []);
  assert.match(await (await real(base + '/api/certificates/' + attempt.id)).text(), /Dewi/);
  if (browserPart('quiz')) await (await import('./browser.mjs')).quizBrowser(base, users);
  const legacy = await db.order.create({
    data: {
      userId: member.id,
      mayarId: incompleteId,
      total: amount,
      pendingKey: member.id + ':old',
      expiresAt: new Date(Date.now() + 60000),
    },
  });
  const closePath = 'orders/' + legacy.id + '/close-incomplete';
  await request(closePath, 'admin', 404, 'POST');
  assert.equal(closed, false);
  await request(closePath, 'member', 200, 'POST');
  assert.equal(closed, true);
  assert.equal((await db.order.findUniqueOrThrow({ where: { id: legacy.id } })).pendingKey, null);
  await request('admin/users/' + member.id, 'admin', 200, 'PUT', {
    ...member,
    previous: ['live'],
    products: [],
  });
  await request(hook, null, 200, 'POST', event);
  assert.equal((await request('member', 'member')).questions.length, 0);
  await request('member', 'member', 200, 'PATCH', { mobile: null });
  assert.equal((await request('member', 'member')).member.mobile, null);
  await request('admin/users/' + member.id, 'admin', 200, 'PUT', { ...member, active: false, previous: [] });
  await request('member', 'member', 403);
  await request('admin/products/live', 'admin', 200, 'PUT', { ...product, accessIds: ['career-tools'] });
  assert.ok(!(await request('member', 'admin')).access.some((a) => a.id === 'pdf1'));
  await request('admin/access/pdf1', 'admin', 200, 'DELETE');
  console.log('Integration OK');
} finally {
  server.close();
  await db.$disconnect();
  global.fetch = real;
}
