import { ADMIN_USERS, DOC_CATEGORIES, PRODUCT_SECTIONS } from '../data/appData';
import { PRODUCT_CONTENT } from '../data/productContent';
import { BASE_PATH } from '../router';
import { usePersistentState } from './shared';

/* ------------------------------------------------------------------ */
/* Product access (admin "Pengguna" <-> member dashboard)              */
/* ------------------------------------------------------------------ */

/** Admin's user list. The member dashboard reads the same record, so opening
 *  or revoking a product in the admin panel changes what the member sees. */
export function useUsers() {
  return usePersistentState('admin-users', ADMIN_USERS);
}

/** Products a member can open: from their row in the admin user list. */
export function ownedProductsFor(users, email) {
  const user = users.find((u) => u.email.toLowerCase() === (email || '').toLowerCase());
  if (!user || !user.active) return [];
  return user.products;
}

/* ------------------------------------------------------------------ */
/* Product content (admin "Materi & File" <-> member dashboard)        */
/* ------------------------------------------------------------------ */

const EMPTY_OVERRIDES = { edits: {}, added: [], removed: [] };

/** Hardcoded catalog (src/data/productContent.js) plus the admin's edits.
 *  Only the edits are stored, so new links added to the catalog file still
 *  show up for everyone after a deploy. */
export function useContent() {
  const [overrides, setOverrides] = usePersistentState('content-overrides', EMPTY_OVERRIDES);
  const base = PRODUCT_CONTENT.map((row) => ({ ...row, builtIn: true }));
  const content = [
    ...overrides.added,
    ...base.filter((row) => !overrides.removed.includes(row.id)).map((row) => ({ ...row, ...overrides.edits[row.id] })),
  ];
  const editedCount = Object.keys(overrides.edits).length + overrides.added.length + overrides.removed.length;

  const saveItem = (row) => {
    const { builtIn, ...data } = row;
    if (builtIn) {
      setOverrides((o) => ({ ...o, edits: { ...o.edits, [row.id]: data } }));
    } else if (row.id && overrides.added.some((a) => a.id === row.id)) {
      setOverrides((o) => ({ ...o, added: o.added.map((a) => (a.id === row.id ? data : a)) }));
    } else {
      setOverrides((o) => ({ ...o, added: [{ ...data, id: `c${Date.now()}` }, ...o.added] }));
    }
  };
  const removeItem = (row) => {
    setOverrides((o) => (row.builtIn
      ? { ...o, removed: [...o.removed, row.id] }
      : { ...o, added: o.added.filter((a) => a.id !== row.id) }));
  };
  const resetContent = () => setOverrides(EMPTY_OVERRIDES);

  return { content, saveItem, removeItem, resetContent, editedCount };
}

export const contentIn = (content, product, section) =>
  content.filter((row) => row.product === product && row.section === section);

/** Sections an item can be placed in, per product. */
export function sectionOptions(product) {
  if (product === 'career') return DOC_CATEGORIES.map((c) => ({ id: c.id, label: c.label }));
  return (PRODUCT_SECTIONS[product] || []).map((s) => ({ id: s.id, label: s.title }));
}

export const sectionLabel = (product, section) =>
  sectionOptions(product).find((s) => s.id === section)?.label || section;

/* ------------------------------------------------------------------ */
/* Link helpers                                                         */
/* ------------------------------------------------------------------ */

/** '/files/x.pdf' (from public/) -> served path under the app's base. */
export function resolveUrl(url) {
  if (!url) return '';
  return url.startsWith('/') ? `${BASE_PATH}${url}` : url;
}

const GOOGLE_DOC = /docs\.google\.com\/(spreadsheets|document|presentation)\/(?:u\/\d+\/)?d\/([\w-]+)/;

/** Google Sheets/Docs/Slides link -> "make a copy" link: everything after the file id
 *  (/view, /edit?usp=sharing, ...) becomes /copy, so members get their own copy. */
export function googleCopyUrl(url) {
  const m = (url || '').match(GOOGLE_DOC);
  return m ? `https://docs.google.com/${m[1]}/d/${m[2]}/copy` : url;
}

/** Google Drive file link -> direct download link; other links unchanged. */
export function downloadUrl(url) {
  const m = (url || '').match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  return m ? `https://drive.google.com/uc?export=download&id=${m[1]}` : resolveUrl(url);
}
