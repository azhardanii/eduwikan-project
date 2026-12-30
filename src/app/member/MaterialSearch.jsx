import { useEffect, useRef, useState } from 'react';
import { Search, X, Lock } from 'lucide-react';
import { linkProps } from '../../router';
import { useMember } from './memberStore';
import { ACCESS_ICON, accessPath } from './AccessPages';

export function MaterialSearch() {
  const { access, products, unlocked } = useMember();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const input = useRef(null);
  const panel = useRef(null);
  const q = query.trim().toLowerCase();
  const matches = access.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      products.some((p) => p.accessIds.includes(item.id) && p.title.toLowerCase().includes(q)),
  );
  useEffect(() => {
    const outside = (e) => {
      if (!panel.current?.contains(e.target)) setOpen(false);
    };
    const key = (e) => {
      if (e.key === 'Escape') setOpen(false);
      if ((e.metaKey || e.ctrlKey) && e.key === 'k' && !document.querySelector('dialog[open]')) {
        e.preventDefault();
        input.current?.focus();
        setOpen(true);
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', key);
    };
  }, []);
  return (
    <div
      ref={panel}
      className="relative min-w-0 flex-1 sm:max-w-md"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div className="flex items-center gap-2.5 rounded-xl border border-ew-line bg-ew-bg px-3.5 py-2.5 text-ew-muted focus-within:border-ew-navy">
        <Search size={17} className="shrink-0" />
        <input
          ref={input}
          type="text"
          aria-label="Cari materi"
          value={query}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Cari materi belajar"
          className="-my-2.5 min-w-0 flex-1 bg-transparent py-2.5 text-sm text-ew-ink outline-none placeholder:text-ew-muted"
        />
        {query ? (
          <button
            onClick={() => {
              setQuery('');
              input.current.focus();
            }}
            aria-label="Hapus pencarian"
            className="-my-2.5 -mr-3.5 grid w-11 place-items-center"
          >
            <X size={16} />
          </button>
        ) : (
          <kbd className="hidden rounded-md border border-ew-line bg-white px-1.5 font-sans text-xs sm:block">
            Ctrl K
          </kbd>
        )}
      </div>
      {open && (
        <div className="absolute left-0 right-0 mt-2 max-h-[56vh] overflow-y-auto rounded-xl border border-ew-line bg-white p-2 shadow-xl max-sm:-mx-10">
          {matches.map((item) => {
            const Icon = ACCESS_ICON[item.type],
              props = linkProps(accessPath(item));
            return (
              <a
                key={item.id}
                {...props}
                onClick={(e) => {
                  props.onClick(e);
                  setOpen(false);
                  setQuery('');
                }}
                className="flex items-center gap-3 rounded-lg p-3 text-sm hover:bg-ew-bg"
              >
                <Icon size={17} className="shrink-0" />
                <span className="min-w-0 flex-1 break-words">{item.title}</span>
                {!unlocked.has(item.id) && <Lock size={14} aria-label="Terkunci" />}
              </a>
            );
          })}
          {!matches.length && <p className="p-3 text-sm text-ew-muted">Materi tidak ditemukan.</p>}
        </div>
      )}
    </div>
  );
}
