const KEY = 'referral';
const DAYS_30 = 30 * 24 * 60 * 60 * 1000;

/** The latest referral link wins and lasts 30 days, matching Mayar's own affiliate cookie. */
export function rememberReferral(params) {
  const code = (params.get('reff') || params.get('ref') || '').toUpperCase();
  if (!/^[A-Z0-9]{3,24}$/.test(code)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ code, until: Date.now() + DAYS_30 }));
  } catch {
    // Private browsing can block storage. Checkout then continues without a referral.
  }
}

export function currentReferral() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved?.until > Date.now() ? saved.code : null;
  } catch {
    return null;
  }
}
