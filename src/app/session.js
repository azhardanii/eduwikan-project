// Demo login state. With Firebase this is replaced by onAuthStateChanged().
const KEY = 'eduwikan:session';

export const isLoggedIn = () => {
  try {
    return window.localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};

export function setLoggedIn(value) {
  try {
    if (value) window.localStorage.setItem(KEY, '1');
    else window.localStorage.removeItem(KEY);
  } catch {
    /* storage disabled */
  }
}
