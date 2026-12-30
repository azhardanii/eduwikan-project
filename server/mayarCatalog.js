import { check, db, env } from './common.js';

export function productUrl(value) {
  const match =
    typeof value === 'string' &&
    value.trim().match(/^https:\/\/([a-z0-9-]+)\.myr\.id\/pl\/([\w-]{1,300})\/?(?:[?#].*)?$/i);
  check(match, 400, 'Gunakan link produk https://nama.myr.id/pl/produk.');
  return 'https://' + match[1].toLowerCase() + '.myr.id/pl/' + match[2];
}

// Mayar embeds the main payment link and length-prefixed rich text in Next.js flight data.
export function parseProduct(html, url, owner) {
  const stream = [...html.matchAll(/self\.__next_f\.push\(\[1,(".*?")\]\)/gs)]
    .map((m) => JSON.parse(m[1]))
    .join('');
  let link;
  const texts = new Map();
  const bytes = Buffer.from(stream);
  for (let i = 0; i < bytes.length;) {
    const header = /^([\da-f]+):T([\da-f]+),/.exec(bytes.toString('utf8', i, i + 32));
    if (header) {
      i += header[0].length;
      const end = i + parseInt(header[2], 16);
      check(end <= bytes.length, 502, 'Deskripsi Mayar tidak lengkap.');
      texts.set('$' + header[1], bytes.toString('utf8', i, end));
      i = end;
      continue;
    }
    const newline = bytes.indexOf(10, i);
    const row = bytes.toString('utf8', i, newline === -1 ? bytes.length : newline);
    if (row.includes('"paymentLinkSSR":')) {
      JSON.parse(row.slice(row.indexOf(':') + 1), (key, value) => {
        if (key === 'paymentLinkSSR') link = value?.getPaymentLinkByUsername;
        return value;
      });
    }
    if (newline === -1) break;
    i = newline + 1;
  }
  check(
    link?.link === url.split('/').at(-1) && link.__typename === 'PaymentLink',
    502,
    'Produk Mayar tidak ditemukan.',
  );
  check(owner && link.userId === owner, 400, 'Pemilik produk tidak cocok dengan MAYAR_USER_ID.');
  check(
    link.paymentType === 'paid' &&
      !link.variant &&
      Number.isSafeInteger(link.amount) &&
      link.amount > 0 &&
      link.amount <= 2e9,
    400,
    'Gunakan produk Mayar dengan satu harga tetap.',
  );
  const title = link.name?.trim();
  const raw = link.description || '';
  const rich = /^\$[a-f\d]+$/.test(raw) ? texts.get(raw) : raw;
  check(
    title && title.length <= 240 && typeof rich === 'string',
    422,
    'Nama atau deskripsi Mayar tidak terbaca.',
  );
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', apos: "'" };
  const lines = rich
    .replace(/<br\b[^>]*>|<\/(?:p|div|li|h\d)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(
      /&(amp|lt|gt|quot|nbsp|apos|#\d+);/g,
      (_, key) => entities[key] ?? String.fromCodePoint(Number(key.slice(1))),
    )
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const now = Date.now();
  return {
    mayarUrl: url,
    title,
    price: link.amount,
    description: lines.join('\n').slice(0, 8000),
    tagline: lines[0]?.slice(0, 500) || '',
    features: lines.slice(1, 6).filter((line) => line.length <= 240),
    mayarActive:
      link.status === 'active' &&
      (!link.startAt || now >= link.startAt) &&
      (!link.expiredAt || now < link.expiredAt),
  };
}

export async function readProduct(value) {
  const url = productUrl(value);
  try {
    const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(10000) });
    check(response.ok, 502, 'Halaman Mayar tidak tersedia.');
    const chunks = [];
    let size = 0;
    for await (const chunk of response.body) {
      size += chunk.length;
      check(size <= 3000000, 502, 'Halaman Mayar terlalu besar.');
      chunks.push(chunk);
    }
    return parseProduct(Buffer.concat(chunks).toString(), url, env.MAYAR_USER_ID);
  } catch (error) {
    if (error.publicStatus) throw error;
    check(false, 502, 'Gagal membaca produk Mayar. Coba lagi nanti.');
  }
}

export function syncedFields(source, customFields) {
  const data = { ...source };
  for (const field of customFields) delete data[field];
  if (customFields.includes('description')) {
    delete data.tagline;
    delete data.features;
  }
  return data;
}

export async function refreshProduct(product) {
  const data = await readProduct(product.mayarUrl);
  // A concurrent edit may have changed the link or locked another field during fetch.
  return db.product.update({
    where: { id: product.id, mayarUrl: product.mayarUrl, customFields: { equals: product.customFields } },
    data: syncedFields(data, product.customFields),
  });
}

let running = false;
export async function syncCatalog() {
  if (running || !env.MAYAR_USER_ID) return;
  running = true;
  try {
    const rows = await db.product.findMany({
      where: { mayarUrl: { not: '' } },
      select: { id: true, mayarUrl: true, customFields: true },
    });
    for (const row of rows) {
      try {
        await refreshProduct(row);
      } catch {
        console.warn('Mayar sync deferred', row.id);
      }
    }
  } catch {
    console.warn('Catalog unavailable');
  } finally {
    running = false;
  }
}
