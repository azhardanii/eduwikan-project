// Demo storage for uploaded PDFs: IndexedDB in this browser (localStorage is
// too small for files). With Firebase this becomes Firebase Storage; callers
// only use savePdf / loadPdf / deletePdf, so they don't change.

const DB_NAME = 'eduwikan-files';
const STORE = 'pdfs';
export const MAX_PDF_BYTES = 25 * 1024 * 1024;

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run(mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req?.result);
    tx.onerror = () => reject(tx.error);
  });
}

/** Stores a PDF File, returns { fileId, name, size }. */
export async function savePdf(file) {
  const fileId = `pdf-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  await run('readwrite', (s) => s.put(file, fileId));
  return { fileId, name: file.name, size: file.size };
}

export const loadPdf = (fileId) => run('readonly', (s) => s.get(fileId));
export const deletePdf = (fileId) => run('readwrite', (s) => s.delete(fileId));

export function formatBytes(n) {
  if (!n) return '';
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`;
}
