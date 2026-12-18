import { useState } from 'react';
import {
  ChevronsUpDown,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  ReceiptText,
  Share2,
  X,
} from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'akses', label: 'Akses', icon: KeyRound },
  { id: 'transaksi', label: 'Transaksi', icon: ReceiptText },
  { id: 'affiliasi', label: 'Affiliasi', icon: Share2 },
];

export function DashboardSidebar({
  activeTab,
  onSelectTab,
  member,
  onLogout,
  onBackHome,
  mobileOpen,
  onCloseMobile,
}) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-5 border-r border-edu-ocean/10">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2 pb-6">
          <a
            href="/"
            onClick={(e) => {
              if (onBackHome) {
                e.preventDefault();
                onBackHome();
              }
            }}
            className="flex items-center gap-2.5 group"
          >
            <span className="inline-flex items-center justify-center rounded-xl bg-edu-ocean-deep px-2 py-1.5 shadow-sm">
              <img
                src={assetUrl('images/logo.svg')}
                alt="Logo Eduwikan.id"
                className="h-6 w-auto object-contain"
              />
            </span>
            <span className="text-lg font-bold tracking-tight text-edu-ink">
              Eduwikan<span className="text-edu-ocean">.id</span>
            </span>
          </a>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-edu-slate hover:bg-edu-ocean-soft lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation Menu */}
        <nav className="space-y-1.5" aria-label="Menu Member">
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile?.();
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-edu-ocean text-white shadow-sm'
                    : 'text-edu-slate hover:bg-edu-ocean-soft/70 hover:text-edu-ink'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${isActive ? 'text-edu-sun' : 'text-edu-ocean/70'}`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Clickable Profile Card + Logout Popover */}
      <div className="relative pt-4 border-t border-edu-ocean/10">
        {profileMenuOpen && (
          <div className="animate-fade-slide absolute bottom-full left-0 right-0 mb-2 rounded-2xl border border-edu-ocean/15 bg-white p-2 shadow-float z-20">
            <div className="px-3 py-2 border-b border-edu-ocean/10 mb-1">
              <p className="text-[11px] font-semibold text-edu-slate">Masuk dengan Google</p>
              <p className="text-xs font-bold text-edu-ink truncate">{member.email}</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-red-600 transition-colors hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setProfileMenuOpen((prev) => !prev)}
          aria-expanded={profileMenuOpen}
          className="flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-colors hover:bg-edu-ocean-soft/60"
        >
          <img
            src={member.avatar}
            alt={member.name}
            className="h-10 w-10 shrink-0 rounded-full object-cover object-top ring-2 ring-edu-sun/70"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-edu-ink truncate">{member.name}</p>
            <p className="text-[11px] text-edu-slate truncate">{member.email}</p>
          </div>
          <ChevronsUpDown className="h-4 w-4 shrink-0 text-edu-slate" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-edu-ocean-deep/50 backdrop-blur-sm"
          />
          <aside className="relative z-10 w-72 max-w-[82vw] h-full">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}

export function DashboardMobileHeader({ onOpenMobile, title }) {
  return (
    <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-edu-ocean/10 bg-white/90 px-4 backdrop-blur-md lg:hidden">
      <button
        type="button"
        onClick={onOpenMobile}
        aria-label="Buka menu dashboard"
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-edu-ocean/15 bg-white text-edu-ink"
      >
        <Menu className="h-5 w-5" />
      </button>
      <span className="text-sm font-bold text-edu-ink">{title}</span>
      <span className="inline-flex items-center justify-center rounded-lg bg-edu-ocean-deep px-1.5 py-1">
        <img src={assetUrl('images/logo.svg')} alt="" className="h-4 w-auto object-contain" />
      </span>
    </div>
  );
}
