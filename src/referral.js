const KEY = 'referral';
const DAY = 24 * 60 * 60 * 1000;

const cookie = () => (document.cookie.match(/(?:^|; )referral=([^;]*)/)?.[1] || '').split('.');

function saved() {
  const [code, until] = cookie();
  const found = [{ code, until: Number(until) }];
  try {
    found.push(JSON.parse(localStorage.getItem(KEY)));
  } catch {
    // Private browsing can block storage. The cookie still works then.
  }
  return found.filter((r) => /^[A-Z0-9]{3,24}$/.test(r?.code) && r.until > Date.now()).sort((a, b) => b.until - a.until)[0];
}

/** The latest referral link wins and lasts 30 days, matching Mayar's own affiliate cookie. */
export function rememberReferral(params) {
  const code = (params.get('reff') || params.get('ref') || '').toUpperCase();
  if (!/^[A-Z0-9]{3,24}$/.test(code)) return;
  const until = Date.now() + 30 * DAY;
  try {
    localStorage.setItem(KEY, JSON.stringify({ code, until }));
  } catch {
    // The cookie below still works when storage is blocked.
  }
  // The server already stored this visit. Safari keeps a server cookie longer than one written here.
  const [stored, expires] = cookie();
  if (stored === code && Number(expires) > until - DAY) return;
  // The cookie is shared by eduwikan.id and app.eduwikan.id. Local storage is not.
  const shared = /(^|\.)eduwikan\.id$/.test(location.hostname) ? '; Domain=eduwikan.id' : '';
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = KEY + '=' + code + '.' + until + '; Path=/; Max-Age=' + 30 * 24 * 3600 + '; SameSite=Lax' + shared + secure;
}

export const currentReferral = () => saved()?.code || null;
