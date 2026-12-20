import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  ClipboardCheck,
  FileSpreadsheet,
  Link2,
  PlayCircle,
} from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';

export const LOGO_SRC = assetUrl('images/logo-eduwikan.png');

export function BrandLogo({ dark = false, size = 'h-10 w-10', className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img src={LOGO_SRC} alt="" className={`${size} shrink-0 rounded-full`} />
      <span className={`text-[15px] font-extrabold tracking-tight ${dark ? 'text-ew-ink' : 'text-white'}`}>
        EDU<span className="text-ew-yellow">WIKAN</span>
      </span>
    </span>
  );
}

export const SECTION_ICONS = {
  book: BookOpen,
  briefcase: Briefcase,
  play: PlayCircle,
  file: FileSpreadsheet,
  award: Award,
  clipboard: ClipboardCheck,
  link: Link2,
};

/** useState that survives reloads (demo persistence until a real backend exists). */
export function usePersistentState(key, initial) {
  const storageKey = `eduwikan:${key}`;
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      /* storage full or disabled: keep in-memory state */
    }
  }, [storageKey, value]);
  return [value, setValue];
}

export function ProgressBar({ value, dark = false, className = '' }) {
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full ${dark ? 'bg-white/15' : 'bg-ew-navy-soft'} ${className}`}>
      <div
        className={`h-full rounded-full transition-[width] duration-500 ${dark ? 'bg-ew-yellow' : 'bg-ew-navy'}`}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

export function Tag({ children, tone = 'navy' }) {
  const tones = {
    navy: 'bg-ew-navy-soft text-ew-ink',
    yellow: 'bg-amber-50 text-amber-700',
    green: 'bg-emerald-50 text-emerald-700',
    red: 'bg-rose-50 text-rose-600',
    blue: 'bg-sky-50 text-sky-700',
    purple: 'bg-violet-50 text-violet-700',
    gray: 'bg-slate-100 text-slate-500',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function GoogleIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#EA4335" d="M12 5.04c1.64 0 3.12.56 4.28 1.66l3.2-3.2C17.54 1.68 14.96.6 12 .6 7.34.6 3.34 3.28 1.4 7.18l3.73 2.9C6.02 7.42 8.76 5.04 12 5.04Z" />
      <path fill="#4285F4" d="M23.49 12.27c0-.85-.08-1.68-.22-2.47H12v4.67h6.44a5.51 5.51 0 0 1-2.39 3.61l3.7 2.87c2.16-2 3.74-4.94 3.74-8.68Z" />
      <path fill="#FBBC05" d="M5.13 14.92A6.96 6.96 0 0 1 4.76 12c0-1.02.18-2 .37-2.92L1.4 6.18A11.4 11.4 0 0 0 .2 12c0 1.86.44 3.62 1.2 5.18l3.73-2.26Z" />
      <path fill="#34A853" d="M12 23.4c3.24 0 5.96-1.07 7.95-2.91l-3.7-2.87c-1.07.72-2.44 1.14-4.25 1.14-3.24 0-5.98-2.18-6.96-5.12l-3.73 2.26C3.34 20.72 7.34 23.4 12 23.4Z" />
    </svg>
  );
}

/** Tiny transient message, bottom-center. */
export function Toast({ message }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className="animate-fade-slide fixed bottom-6 left-1/2 z-[95] -translate-x-1/2 rounded-xl bg-ew-ink px-4 py-2.5 text-sm font-semibold text-white shadow-lg"
    >
      {message}
    </div>
  );
}

export function useToast() {
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!message) return undefined;
    const t = setTimeout(() => setMessage(''), 2400);
    return () => clearTimeout(t);
  }, [message]);
  return [message, setMessage];
}
