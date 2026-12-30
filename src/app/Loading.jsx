import { useSyncExternalStore } from 'react';
import { LoaderCircle } from 'lucide-react';
import { subscribe, pending } from './pending';
export function Loading({ children }) {
  return (
    <span role="status" className="inline-flex items-center justify-center gap-2 font-medium">
      <LoaderCircle size={18} className="motion-safe:animate-spin shrink-0" />
      {children}
    </span>
  );
}
export function NetworkProgress() {
  const busy = useSyncExternalStore(subscribe, pending);
  return busy ? (
    <div className="network-progress" role="status" aria-label="Sedang memproses">
      <i />
    </div>
  ) : null;
}
