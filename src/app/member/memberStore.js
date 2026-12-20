import { createContext, useContext } from 'react';

export const MemberContext = createContext(null);

/** Member data + progress + actions, provided by MemberApp. */
export function useMember() {
  return useContext(MemberContext);
}

/** Toggle helper for "id in array" state. */
export function toggleIn(list, id) {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}
