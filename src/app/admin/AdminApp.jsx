import { CloseSidebar, OpenSidebar, useSidebar } from '../sidebarToggle';
import { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  FolderOpen,
  HandCoins,
  LayoutGrid,
  LogOut,
  PanelTop,
  Menu,
  Package,
  Receipt,
  Users,
  X,
} from 'lucide-react';
import { linkProps, navigate } from '../../router';
import { api } from '../session';
import { BrandLogo, Toast, useToast } from '../shared';
import { AdminContext } from './adminStore';
import { AffiliateAdminPage } from './AffiliateAdminPage';
import { ActivityPage, OverviewPage, PaymentsPage, UsersPage } from './AdminPages';
import { AccessPage, ProductsPage } from './CatalogAdminPages';
import { HomePagesPage } from './HomePages';

const NAV = [
  { to: '/admin', label: 'Ringkasan', icon: LayoutGrid, page: OverviewPage },
  { to: '/admin/users', label: 'Pengguna', icon: Users, page: UsersPage },
  { to: '/admin/products', label: 'Produk & Harga', icon: Package, page: ProductsPage },
  { to: '/admin/landing', label: 'Halaman Utama', icon: PanelTop, page: HomePagesPage },
  { to: '/admin/access', label: 'File Akses', icon: FolderOpen, page: AccessPage },
  { to: '/admin/orders', label: 'Pembayaran', icon: Receipt, page: PaymentsPage },
  { to: '/admin/affiliates', label: 'Affiliate', icon: HandCoins, page: AffiliateAdminPage },
  { to: '/admin/activity', label: 'Aktivitas', icon: Activity, page: ActivityPage },
];

export function AdminApp({ path, onLogout, data, setData }) {
  const [writing, setWriting] = useState(false);
  const mutate = async (kind, key, value) => {
    if (writing) return false;
    setWriting(true);
    try {
      await api('/admin/' + kind + '/' + key, value ? 'PUT' : 'DELETE', value);
      setData(await api('/admin'));
      showToast('Perubahan tersimpan');
      return true;
    } catch (err) {
      showToast(err.message);
      return false;
    } finally {
      setWriting(false);
    }
  };
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarShown, toggleSidebar] = useSidebar();
  const [toast, showToast] = useToast();

  const current = NAV.find((n) => n.to === path) || NAV[0];
  const Page = current.page;

  const sidebar = (
    <div className="flex h-full flex-col bg-ew-navy-deep text-white">
      <div className="flex items-start justify-between px-5 pb-2 pt-4">
        <div>
          <BrandLogo />
          <p className="mt-3 text-xs font-bold tracking-[0.25em] text-ew-yellow">ADMIN PANEL</p>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Tutup menu"
          className="rounded-lg p-1.5 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
        {!mobileOpen && <CloseSidebar onClick={toggleSidebar} />}
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3" aria-label="Menu admin">
        {NAV.map((n) => {
          const active = n === current;
          const props = linkProps(n.to);
          return (
            <a
              key={n.to}
              {...props}
              onClick={(e) => {
                props.onClick(e);
                setMobileOpen(false);
              }}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] ${active ? 'bg-white/[.12] font-semibold' : 'text-white/80 hover:bg-white/[0.07] hover:text-white'}`}
            >
              <n.icon className={`h-[18px] w-[18px] ${active ? 'text-ew-yellow' : ''}`} /> {n.label}
            </a>
          );
        })}
      </nav>
      <div className="space-y-0.5 border-t border-white/10 px-3 py-3">
        <a
          {...linkProps('/dashboard')}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] text-white/80 hover:bg-white/[0.07] hover:text-white"
        >
          <ArrowLeft className="h-[18px] w-[18px] shrink-0" />{' '}
          <span className="whitespace-nowrap">Ke Dashboard Member</span>
        </a>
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
    <AdminContext.Provider value={{ ...data, mutate, showToast, navigate }}>
      <div className="dashboard flex min-h-screen bg-ew-bg font-sans text-ew-ink">
        <aside className={`sticky top-0 hidden h-screen w-[260px] shrink-0 ${sidebarShown ? 'lg:block' : ''}`}>{sidebar}</aside>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-ew-ink/50" onClick={() => setMobileOpen(false)} />
            <aside className="animate-fade-slide absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl">
              {sidebar}
            </aside>
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-ew-line bg-white px-4 sm:px-8">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Buka menu"
                className="rounded-lg p-2 lg:hidden"
              >
                <Menu className="h-6 w-6" />
              </button>
              {!sidebarShown && <OpenSidebar onClick={toggleSidebar} />}
              <p className="font-semibold text-ew-ink">
                Eduwikan <span className="text-ew-muted font-normal">/ Admin</span>
              </p>
            </div>
            <div className="flex min-w-0 items-center gap-3 text-sm font-semibold">
              <span className="truncate">{data.member.name}</span>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ew-navy text-ew-yellow">
                {data.member.name.charAt(0).toUpperCase()}
              </span>
            </div>
          </header>
          <main
            aria-busy={writing}
            inert={writing ? '' : undefined}
            className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-7 sm:px-6 sm:py-8"
          >
            <Page key={current.to} />
          </main>
        </div>
      </div>
      <Toast message={toast} />
    </AdminContext.Provider>
  );
}
