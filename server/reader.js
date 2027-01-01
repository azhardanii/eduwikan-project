// The sandbox has no storage, and one failed localStorage call would stop a lesson's whole script.
function memoryStorage() {
  for (const name of ['localStorage', 'sessionStorage']) {
    const data = new Map();
    Object.defineProperty(window, name, {
      value: {
        getItem: (key) => data.get(String(key)) ?? null,
        setItem: (key, value) => void data.set(String(key), String(value)),
        removeItem: (key) => void data.delete(String(key)),
        clear: () => data.clear(),
        key: (index) => [...data.keys()][index] ?? null,
        get length() {
          return data.size;
        },
      },
    });
  }
}

// Runs inside the sandboxed lesson, after document.open() has cleared earlier listeners.
function lessonTools(origin) {
  let items = [];
  let done = new Set();
  const clean = (text) => (text || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const heading = (el) => clean(el.closest('section')?.querySelector('h2')?.textContent);
  const matches = (text, title) => text === title || text.endsWith(' ' + title);

  const sectionOf = (el) => clean(el.closest('[data-bagian]')?.dataset.bagian);

  function find(el) {
    if (el.matches('[data-topik]')) {
      const topic = clean(el.dataset.topik);
      return items.find((item) => clean(item.title) === topic && clean(item.section) === sectionOf(el));
    }
    const title = clean(el.querySelector('h3')?.textContent || el.textContent);
    // "Nested IF" also ends with "IF", so the longest title wins.
    const found = items
      .filter((item) => matches(title, clean(item.title)))
      .sort((a, b) => b.title.length - a.title.length);
    return found.find((item) => heading(el).includes(clean(item.section))) || found[0];
  }
  function targets() {
    const marked = [...document.querySelectorAll('[data-topik]')];
    if (marked.length) return marked;
    const articles = [...document.querySelectorAll('article')].filter((el) => el.querySelector('h3'));
    return articles.length ? articles : [...document.querySelectorAll('h2')];
  }
  // YouTube refuses to play inside this sandbox, so embeds become buttons for the dashboard player.
  function replaceEmbeds() {
    for (const frame of document.querySelectorAll('iframe[src*="youtu"], iframe[data-src*="youtu"]')) {
      if (frame.closest('dialog')) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'edu-video';
      button.dataset.video = frame.dataset.src || frame.src;
      button.textContent = 'Putar video' + (frame.title ? ': ' + frame.title : '');
      frame.replaceWith(button);
    }
  }
  function decorate() {
    replaceEmbeds();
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
        else if (el.querySelector('[data-progress]')) el.querySelector('[data-progress]').replaceChildren(label);
        else (el.querySelector('.a') || el.querySelector('.t') || el).append(label);
      }
      if (label) label.firstChild.checked = done.has(label.dataset.key);
    }
  }
  // Lessons with tabs or slides keep the other sections hidden.
  function reveal(el, title) {
    for (let box = el.closest('details'); box; box = box.parentElement?.closest('details')) box.open = true;
    const inner = el.querySelector('details');
    if (inner && !el.querySelector('[data-topik]')?.getClientRects().length) inner.open = true;
    if (el.getClientRects().length) return;
    [...document.querySelectorAll('[data-buka]')].find((b) => clean(b.dataset.buka) === title)?.click();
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
    const marked = [...document.querySelectorAll('[data-bagian]')].find((el) => clean(el.dataset.bagian) === title);
    if (marked) reveal(marked, title);
    const target =
      marked ||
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
      .edu-video{display:grid;place-items:center;width:100%;min-height:120px;padding:16px;border:0;border-radius:12px;background:#0a2a5c;color:#fff;font:600 16px/1.4 system-ui,sans-serif;cursor:pointer}
      .edu-video:focus-visible{outline:3px solid #3b82f6;outline-offset:2px}
      .edu-done input{width:20px;height:20px;margin:0;accent-color:#fff;cursor:pointer}
      .edu-done:has(:checked){background:#146c43;border-color:#146c43;color:#fff}
      .edu-done:focus-within{outline:3px solid #3b82f6;outline-offset:2px}`;
    document.head.append(style);
    decorate();
    // Some lessons redraw their list while searching.
    new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true });
  });
}

// Only the isolated reader may run inline scripts in uploaded lessons.
export function reader(_req, res) {
  res.set('Content-Security-Policy', [
    // Opened sites need their own cookies, so new tabs leave the sandbox.
    "sandbox allow-scripts allow-downloads allow-popups allow-popups-to-escape-sandbox",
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
        const origin = click.target.closest ? click.target : click.target.parentElement;
        const target = origin?.closest('[data-video], button[data-v][data-y], a.yt, a.un[download][href^="latihan/"], a[href]');
        if (!target) return;
        const link = target.dataset.video ?? (target.matches('a[href]') ? target.href : '');
        const youtube = link.match(/(?:youtu\\.be\\/|youtube(?:-nocookie)?\\.com\\/(?:watch\\?(?:.*&)?v=|embed\\/|shorts\\/|live\\/))([\\w-]{11})(?![\\w-])/)?.[1]
          || (target.dataset.video?.trim().match(/^[\\w-]{11}$/) || [])[0];
        if (!youtube && !target.matches('[data-video], [data-y], a.yt, a.un[download][href^="latihan/"]')) {
          // Most sites refuse to load inside a frame.
          if (/^https?:$/.test(target.protocol) && !target.getAttribute('href').trim().startsWith('#')) {
            target.target = '_blank';
            target.rel = 'noopener noreferrer';
          }
          return;
        }
        const card = target.closest('article');
        const video = youtube || target.dataset.y || card?.querySelector('button[data-y]')?.dataset.y;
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
        } : { type: 'lesson-short', id: video, wide: !!youtube && !link.includes('/shorts/') }, event.origin);
      }, true);
      (${memoryStorage})();
      (${lessonTools})(event.origin);
      document.addEventListener('DOMContentLoaded', () => {
        parent.postMessage({ type: 'lesson-ready' }, event.origin);
      }, { once: true });
      // Rename the address before parsing, so embeds that cannot play here never start loading.
      document.write(event.data.replace(/(<iframe\\b[^>]*?\\s)src(\\s*=\\s*["']?(?:https?:)?\\/\\/(?:www\\.)?(?:youtube|youtu\\.be))/gi, '$1data-src$2'));
      document.close();
    });
  </script>`);
}
