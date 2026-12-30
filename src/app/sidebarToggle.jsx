import { useState } from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

const KEY = 'sidebar';

/** Desktop sidebar state, remembered on this device. Phones keep their own drawer. */
export function useSidebar() {
  const [shown, setShown] = useState(() => localStorage.getItem(KEY) !== 'hidden');
  const toggle = () => {
    localStorage.setItem(KEY, shown ? 'hidden' : 'shown');
    setShown(!shown);
    // The clicked button disappears, so keyboard focus moves to its counterpart.
    requestAnimationFrame(() => document.getElementById(shown ? 'sidebar-open' : 'sidebar-close')?.focus());
  };
  return [shown, toggle];
}

export function CloseSidebar({ onClick }) {
  return (
    <button
      type="button"
      id="sidebar-close"
      onClick={onClick}
      aria-label="Tutup sidebar"
      title="Tutup sidebar"
      className="-mr-2 hidden h-11 w-11 shrink-0 place-items-center rounded-xl text-white/70 hover:bg-white/10 hover:text-white lg:grid"
    >
      <PanelLeftClose size={20} aria-hidden="true" />
    </button>
  );
}

export function OpenSidebar({ onClick }) {
  return (
    <button
      type="button"
      id="sidebar-open"
      onClick={onClick}
      aria-label="Buka sidebar"
      title="Buka sidebar"
      className="-ml-3 hidden h-11 w-11 shrink-0 place-items-center rounded-xl text-ew-navy hover:bg-ew-navy-soft lg:grid"
    >
      <PanelLeftOpen size={20} aria-hidden="true" />
    </button>
  );
}
