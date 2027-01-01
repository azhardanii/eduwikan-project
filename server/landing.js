// Runs inside an uploaded landing page. "products" holds live names and prices.
function landingTools({ products, main, buyPath }) {
  const testing = new URLSearchParams(location.search).has('uji') && parent !== window;
  const problems = new Set();
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const named = (value) => products.find((p) => [p.slug, p.id].some((v) => v.toLowerCase() === value.trim().toLowerCase()));
  const byId = (href) => {
    try {
      return document.getElementById(decodeURIComponent(href.slice(1)));
    } catch {
      return null;
    }
  };

  if (testing) {
    addEventListener(
      'error',
      (event) => {
        const el = event.target;
        if (el instanceof Element) problems.add('Berkas tidak bisa dimuat: ' + (el.currentSrc || el.src || el.href));
        else problems.add('Error JavaScript: ' + event.message + (event.lineno ? ' (baris ' + event.lineno + ')' : ''));
      },
      true,
    );
    addEventListener('unhandledrejection', (event) => problems.add('Error JavaScript: ' + (event.reason?.message || event.reason)));
  }

  const isBuy = (el) => {
    if (el.hasAttribute('data-beli')) return true;
    const href = el.getAttribute('href')?.trim() || '';
    return (/^#beli$/i.test(href) && !byId(href)) || href.startsWith(buyPath);
  };
  /** The product a buy button belongs to, or undefined when the visitor still has to choose. */
  const productOf = (el) => {
    const name = el.getAttribute('data-beli') || el.closest('[data-produk]')?.getAttribute('data-produk');
    if (name) return named(name);
    const href = el.getAttribute('href') || '';
    if (href.startsWith(buyPath)) return named(decodeURIComponent(href.slice(buyPath.length).split('&')[0]));
    return products.length === 1 ? products[0] : undefined;
  };
  const buyButtons = () => all('[data-beli], a[href]').filter(isBuy);

  document.addEventListener(
    'click',
    (event) => {
      const el = event.target instanceof Element && event.target.closest('[data-beli], a[href]');
      if (!el) return;
      if (!isBuy(el)) {
        // The dashboard cannot open inside the test frame.
        if (testing && !el.getAttribute('href').startsWith('#')) el.target = '_blank';
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      const product = productOf(el);
      if (!product) (document.getElementById('produk') || document.getElementById('eduwikan-produk'))?.scrollIntoView({ behavior: 'smooth' });
      else if (testing || event.ctrlKey || event.metaKey) window.open(product.buy, '_blank', 'noopener');
      else location.href = product.buy;
    },
    true,
  );

  const values = (p) => ({ nama: p.title, harga: p.price, tagline: p.tagline, deskripsi: p.description });
  function fill(el, product, key) {
    if (key === 'fitur') {
      const sample = el.firstElementChild;
      if (!sample || !product.features.length) return el.remove();
      // The sample can hold an icon, so only its text slot changes.
      const rows = product.features.map((text) => {
        const row = sample.cloneNode(true);
        (row.querySelector('[data-teks]') || row).textContent = text;
        return row;
      });
      return el.replaceChildren(...rows);
    }
    const text = values(product)[key];
    if (text) el.textContent = text;
    else el.remove();
  }
  function drawProducts() {
    for (const list of all('[data-daftar-produk]')) {
      const card = list.querySelector('template');
      if (!card) continue;
      for (const product of products) {
        const copy = card.content.cloneNode(true);
        for (const el of copy.children) el.setAttribute('data-produk', product.slug);
        for (const el of all('[data-isi]', copy)) fill(el, product, el.getAttribute('data-isi'));
        for (const el of all('a[data-detail]', copy)) el.href = product.page;
        for (const el of all('a[data-beli]', copy)) el.href = product.buy;
        list.append(copy);
      }
    }
    for (const [attribute, key] of [['data-harga', 'price'], ['data-nama', 'title']])
      for (const el of all('[' + attribute + ']')) {
        const name = el.getAttribute(attribute) || el.closest('[data-produk]')?.getAttribute('data-produk');
        const product = name ? named(name) : products.length === 1 && products[0];
        if (product) el.textContent = product[key];
        else problems.add(attribute + '="' + name + '" tidak cocok dengan produk yang dijual');
      }
    // A keyboard user needs a real link, and so does "open in a new tab".
    for (const el of all('a[data-beli]')) {
      const product = productOf(el);
      if (product) el.href = product.buy;
      else if (!el.hasAttribute('href')) el.href = '#produk';
    }
  }

  const style = `<style>
    :host{all:initial;display:block}*{box-sizing:border-box}
    .bar,section{background:#fff;color:#071f47;font:700 18px/1.3 system-ui,sans-serif}
    .bar{position:fixed;inset:auto 0 0;z-index:2147483000;display:flex;align-items:center;justify-content:center;gap:16px;padding:12px 20px max(12px,env(safe-area-inset-bottom));border-top:1px solid #d5dcea}
    a{flex:1;max-width:320px;min-height:48px;display:grid;place-items:center;border-radius:14px;background:#ffd32a;color:#071f47;font-size:16px;text-decoration:none}
    a:hover{background:#f5c400}a:focus-visible{outline:3px solid #0a2a5c;outline-offset:2px}
    section{padding:48px 20px}section>div{max-width:960px;margin:auto}h2{margin:0 0 20px;font-size:28px}
    ul{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));margin:0;padding:0;list-style:none}
    li{display:flex;flex-direction:column;gap:12px;padding:20px;border:1px solid #d5dcea;border-radius:16px;overflow-wrap:anywhere}li a{flex:none;max-width:none;margin-top:auto}
  </style>`;
  function addMissing() {
    const buttons = buyButtons();
    if (buttons.some(productOf) || !products.length) return;
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    host.id = main ? 'eduwikan-produk' : 'eduwikan-beli';
    if (main) {
      root.innerHTML = style + '<section><div><h2>Pilih produk</h2><ul></ul></div></section>';
      for (const product of products) {
        const row = document.createElement('li');
        row.innerHTML = '<span></span><span></span><a>Beli sekarang</a>';
        row.children[0].textContent = product.title;
        row.children[1].textContent = product.price;
        row.children[2].href = product.buy;
        root.querySelector('ul').append(row);
      }
      const footer = all('body > footer').at(-1);
      if (footer) footer.before(host);
      else document.body.append(host);
    } else {
      root.innerHTML = style + '<div class="bar"><span></span><a>Beli sekarang</a></div>';
      root.querySelector('span').textContent = products[0].price;
      root.querySelector('a').href = products[0].buy;
      document.body.append(host);
      document.body.style.paddingBottom = `calc(${getComputedStyle(document.body).paddingBottom} + 80px)`;
    }
  }

  const visible = (el) => {
    if (!el.getClientRects().length || getComputedStyle(el).visibility === 'hidden') return false;
    for (let box = el; box; box = box.parentElement) if (Number(getComputedStyle(box).opacity) < 0.1) return false;
    return true;
  };
  function report() {
    const add = (bad, text) => bad && problems.add(text);
    if (main) {
      add(!document.querySelector('[data-daftar-produk] > template'), 'Belum ada <div data-daftar-produk> yang berisi <template> kartu produk');
      add(!document.getElementById('produk'), 'Belum ada bagian dengan id="produk"');
      const ready = new Set(buyButtons().filter(visible).map(productOf));
      for (const product of products) add(!ready.has(product), 'Tombol beli untuk "' + product.title + '" tidak ada atau tidak terlihat');
      add(!document.querySelector('a[href="/login"]'), 'Belum ada tombol masuk dengan href="/login"');
    }
    for (const el of all('[data-beli]')) {
      const name = el.getAttribute('data-beli');
      add(name && !named(name), 'data-beli="' + name + '" tidak cocok dengan produk yang dijual');
    }
    const pages = ['/', '/login', '/privacy-policy', '/terms-of-service', ...products.map((p) => '/' + p.slug)];
    for (const el of all('a[href]')) {
      const href = el.getAttribute('href').trim();
      if (isBuy(el) || el.hasAttribute('data-detail')) continue;
      const label = (el.textContent.trim() || el.getAttribute('aria-label') || href).replace(/\s+/g, ' ').slice(0, 60);
      if (!href || href === '#' || /^javascript:/i.test(href)) problems.add('Link "' + label + '" belum punya tujuan');
      else if (href.startsWith('#')) add(!byId(href) && !/^#top$/i.test(href), 'Link "' + label + '" menuju ' + href + ', tetapi bagian itu tidak ada');
      else if (!/^[a-z][a-z\d+.-]*:|^\/\//i.test(href)) {
        const path = new URL(href, location.origin + '/').pathname.replace(/(.)\/$/, '$1');
        add(!pages.includes(path) && !path.startsWith('/dashboard'), 'Link "' + label + '" menuju ' + href + ', tetapi halaman itu tidak ada');
      }
    }
    const extra = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    add(extra > 1, 'Tampilan HP bergeser ke samping ' + extra + 'px');
    add(!document.title.trim(), 'Judul halaman <title> masih kosong');
    add(!document.querySelector('meta[name=viewport]'), 'Belum ada <meta name="viewport"> untuk tampilan HP');
    const left = document.body.innerText.match(/\b(?:LINK|TEKS|JUDUL|NAMA)_[A-Z_]+/);
    add(left, 'Masih ada teks contoh: ' + left);
    parent.postMessage({ type: 'eduwikan-uji', path: location.pathname, problems: [...problems], products: products.length }, '*');
  }

  document.addEventListener('DOMContentLoaded', () => {
    drawProducts();
    // Some pages draw their buttons with a script, so look again after they had time to do that.
    setTimeout(addMissing, 1200);
  });
  if (testing) addEventListener('load', () => setTimeout(report, 1800));
}

const json = (value) => JSON.stringify(value).replace(/</g, '\\u003c');
const literal = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const LEGAL = `<footer id="eduwikan-legal" style="padding:20px;text-align:center;background:#fff;font:15px/1.6 system-ui,sans-serif"><a href="/privacy-policy" style="color:#0a2a5c">Kebijakan Privasi</a> &nbsp; <a href="/terms-of-service" style="color:#0a2a5c">Syarat Layanan</a></footer>`;

/** Connects an uploaded page to the live catalog. Everything else stays as uploaded. */
export function landingHtml(source, { products, appOrigin, main }) {
  const buyPath = appOrigin + '/login?buy=';
  let html = source;
  const live = products.map((p) => {
    const buy = buyPath + encodeURIComponent(p.id);
    // A Mayar link would skip the affiliate code and the automatic access.
    if (p.mayarUrl) {
      const address = literal(p.mayarUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/+$/, ''));
      html = html.replace(new RegExp(`https?://(?:www\\.)?${address}/?(?:[?#][^"'\\s<>]*)?(?=["'\\s<>])`, 'gi'), () => buy);
    }
    const slug = p.slug || p.id;
    const price = 'Rp' + p.price.toLocaleString('id-ID');
    return { id: p.id, slug, title: p.title, tagline: p.tagline, description: p.description, features: p.features, price, buy, page: '/' + slug };
  });
  if (main && !(html.includes('/privacy-policy') && html.includes('/terms-of-service'))) {
    const end = html.toLowerCase().lastIndexOf('</body>');
    html = end < 0 ? html + LEGAL : html.slice(0, end) + LEGAL + html.slice(end);
  }
  const script = `<script>(${landingTools})(${json({ products: live, main, buyPath })})</script>`;
  const head = html.match(/<head(?:\s[^>]*)?>/i) || html.match(/<html(?:\s[^>]*)?>/i);
  const at = head ? head.index + head[0].length : 0;
  return html.slice(0, at) + '<meta charset="utf-8">' + script + html.slice(at);
}
