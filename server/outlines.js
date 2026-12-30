import { createHash } from 'node:crypto';
import { db } from './common.js';
import { readPage } from './storage.js';

const marker = '<script type="application/json" id="edu-topic">';
const plain = (html) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d{1,6});/g, (_, code) => String.fromCodePoint(code))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

function topics(source) {
  if (source.includes(marker)) {
    const { items } = JSON.parse(source.split(marker)[1].split('</script>')[0]);
    return items.map(({ section, title }) => [section, title]);
  }
  // The first Excel lesson keeps its content in a JSON array instead of the template block.
  const bank = source.match(/const B=(\[[\s\S]*?\]);\s*const \$/);
  if (bank) return JSON.parse(bank[1]).flatMap(({ t, r }) => r.map((row) => [t, row[1]]));
  const html = source.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '');
  return [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => [plain(m[1]), plain(m[1])]);
}

/** Lists sections and topics. Keys follow the title, so reordering a lesson keeps progress. */
export function parseOutline(materialId, source) {
  const sections = new Map();
  const seen = new Map();
  for (const pair of topics(source).slice(0, 1000)) {
    const [section, title] = pair.map((s) => String(s ?? '').replace(/\s+/g, ' ').trim());
    if (!section || !title) continue;
    const hash = createHash('sha256').update(title.toLowerCase()).digest('hex').slice(0, 12);
    const repeat = seen.get(hash) || 0;
    seen.set(hash, repeat + 1);
    if (!sections.has(section)) sections.set(section, []);
    sections.get(section).push({ key: materialId.slice(0, 80) + '-' + hash + (repeat ? '-' + repeat : ''), title });
  }
  return [...sections].map(([title, items]) => ({ title, items }));
}

// Uploads always get a new file id, so a parsed outline never goes stale.
const cache = new Map();
function outline(materialId, fileId) {
  const key = materialId + '/' + fileId;
  if (!cache.has(key)) {
    if (cache.size >= 200) cache.delete(cache.keys().next().value);
    const parsed = readPage(fileId).then((source) => parseOutline(materialId, source));
    cache.set(key, parsed);
    parsed.catch(() => cache.delete(key));
  }
  return cache.get(key);
}

export async function outlines(req, res) {
  const grant = { product: { grants: { some: { userId: req.user.id, revokedAt: null } } } };
  const lessons = await db.material.findMany({ where: { type: 'interactive', products: { some: grant } } });
  const result = {};
  for (const { id, content } of lessons) {
    try {
      result[id] = await outline(id, content.page.fileId);
    } catch (err) {
      // One unreadable lesson must not hide the others.
      console.error('Outline failed', id, err.message);
    }
  }
  res.json(result);
}
