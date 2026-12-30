// Runs inside the sandboxed lesson, after document.open() has cleared earlier listeners.
function lessonTools(origin) {
  let items = [];
  let done = new Set();
  const clean = (text) => (text || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const heading = (el) => clean(el.closest('section')?.querySelector('h2')?.textContent);
  const matches = (text, title) => text === title || text.endsWith(' ' + title);

  function find(el) {
    const title = clean(el.querySelector('h3')?.textContent || el.textContent);
    // "Nested IF" also ends with "IF", so the longest title wins.
    const found = items
      .filter((item) => matches(title, clean(item.title)))
      .sort((a, b) => b.title.length - a.title.length);
    return found.find((item) => heading(el).includes(clean(item.section))) || found[0];
  }
  function targets() {
    const articles = [...document.querySelectorAll('article')].filter((el) => el.querySelector('h3'));
    return articles.length ? articles : [...document.querySelectorAll('h2')];
  }
  function decorate() {
    for (const el of targets()) {
      const next = el.matches('h2') ? el.nextElementSibling : null;
      let label = next?.matches('.edu-done') ? next : el.querySelector('.edu-done');
      const item = !label && find(el);
      if (item) {
        label = document.createElement('label');
        label.className = 'edu-done';
        label.dataset.key = item.key;
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.setAttribute('aria-label', 'Sudah dipelajari: ' + item.title);
        const text = document.createElement('span');
        text.textContent = 'Sudah dipelajari';
        label.append(input, text);
        input.addEventListener('change', (event) => {
          if (event.isTrusted)
            parent.postMessage({ type: 'lesson-check', key: item.key, done: input.checked }, origin);
        });
        if (el.matches('h2')) el.after(label);
        else (el.querySelector('.a') || el.querySelector('.t') || el).append(label);
      }
      if (label) label.firstChild.checked = done.has(label.dataset.key);
    }
  }
  function go(section, instant) {
    // A new frame can still have no size, and scrolling does nothing until it does.
    if (!innerHeight) {
      window.addEventListener('resize', () => go(section, instant), { once: true });
      return;
    }
    const search = document.querySelector('#q');
    if (search?.value) {
      search.value = '';
      search.dispatchEvent(new Event('input', { bubbles: true }));
    }
    const title = clean(section);
    const target =
      [...document.querySelectorAll('h2')]
        .filter((el) => matches(clean(el.textContent), title))
        .sort((a, b) => a.textContent.length - b.textContent.length)[0] ||
      targets().find((el) => clean(find(el)?.section) === title);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    target?.scrollIntoView({ block: 'start', behavior: instant || calm ? 'instant' : 'smooth' });
  }
  window.addEventListener('message', ({ source, origin: from, data }) => {
    if (source !== parent || from !== origin) return;
    if (data?.type === 'lesson-outline') {
      items = data.items;
      done = new Set(data.done);
      decorate();
    } else if (data?.type === 'lesson-go') go(data.section, data.instant);
  });
  document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = `
      .edu-done{display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0 14px;border:1.5px solid currentColor;border-radius:8px;font:600 15px/1.2 system-ui,sans-serif;cursor:pointer;user-select:none}
      .edu-done input{width:20px;height:20px;margin:0;accent-color:#fff;cursor:pointer}
      .edu-done:has(:checked){background:#146c43;border-color:#146c43;color:#fff}
      .edu-done:focus-within{outline:3px solid #3b82f6;outline-offset:2px}`;
    document.head.append(style);
    // Some lessons redraw their list while searching.
    new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true });
  });
}

// Only the isolated reader may run inline scripts in uploaded lessons.
export function reader(_req, res) {
  res.set('Content-Security-Policy', [
    "sandbox allow-scripts allow-downloads allow-popups",
    "frame-ancestors 'self'", "default-src 'none'", "script-src 'unsafe-inline'",
    "style-src 'unsafe-inline' https:", "img-src data: blob: https:",
    "font-src data: https:", "media-src data: blob: https:",
    "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
    "form-action 'none'", "base-uri 'none'",
  ].join('; '));
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.send(`<!doctype html><meta charset="utf-8"><script>
    window.addEventListener('message', event => {
      if (event.source !== parent || event.origin !== location.origin || typeof event.data !== 'string') return;
      document.open();
      // The Excel catalog normally opens YouTube inside its own sandboxed dialog.
      // Forward video IDs and exercise descriptions to the dashboard.
      document.addEventListener('click', click => {
        const target = click.target.closest('button[data-v][data-y], a.yt, a.un[download][href^="latihan/"]');
        if (!target) return;
        const card = target.closest('article');
        const video = target.dataset.y || card?.querySelector('button[data-y]')?.dataset.y;
        const exercise = target.matches('a.un[download]');
        if (!click.isTrusted) return;
        if (exercise) {
          if (!card || !card.querySelector('code')) return;
        } else if (!/^[a-zA-Z0-9_-]{11}$/.test(video)) return;
        click.preventDefault();
        click.stopImmediatePropagation();
        parent.postMessage(exercise ? {
          type: 'lesson-practice',
          name: target.download,
          task: card.querySelector('h3')?.textContent,
          formula: card.querySelector('code').textContent,
        } : { type: 'lesson-short', id: video }, event.origin);
      }, true);
      (${lessonTools})(event.origin);
      document.addEventListener('DOMContentLoaded', () => {
        parent.postMessage({ type: 'lesson-ready' }, event.origin);
      }, { once: true });
      document.write(event.data);
      document.close();
    });
  </script>`);
}
