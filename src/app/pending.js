let count = 0;
const listeners = new Set();
export const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export const pending = () => count > 0;
export async function track(task) {
  count++;
  listeners.forEach((fn) => fn());
  try {
    return await task();
  } finally {
    count--;
    listeners.forEach((fn) => fn());
  }
}
