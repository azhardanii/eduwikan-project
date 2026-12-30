import styles from './lesson.css?raw';
import { youtubeId } from '../catalogStore';

export const newLesson = (section = 'Bagian pertama') => ({
  section,
  title: '',
  summary: '',
  body: '',
  video: '',
  download: '',
  image: '',
  example: '',
  terms: [],
  note: '',
  label: 'Unduh latihan',
});
export const newTopic = () => ({
  heading: '',
  intro: '',
  color: '#0a2a5c',
  accent: '#fdd32e',
  items: [newLesson()],
  sprites: '',
  logo: '',
});
const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const marker = '<script type="application/json" id="edu-topic">';
export function parseLesson(source) {
  try {
    if (source.includes(marker)) {
      const topic = JSON.parse(source.split(marker)[1].split('</script>')[0]);
      if (
        Array.isArray(topic.items) &&
        topic.items.length &&
        topic.items.every(
          (i) => typeof i.title === 'string' && typeof i.section === 'string' && Array.isArray(i.terms),
        )
      ) {
        topic.sprites = source.match(/<style id="edu-sprites">([\s\S]*?)<\/style>/)?.[1] || '';
        return topic;
      }
    }
    // Read the original Excel bank as JSON. Never execute uploaded code in the admin document.
    const raw = source.match(/const B=(\[[\s\S]*?\]);\s*const \$/);
    if (!raw || !source.includes('id="yf"')) return null;
    const bank = JSON.parse(raw[1]);
    const items = bank.flatMap(({ t, r }) =>
      r.map(([n, title, summary, version, id, practice, body, example, terms]) => ({
        ...newLesson(t),
        title,
        summary,
        body,
        example,
        terms,
        practice,
        sprite: n,
        note: version ? 'Perlu ' + version + '.' : '',
        video: id ? 'https://youtube.com/shorts/' + id : '',
      })),
    );
    const template = document.createElement('template');
    template.innerHTML = source;
    const text = (selector) => template.content.querySelector(selector)?.textContent || '';
    return {
      ...newTopic(),
      heading: text('h1'),
      intro: text('header p'),
      footer: template.content
        .querySelector('footer')
        ?.innerHTML.replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, ''),
      items,
      logo: source.match(/<img src="(data:image\/png;base64,[^"]+)"/)?.[1] || '',
      sprites: source.match(/<style>(\.g0\{[\s\S]*?)<\/style>/)?.[1] || '',
    };
  } catch {
    return null;
  }
}
function safeLink(s) {
  try {
    return new URL(s).protocol === 'https:';
  } catch {
    return false;
  }
}
export function lessonError(item) {
  if (!item.title.trim() || !item.section.trim()) return 'Isi judul dan bagian.';
  if (item.video && !youtubeId(item.video)) return 'Gunakan tautan video YouTube atau Shorts.';
  if ([item.download, item.image].some((s) => s && !safeLink(s)))
    return 'Tautan gambar dan unduhan harus diawali https://';
  return '';
}
function card(item, i) {
  const { title, summary, body, example, terms, note, practice, sprite } = item;
  const id = youtubeId(item.video);
  const attrs = id ? 'data-v="' + (i + 1) + '" data-y="' + id + '"' : '';
  const image = safeLink(item.image)
    ? item.image
    : !sprite && id
      ? 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'
      : '';
  const tag = id ? 'button' : 'div';
  const picture =
    image || sprite
      ? `<${tag} class="p ${!image ? 'g' + Math.floor((sprite - 1) / 10) : ''}" ${attrs} aria-label="Putar video ${escape(title)}" style="background-position:0 ${((((sprite || 1) - 1) % 10) / 9) * 100}%">${image ? '<img alt="" src="' + escape(image) + '">' : ''}</${tag}>`
      : '';
  const download = safeLink(item.download)
    ? `<a class="un" href="${escape(item.download)}" target="_blank" rel="noopener noreferrer">${escape(item.label || 'Unduh latihan')}</a>`
    : practice
      ? `<a class="un" href="latihan/${encodeURIComponent(practice)}" download="${escape(practice)}">Unduh latihan</a>`
      : '';
  return `<article class="r ${picture ? '' : 'plain'}">${picture}<div class="t">
 <h3>${i + 1}. ${escape(title)}</h3><p>${escape(summary)}</p><p>${escape(body)}</p>
 ${example || practice ? '<code>' + escape(example) + '</code>' : ''}
 ${terms.length ? '<dl>' + terms.map(([a, b]) => '<dt>' + escape(a) + '</dt><dd>' + escape(b) + '</dd>').join('') + '</dl>' : ''}
 ${note ? '<p class="v">' + escape(note) + '</p>' : ''}
 <div class="a">${id ? '<button class="yt" ' + attrs + '>Tonton video pembahasan</button>' : ''}${download}</div></div></article>`;
}
export function renderLesson(topic, title, description) {
  const { items, sprites, logo, ...settings } = topic;
  const heading = escape(topic.heading || title);
  const sections = new Map();
  items.forEach((item) => {
    const section = item.section.trim();
    if (!sections.has(section)) sections.set(section, []);
    sections.get(section).push(item);
  });
  const groups = [...sections];
  const cssColor = (s, fallback) => (/^#[a-f0-9]{6}$/i.test(s) ? s : fallback);
  let index = 0;
  const stored = JSON.stringify({ ...settings, items, logo }).replaceAll('<', '\\u003c');
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${heading}</title>
 <style>${styles}
 :root{--nv:${cssColor(topic.color, '#0a2a5c')};--y:${cssColor(topic.accent, '#fdd32e')}}
 .p{overflow:hidden}.p img{width:100%;height:100%;object-fit:cover;display:block}div.p{cursor:default}div.p::after{display:none}.plain{display:block}.t p,footer{white-space:pre-line}.a .yt{color:#091e40}
 </style><style id="edu-sprites">${sprites.replaceAll('<', '')}</style></head><body>
 <header><div class="w"><div class="top"><img alt="Eduwikan" src="${escape(logo || location.origin + '/images/logo-eduwikan.png')}"><div><h1>${heading}</h1><p>${escape(topic.intro || description)}</p></div></div>
 <div class="bar"><input type="search" id="q" placeholder="Cari materi" aria-label="Cari materi"></div>
 <nav>${groups.map(([name], i) => '<a href="#bagian-' + i + '">' + escape(name) + '</a>').join('')}</nav></div></header>
 <main id="m" class="w">${groups.map(([name, rows], i) => '<section id="bagian-' + i + '"><h2>Bagian ' + (i + 1) + '. ' + escape(name) + '</h2>' + rows.map((item) => card(item, index++)).join('') + '</section>').join('')}</main>
 <p id="none" class="w" hidden>Materi tidak ditemukan.</p><footer class="w">${escape(topic.footer)}</footer>
 ${marker}${stored}</script>
 <script>document.querySelector('#q').oninput=function(){
 const q=this.value.trim().toLowerCase();
 document.querySelectorAll('article').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(q));
 document.querySelectorAll('section').forEach(s=>s.hidden=!s.querySelector('article:not([hidden])'));
 document.querySelector('#none').hidden=!!document.querySelector('article:not([hidden])')
 }</script></body></html>`;
}
