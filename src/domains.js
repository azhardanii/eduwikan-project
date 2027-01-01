const read = (name) => document.querySelector('meta[name="' + name + '"]')?.content;
const meta = (name) => read(name) || window.location.origin;

/** The home page the admin chose: v1, v2, v3 or "upload" for an uploaded file. */
export const homePage = () => read('home-page') || 'v1';

/** Landing pages and affiliate links use this address. */
export const siteOrigin = () => meta('site-origin');

/** Returns the full address when a path belongs to the other domain, or null when it can open in place. */
export function otherDomain(path) {
  const target = /^\/(login|dashboard|admin|auth)(\/|$)/.test(path) ? meta('app-origin') : siteOrigin();
  return target === window.location.origin ? null : target;
}
