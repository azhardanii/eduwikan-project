import { useEffect, useRef } from 'react';
import {
  Briefcase,
  CircleHelp,
  HandCoins,
  LayoutDashboard,
  LayoutGrid,
  ListChecks,
  Lock,
  LogOut,
  MessagesSquare,
  Package,
  ShieldCheck,
  ShoppingBag,
  UserRound,
  Video,
  X,
} from 'lucide-react';
import { linkProps } from '../../router';
import { CAREER_TOOLS_ID } from '../../data/catalog';
import { BrandLogo } from '../shared';
import { useMember } from './memberStore';
import { ACCESS_ICON, accessPath } from './AccessPages';

const CAREER_LINKS = [
  { to: '/dashboard/career', label: 'Ringkasan Karier', icon: LayoutDashboard, sub: true },
  { to: '/dashboard/interview', label: 'Interview Preparation', icon: MessagesSquare, sub: true },
  { to: '/dashboard/interview/questions', label: 'Interview Questions', icon: CircleHelp, sub: true },
  { to: '/dashboard/tracker', label: 'Job Application Tracker', icon: Briefcase, sub: true },
  { to: '/dashboard/checklist', label: 'Career Checklist', icon: ListChecks, sub: true },
];

/** Menu built from the catalog: one group per product, listing its access items. */
function buildNav(products, access, owned) {
  const productGroups = products.map((p) => {
    const items = p.accessIds
      .map((id) => access.find((x) => x.id === id))
      .filter(Boolean)
      .flatMap((item) => (item.id === CAREER_TOOLS_ID
        ? CAREER_LINKS
        : [{ to: accessPath(item), label: item.title, icon: ACCESS_ICON[item.type], sub: true }]));
    return {
      title: p.short || p.title,
      locked: !owned.includes(p.id),
      items: [{ to: `/dashboard/p/${p.id}`, label: 'Ringkasan', icon: Package, summary: true }, ...items],
    };
  });
  return [
    {
      items: [
        { to: '/dashboard', label: 'Beranda', icon: LayoutGrid },
        { to: '/dashboard/produk', label: 'Produk & Pembelian', icon: ShoppingBag },
        { to: '/dashboard/kelas-interaktif', label: 'Kelas Interaktif', icon: Video, soon: true },
      ],
    },
    ...productGroups,
    {
      title: 'Akun',
      items: [
        { to: '/dashboard/affiliate', label: 'Affiliate', icon: HandCoins },
        { to: '/dashboard/account', label: 'My Account', icon: UserRound },
      ],
    },
  ];
}

export function MemberSidebar({ activeTo, showAdminLink, onLogout, mobileOpen, onClose }) {
  const { products, access, owned } = useMember();
  const nav = buildNav(products, access, owned);
  const navRef = useRef(null);
  // Keep the current page visible in the (long) scrollable menu.
  useEffect(() => {
    navRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
  }, [activeTo]);

  const content = (
    <div className="flex h-full flex-col bg-ew-navy text-white">
      <div className="flex items-center justify-between px-5 py-4">
        <a {...linkProps('/dashboard')} onClick={(e) => { linkProps('/dashboard').onClick(e); onClose(); }}>
          <BrandLogo />
        </a>
        <button type="button" onClick={onClose} aria-label="Tutup menu" className="rounded-lg p-1.5 hover:bg-white/10 lg:hidden">
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav ref={navRef} className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Menu member">
        {nav.map((group, gi) => (
          <div key={gi} className={group.title ? 'mt-5' : ''}>
            {group.title && (
              <p className="mb-1.5 px-3 text-xs font-semibold uppercase tracking-wider text-white/50">{group.title}</p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = item.to === activeTo;
                const locked = item.summary && group.locked;
                const Icon = item.icon;
                const props = linkProps(item.to);
                return (
                  <li key={item.to + item.label}>
                    <a
                      {...props}
                      onClick={(e) => { props.onClick(e); onClose(); }}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 transition-colors ${
                        item.sub ? 'py-2 pl-6 text-[14px]' : 'py-2.5 text-[15px]'
                      } ${active ? 'bg-white/12 font-semibold text-white' : 'text-white/80 hover:bg-white/[0.07] hover:text-white'}`}
                    >
                      <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? 'text-ew-yellow' : ''}`} />
                      <span className="flex-1 leading-snug">{item.label}</span>
                      {item.soon && (
                        <span className="rounded-md bg-ew-yellow px-1.5 py-0.5 text-[10px] font-extrabold text-ew-ink">SOON</span>
                      )}
                      {locked && <Lock className="h-3.5 w-3.5 text-white/45" aria-label="Terkunci" />}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-0.5 border-t border-white/10 px-3 py-3">
        {showAdminLink && (
          <a
            {...linkProps('/admin')}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] text-white/80 hover:bg-white/[0.07] hover:text-white"
          >
            <ShieldCheck className="h-[18px] w-[18px]" /> Panel Admin
          </a>
        )}
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] text-white/80 hover:bg-white/[0.07] hover:text-white"
        >
          <LogOut className="h-[18px] w-[18px]" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">{content}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ew-ink/50" onClick={onClose} />
          <aside className="animate-fade-slide absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl">{content}</aside>
        </div>
      )}
    </>
  );
}
