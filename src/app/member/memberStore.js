import { createContext, useContext } from 'react';

export const MemberContext = createContext(null);

/** Member data + progress + actions, provided by MemberApp. */
export function useMember() {
  return useContext(MemberContext);
}

/** Finished and total topics in a lesson outline or one of its sections. */
export function lessonCount(sections, progress) {
  const keys = sections.flatMap((s) => s.items.map((item) => item.key));
  return { done: keys.filter((key) => progress.lessons?.includes(key)).length, total: keys.length };
}

/** Toggle helper for "id in array" state. */
export function toggleIn(list, id) {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}
