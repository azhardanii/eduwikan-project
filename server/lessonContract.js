// The markers an uploaded lesson needs. The server, the admin checker and the AI prompt all rely on this file,
// so it must run in Node and in the browser.
export const marker = '<script type="application/json" id="edu-topic">';
const squash = (text) => String(text ?? '').replace(/\s+/g, ' ').trim();
const decode = (text) =>
  text
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d{1,6});/g, (_, code) => String.fromCodePoint(code))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const plain = (html) => squash(decode(html.replace(/<[^>]+>/g, ' ')));
const body = (source) => source.replace(/<!--[\s\S]*?-->|<(script|style|template)\b[\s\S]*?<\/\1>/gi, '');

function tags(html) {
  return [...html.matchAll(/<([a-z][a-z0-9-]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>/gi)].map(([, name, rest]) => {
    const attrs = {};
    for (const m of rest.matchAll(/([^\s"'=\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"']+)))?/g)) {
      const key = m[1].toLowerCase();
      if (!(key in attrs)) attrs[key] = squash(decode(m[2] ?? m[3] ?? m[4] ?? ''));
    }
    return { name: name.toLowerCase(), attrs };
  });
}

/** Marked topics in page order: [section, title]. */
function marked(list) {
  let section = '';
  const pairs = [];
  for (const { attrs } of list) {
    if ('data-bagian' in attrs) section = attrs['data-bagian'];
    if ('data-topik' in attrs) pairs.push([section, attrs['data-topik']]);
  }
  return pairs;
}

/** Lists [section, topic] pairs for every lesson format that Eduwikan can read. */
export function readTopics(source) {
  if (source.includes(marker)) {
    const { items } = JSON.parse(source.split(marker)[1].split('</script>')[0]);
    return items.map(({ section, title }) => [section, title]);
  }
  // The first Excel lesson keeps its content in a JSON array instead of the template block.
  const bank = source.match(/const B=(\[[\s\S]*?\]);\s*const \$/);
  if (bank) return JSON.parse(bank[1]).flatMap(({ t, r }) => r.map((row) => [t, row[1]]));
  const html = body(source);
  if (/\bdata-topik\b/i.test(html)) return marked(tags(html));
  return [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => [plain(m[1]), plain(m[1])]);
}

/** Groups topics by section. "keyOf" turns a topic title and its repeat number into a progress key. */
export function groupTopics(pairs, keyOf) {
  const sections = new Map();
  const seen = new Map();
  for (const pair of pairs.slice(0, 1000)) {
    const [section, title] = pair.map(squash);
    if (!section || !title) continue;
    const id = title.toLowerCase();
    const repeat = seen.get(id) || 0;
    seen.set(id, repeat + 1);
    if (!sections.has(section)) sections.set(section, []);
    sections.get(section).push({ key: keyOf(id, repeat), title });
  }
  return [...sections].map(([title, items]) => ({ title, items }));
}

const videoId = (value) =>
  value.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})(?![\w-])/)?.[1] ||
  value.match(/^[\w-]{11}$/)?.[0];

/** Checks an uploaded page. "problems" are features that will not work for members. */
export function checkLesson(source) {
  const html = body(source);
  const list = tags(html);
  const problems = [];
  const add = (text) => problems.includes(text) || problems.push(text);
  const quote = (text) => '“' + text.slice(0, 70) + '”';
  const isMarked = list.some(({ attrs }) => 'data-topik' in attrs);
  let pairs = [];
  try {
    pairs = readTopics(source);
  } catch {
    add('Data materi di dalam file rusak dan tidak bisa dibaca.');
  }
  const builtIn = !isMarked && (source.includes(marker) || /const B=\[/.test(source));
  if (!isMarked && !builtIn) {
    if (/data-topik/i.test(source))
      add('Bagian dan topik dibuat lewat JavaScript. Tulis semuanya langsung sebagai HTML.');
    else add('Belum ada penanda data-bagian dan data-topik, jadi sidebar dan centang progres tidak lengkap.');
  }
  if (isMarked) {
    const sections = new Map();
    let current = '';
    for (const { attrs } of list) {
      if ('data-bagian' in attrs) {
        current = attrs['data-bagian'];
        if (!current) add('Ada data-bagian yang kosong.');
        else if (sections.has(current)) add('Nama bagian ' + quote(current) + ' dipakai lebih dari sekali.');
        else sections.set(current, new Set());
      }
      if ('data-topik' in attrs) {
        const title = attrs['data-topik'];
        const key = title.toLowerCase();
        if (!title) add('Ada data-topik yang kosong.');
        else if (!current) add('Topik ' + quote(title) + ' berada di luar bagian.');
        else if (sections.get(current)?.has(key)) add('Judul topik ' + quote(title) + ' kembar di satu bagian.');
        else sections.get(current)?.add(key);
      }
    }
    for (const [name, topics] of sections)
      if (!topics.size) add('Bagian ' + quote(name) + ' belum punya topik.');
    for (const { attrs } of list)
      if ('data-buka' in attrs && !sections.has(attrs['data-buka']))
        add('Tombol data-buka ' + quote(attrs['data-buka']) + ' tidak cocok dengan nama bagian mana pun.');
  }
  const ids = new Set(list.flatMap(({ attrs }) => [attrs.id, attrs.name].filter(Boolean)));
  let videos = 0;
  let links = 0;
  for (const { name, attrs } of list) {
    if ('data-video' in attrs) {
      if (videoId(attrs['data-video'])) videos++;
      else add('Link video ' + quote(attrs['data-video']) + ' bukan link YouTube yang benar.');
    } else if (attrs['data-y'] && name === 'button') videos++;
    if (name === 'iframe' && attrs.src) {
      if (videoId(attrs.src)) videos++;
      else add('Sematan ' + quote(attrs.src) + ' tidak bisa tampil. Ganti dengan link biasa.');
    }
    if (name === 'a' && 'href' in attrs) {
      const { href } = attrs;
      if (/^#./.test(href)) {
        let id = href.slice(1);
        try {
          id = decodeURIComponent(id);
        } catch {
          // A stray "%" is used as written.
        }
        if (!ids.has(id) && id !== 'top') add('Link ' + quote(href) + ' menuju bagian yang tidak ada.');
      } else if (/^https:\/\/[^\s/]+\.[^\s/]+/i.test(href)) videoId(href) ? videos++ : links++;
      else if (/^(mailto:|tel:|data:)/i.test(href)) links++;
      else if (/^latihan\//.test(href) && 'download' in attrs) links++;
      else add('Link ' + quote(href || 'kosong') + ' tidak akan berfungsi. Gunakan alamat lengkap https://');
    }
    if (/^(img|video|audio|source)$/.test(name) && attrs.src && !/^(https:|data:)/i.test(attrs.src))
      add('Gambar atau media ' + quote(attrs.src) + ' tidak ikut terunggah. Gunakan alamat https://');
  }
  if (/<script\b[^>]*\bsrc\s*=/i.test(source.replace(/<!--[\s\S]*?-->/g, '')))
    add('Ada skrip dari situs lain (CDN). Skrip itu diblokir, jadi tulis semua skrip di dalam file.');
  const outline = groupTopics(pairs, (id, repeat) => id + '-' + repeat);
  return {
    outline,
    problems,
    sections: outline.length,
    topics: outline.reduce((sum, s) => sum + s.items.length, 0),
    videos,
    links,
  };
}
