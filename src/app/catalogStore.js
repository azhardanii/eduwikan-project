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
