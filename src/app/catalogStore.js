import { ADMIN_ORDERS, ADMIN_USERS } from '../data/appData';
import { CAREER_TOOLS, SEED_ACCESS, SEED_PRODUCTS } from '../data/catalog';
import { usePersistentState } from './shared';

// Demo stores. The member dashboard, admin panel and landing page read the
// same records (saved in this browser), so whatever the admin changes shows
// up for the member. With Firebase these become Firestore collections.

export function useProducts() {
  return usePersistentState('catalog-products', SEED_PRODUCTS);
}

export function useAccess() {
  const [items, setItems] = usePersistentState('catalog-access', SEED_ACCESS);
  // Career Tools is built in: always present, never edited or deleted.
  const withBuiltIn = items.some((a) => a.id === CAREER_TOOLS.id) ? items : [...items, CAREER_TOOLS];
  return [withBuiltIn, setItems];
}

/** Admin's user list; product access per user lives here. */
export function useUsers() {
  return usePersistentState('admin-users', ADMIN_USERS);
}

export function useOrders() {
  return usePersistentState('orders', ADMIN_ORDERS);
}

/** Product ids a member owns: from their row in the admin user list, matched by Gmail. */
export function ownedProductsFor(users, email) {
  const user = users.find((u) => u.email.toLowerCase() === (email || '').toLowerCase());
  if (!user || !user.active) return [];
  return user.products;
}

/** Access ids unlocked by the given products. */
export function unlockedAccess(products, ownedIds) {
  return new Set(products.filter((p) => ownedIds.includes(p.id)).flatMap((p) => p.accessIds));
}

/* ------------------------------------------------------------------ */
/* Link helpers                                                         */
/* ------------------------------------------------------------------ */

export function youtubeId(url) {
  const m = (url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  return m ? m[1] : null;
}

export const youtubeEmbed = (url, autoplay = false) => {
  const id = youtubeId(url);
  return id ? `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1${autoplay ? '&autoplay=1' : ''}` : null;
};

const GOOGLE_DOC = /docs\.google\.com\/(spreadsheets|document|presentation)\/(?:u\/\d+\/)?d\/([\w-]+)/;

export const isGoogleFileUrl = (url) => GOOGLE_DOC.test(url || '');

/** Google Sheets/Docs/Slides link -> "make a copy" link: everything after the file id
 *  (/view, /edit?usp=sharing, ...) becomes /copy, so members get their own copy. */
export function googleCopyUrl(url) {
  const m = (url || '').match(GOOGLE_DOC);
  return m ? `https://docs.google.com/${m[1]}/d/${m[2]}/copy` : url;
}

/** Mayar product link -> slug, e.g. https://toko.myr.id/pl/nama-produk -> nama-produk. */
export function mayarSlug(url) {
  const m = (url || '').match(/myr\.id\/(?:pl|plink)\/([^/?#]+)/);
  return m ? m[1] : null;
}
