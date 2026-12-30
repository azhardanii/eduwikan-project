import { useLayoutEffect, useSyncExternalStore } from 'react';
import { assetUrl } from '../utils/assetUrl';
import { subscribe, pending } from './pending';

/** The pulsing logo with the current step below it. "fill" covers the nearest positioned parent. */
export function Loading({ children, fill = false }) {
  return (
    <div role="status" className={fill ? 'brand-loader brand-loader-fill' : 'brand-loader'}>
      <div className="brand-loader-mark">
        <span aria-hidden="true" className="brand-loader-logo">
          <img src={assetUrl(fill ? 'images/logo.svg' : 'images/logo-eduwikan.png')} alt="" width="108" height="84" />
        </span>
        <span className="brand-loader-text">{children}</span>
      </div>
    </div>
  );
}

/** Text for a busy button, where the logo does not fit. */
export function Busy({ children }) {
  return (
    <span role="status" className="busy-text">
      {children}
    </span>
  );
}

let waiting = 0;
let timer;
const root = document.documentElement;
/**
 * Keeps the full-screen loader from index.html open while mounted.
 * It lives outside React, so its animation runs on without a restart between steps.
 */
export function PageLoading({ children }) {
  useLayoutEffect(() => {
    waiting++;
    clearTimeout(timer);
    root.dataset.boot = 'on';
    return () => {
      waiting--;
      // The next step mounts in the same commit, so check only after it had the chance.
      queueMicrotask(() => {
        if (waiting) return;
        root.dataset.boot = 'leaving';
        clearTimeout(timer);
        timer = setTimeout(() => delete root.dataset.boot, 450);
      });
    };
  }, []);
  useLayoutEffect(() => {
    const label = document.getElementById('boot-text');
    if (label) label.textContent = children;
  }, [children]);
  return null;
}

export function NetworkProgress() {
  const busy = useSyncExternalStore(subscribe, pending);
  return busy ? (
    <div className="network-progress" role="status" aria-label="Sedang memproses">
      <i />
    </div>
  ) : null;
}
