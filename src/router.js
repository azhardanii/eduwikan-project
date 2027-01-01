import { useEffect, useState } from 'react';
import { homePage, otherDomain } from './domains';

export const BASE_PATH = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

export function getSubPath() {
  if (typeof window === 'undefined') return '/';
  let pathname = window.location.pathname || '/';
  if (BASE_PATH && pathname.startsWith(BASE_PATH)) {
    pathname = pathname.slice(BASE_PATH.length) || '/';
  }
  // Legacy hash routes (#/dashboard, #/login)
  if (pathname === '/' && window.location.hash.startsWith('#/')) {
    return window.location.hash.slice(1);
  }
  return pathname.replace(/\/+$/, '') || '/';
}

export function buildAppUrl(subPath, search = '') {
  const clean = subPath.startsWith('/') ? subPath : `/${subPath}`;
  return `${BASE_PATH}${clean}${search}`;
}

export const NAV_EVENT = 'eduwikan:navigate';

/** Push a new in-app path ("/dashboard/excel", "/?v=2", "/#produk"). */
export function navigate(to, { replace = false } = {}) {
  const [pathAndSearch, hash = ''] = to.split('#');
  const [path, query] = pathAndSearch.split('?');
  const url = buildAppUrl(path || '/', query ? `?${query}` : '') + (hash ? `#${hash}` : '');
  const other = otherDomain(path || '/');
  if (other) {
    window.location[replace ? 'replace' : 'assign'](other + url);
    return;
  }
  // An uploaded home page is a separate document that only the server can open.
  if ((path || '/') === '/' && !query && homePage() === 'upload' && getSubPath() !== '/') {
    window.location[replace ? 'replace' : 'assign'](url);
    return;
  }
  window.history[replace ? 'replaceState' : 'pushState']({}, '', url);
  window.dispatchEvent(new Event(NAV_EVENT));
  if (hash) {
    requestAnimationFrame(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
    });
  } else {
    window.scrollTo(0, 0);
  }
}

/** Re-renders whenever the URL changes (back/forward or navigate()). */
export function useLocation() {
  const read = () => ({ path: getSubPath(), search: window.location.search });
  const [loc, setLoc] = useState(read);
  useEffect(() => {
    const update = () => setLoc(read());
    window.addEventListener('popstate', update);
    window.addEventListener(NAV_EVENT, update);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener(NAV_EVENT, update);
    };
  }, []);
  return loc;
}

/** Anchor that navigates in-app without a full reload. */
export function linkProps(to) {
  const [pathAndSearch, hash] = to.split('#');
  const [path, query] = pathAndSearch.split('?');
  return {
    href: (otherDomain(path || '/') || '') + buildAppUrl(path || '/', query ? `?${query}` : '') + (hash ? `#${hash}` : ''),
    onClick: (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      navigate(to);
    },
  };
}
