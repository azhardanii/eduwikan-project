// Runs inside an uploaded landing page.
function landingTools(buyUrl, mayarUrl, price) {
  const address = (url) => url.host.replace(/^www\./, '') + url.pathname.replace(/\/+$/, '');
  const mayar = mayarUrl && address(new URL(mayarUrl));
  const isBuy = (el) => {
    if (el.matches('[data-beli]')) return true;
    const href = el.getAttribute('href')?.trim() || '';
    if (/^#beli$/i.test(href)) return !document.getElementById(href.slice(1));
    // Links to this product on Mayar also go through Eduwikan, which records the affiliate and opens the material.
    return !!mayar && /^https?:$/.test(el.protocol) && address(new URL(el.href)) === mayar;
  };
  const findBuy = (el) => {
    for (; el; el = el.parentElement) if (el.matches('[data-beli], a[href]') && isBuy(el)) return el;
  };
  document.addEventListener(
    'click',
    (event) => {
      const button = event.target instanceof Element && findBuy(event.target);
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.ctrlKey || event.metaKey) window.open(buyUrl, '_blank', 'noopener');
      else location.href = buyUrl;
    },
    true,
  );
  const addBar = () => {
    if ([...document.querySelectorAll('[data-beli], a[href]')].some(isBuy)) return;
    const host = document.createElement('div');
    host.id = 'eduwikan-beli';
    host.attachShadow({ mode: 'open' }).innerHTML = `<style>
      div{position:fixed;inset:auto 0 0;z-index:2147483000;display:flex;align-items:center;justify-content:center;gap:16px;padding:12px 20px max(12px,env(safe-area-inset-bottom));background:#fff;border-top:1px solid #d5dcea;color:#071f47;font:700 18px/1.2 system-ui,sans-serif}
      a{flex:1;max-width:320px;min-height:48px;display:grid;place-items:center;border-radius:14px;background:#ffd32a;color:#071f47;font-size:16px;text-decoration:none}
      a:hover{background:#f5c400}a:focus-visible{outline:3px solid #0a2a5c;outline-offset:2px}
    </style><div><span></span><a>Beli sekarang</a></div>`;
    host.shadowRoot.querySelector('span').textContent = price;
    host.shadowRoot.querySelector('a').href = buyUrl;
    document.body.append(host);
    document.body.style.paddingBottom = `calc(${getComputedStyle(document.body).paddingBottom} + 80px)`;
  };
  // Some pages draw their buttons with a script, so look again after they had time to do that.
  document.addEventListener('DOMContentLoaded', () => setTimeout(addBar, 1200));
}

const json = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

/** Adds the working buy button to an uploaded page. The rest of the page stays as uploaded. */
export function landingHtml(source, { product, buyUrl }) {
  const price = 'Rp' + product.price.toLocaleString('id-ID');
  const script = `<script>(${landingTools})(${[buyUrl, product.mayarUrl, price].map(json).join(',')})</script>`;
  const head = source.match(/<head(?:\s[^>]*)?>/i) || source.match(/<html(?:\s[^>]*)?>/i);
  const at = head ? head.index + head[0].length : 0;
  return source.slice(0, at) + '<meta charset="utf-8">' + script + source.slice(at);
}
