import { useEffect, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  Folder,
  FolderOpen,
  HandCoins,
  LayoutGrid,
  Lock,
  LogOut,
  ShieldCheck,
  ShoppingBag,
  UserRound,
  Video,
  X,
} from 'lucide-react';
import { linkProps } from '../../router';
import { BrandLogo } from '../shared';
import { CloseSidebar } from '../sidebarToggle';
import { lessonCount, useMember } from './memberStore';
import { ACCESS_ICON, accessPath } from './AccessPages';

function NavItem({ to, icon: Icon, label, active, close, small = false }) {
  const props = linkProps(to);
  return (
    <a
      {...props}
      onClick={(e) => {
        props.onClick(e);
        close();
      }}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center gap-3 rounded-xl px-3 transition-colors ${small ? 'py-2 text-[13px]' : 'py-3 text-sm font-semibold'} ${active ? 'bg-white/[.12] font-bold text-white' : 'text-white/75 hover:bg-white/[.07] hover:text-white'}`}
    >
      <Icon size={small ? 16 : 18} className={`shrink-0 ${active ? 'text-ew-yellow' : ''}`} />
      <span className="min-w-0 break-words leading-snug">{label}</span>
      {active && <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-ew-yellow" />}
    </a>
  );
}

/** A lesson with its sections. Each section opens the lesson at that place. */
function LessonItem({ item, sections, active, section, close }) {
  const { progress } = useMember();
  const [open, setOpen] = useState(active);
  useEffect(() => {
    if (active) setOpen(true);
  }, [active]);
  const path = accessPath(item);
  const listId = 'bagian-' + item.id;
  return (
    <div>
      <div className="flex items-center">
        <div className="min-w-0 flex-1">
          <NavItem small to={path} label={item.title} icon={ACCESS_ICON[item.type]} active={active} close={close} />
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          aria-label={'Bagian ' + item.title}
          onClick={() => setOpen(!open)}
          className="grid h-11 w-9 shrink-0 place-items-center rounded-lg text-white/70 hover:bg-white/[.07] hover:text-white"
        >
          <ChevronDown size={15} className={`transition-transform ${open ? '' : '-rotate-90'}`} />
        </button>
      </div>
      <ul id={listId} hidden={!open} className="mb-2 ml-5 border-l border-white/15 pl-1">
        {sections.map((s, i) => {
          const { done, total } = lessonCount([s], progress);
          const here = active && section === i + 1;
          const props = linkProps(path + '?bagian=' + (i + 1));
          return (
            <li key={s.title}>
              <a
                {...props}
                onClick={(e) => {
                  props.onClick(e);
                  close();
                }}
                aria-current={here ? 'location' : undefined}
                className={`flex min-h-11 items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] leading-snug lg:min-h-9 ${here ? 'bg-white/[.12] font-bold text-white' : 'text-white/75 hover:bg-white/[.07] hover:text-white'}`}
              >
                <span className="min-w-0 flex-1 break-words">{s.title}</span>
                {done === total ? (
                  <CheckCircle2 size={15} role="img" aria-label="Selesai" className="shrink-0 text-ew-yellow" />
                ) : (
                  <span className="shrink-0 text-xs tabular-nums text-white/70">
                    <span className="sr-only">Dipelajari </span>
                    {done}/{total}
                  </span>
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Group({ product, items, owned, activeTo, section, close, first }) {
  const { outlines } = useMember();
  const path = '/dashboard/p/' + product.id;
  const current = activeTo === path || items.some((item) => accessPath(item) === activeTo);
  const [open, setOpen] = useState(current || first);
  useEffect(() => {
    if (current) setOpen(true);
  }, [activeTo, current]);
  const Icon = open ? FolderOpen : Folder;
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-white/90 hover:bg-white/[.07]"
      >
        <Icon className={`shrink-0 ${open ? 'text-ew-yellow' : 'text-white/65'}`} size={18} />
        <span className="min-w-0 flex-1 break-words">{product.short || product.title}</span>
        {!owned && <Lock aria-label="Terkunci" size={13} className="shrink-0 text-white/50" />}
        <ChevronDown
          size={15}
          className={`shrink-0 text-white/70 transition-transform ${open ? '' : '-rotate-90'}`}
        />
      </button>
      {open && (
        <div className="mb-3 ml-5 space-y-0.5 border-l border-white/15 pl-2">
          <NavItem
            small
            to={path}
            icon={LayoutGrid}
            label="Ringkasan"
            active={activeTo === path}
            close={close}
          />
          {items.map((item) => owned && outlines[item.id]?.length ? (
            <LessonItem
              key={item.id}
              item={item}
              sections={outlines[item.id]}
              active={activeTo === accessPath(item)}
              section={section}
              close={close}
            />
          ) : (
            <NavItem
              small
              key={item.id}
              to={accessPath(item)}
              label={item.title}
              icon={ACCESS_ICON[item.type]}
              active={activeTo === accessPath(item)}
              close={close}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function MemberSidebar({ activeTo, section, showAdminLink, onLogout, mobileOpen, onClose, shown, onToggle }) {
  const { products, access, owned } = useMember();
  const byId = new Map(access.map((item) => [item.id, item]));
  const nav = useRef(null);
  const drawer = useRef(null);
  useEffect(() => {
    const id = requestAnimationFrame(() =>
      nav.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' }),
    );
    return () => cancelAnimationFrame(id);
  }, [activeTo, mobileOpen]);
  useEffect(() => {
    if (!mobileOpen) return;
    const el = drawer.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    el.showModal();
    return () => {
      el.close();
      document.body.style.overflow = overflow;
    };
  }, [mobileOpen]);
  const link = (to, label, icon) => (
    <NavItem to={to} label={label} icon={icon} active={activeTo === to} close={onClose} />
  );
  const content = (
    <div className="flex h-full flex-col bg-ew-navy-deep text-white">
      <div className="flex h-[76px] shrink-0 items-center justify-between px-6">
        <a
          {...linkProps('/dashboard')}
          onClick={(e) => {
            linkProps('/dashboard').onClick(e);
            onClose();
          }}
        >
          <BrandLogo size="h-9 w-9" />
        </a>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup menu"
          className="rounded-lg p-1.5 hover:bg-white/10 lg:hidden"
        >
          <X size={20} />
        </button>
        {!mobileOpen && <CloseSidebar onClick={onToggle} />}
      </div>
      <nav
        ref={nav}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-5 [scrollbar-color:#ffffff38_transparent] [scrollbar-width:thin]"
        aria-label="Menu member"
      >
        {link('/dashboard', 'Beranda', LayoutGrid)}
        {link('/dashboard/produk', 'Produk & Pembelian', ShoppingBag)}
        {link('/dashboard/kelas-interaktif', 'Kelas Interaktif', Video)}
        <h2 className="mb-1 mt-6 px-3 text-xs font-semibold text-white/55">Materi belajar</h2>
        {products.map((p, i) => (
          <Group
            key={p.id}
            product={p}
            owned={owned.includes(p.id)}
            items={p.accessIds.map((id) => byId.get(id)).filter(Boolean)}
            activeTo={activeTo}
            section={section}
            first={i === 0}
            close={onClose}
          />
        ))}
        {!products.length && <p className="px-3 py-2 text-sm text-white/70">Belum ada materi.</p>}
        <h2 className="mb-1 mt-6 px-3 text-xs font-semibold text-white/55">Akun</h2>
        {link('/dashboard/affiliate', 'Affiliate', HandCoins)}
        {link('/dashboard/sertifikat', 'Sertifikat Saya', Award)}
        {link('/dashboard/account', 'Profil saya', UserRound)}
      </nav>
      <div className="border-t border-white/10 px-4 py-3">
        {showAdminLink && link('/admin', 'Panel Admin', ShieldCheck)}
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-white/75 hover:bg-white/[.07] hover:text-white"
        >
          <LogOut size={18} />
          Keluar
        </button>
      </div>
    </div>
  );
  return mobileOpen ? (
    <dialog
      ref={drawer}
      aria-label="Navigasi"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === drawer.current) onClose();
      }}
      className="m-0 h-dvh max-h-none w-72 max-w-[88vw] p-0 backdrop:bg-ew-ink/50"
    >
      {content}
    </dialog>
  ) : (
    <aside className={`sticky top-0 hidden h-dvh w-[260px] shrink-0 ${shown ? 'lg:block' : ''}`}>{content}</aside>
  );
}
