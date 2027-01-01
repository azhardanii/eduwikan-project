import { createHash } from 'node:crypto';
import { db } from './common.js';
import { groupTopics, readTopics } from './lessonContract.js';
import { readPage } from './storage.js';

/** Lists sections and topics. Keys follow the title, so reordering a lesson keeps progress. */
export function parseOutline(materialId, source) {
  return groupTopics(readTopics(source), (title, repeat) => {
    const hash = createHash('sha256').update(title).digest('hex').slice(0, 12);
    return materialId.slice(0, 80) + '-' + hash + (repeat ? '-' + repeat : '');
  });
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
