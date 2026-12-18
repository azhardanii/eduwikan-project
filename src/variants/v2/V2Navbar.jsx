import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';

const NAV_LINKS = [
  { label: 'Tentang', href: '#v2-tentang' },
  { label: 'Testimoni', href: '#v2-testimoni' },
  { label: 'Produk', href: '#v2-produk' },
  { label: 'Founder', href: '#v2-founder' },
  { label: 'Kontak', href: '#v2-kontak' },
];

export function V2Navbar({ onOpenLogin }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogin = (e) => {
    if (onOpenLogin) {
      e.preventDefault();
      setMobileOpen(false);
      onOpenLogin();
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#061129]/85 backdrop-blur-xl border-b border-white/[0.06]">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
        {/* Brand Logo */}
        <a
          href="#v2-top"
          className="flex items-center gap-2.5 shrink-0"
          aria-label="Eduwikan.id Beranda"
        >
          <img
            src={assetUrl('images/logo.svg')}
            alt="Logo Eduwikan.id"
            className="h-7 w-auto object-contain"
          />
          <span className="text-lg font-bold tracking-tight text-white">
            Eduwikan<span className="text-edu-sun">.id</span>
          </span>
        </a>

        {/* Center Glass Pill Navigation */}
        <nav
          aria-label="Navigasi V2"
          className="hidden lg:flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 backdrop-blur-xl"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-white/80 transition-all hover:bg-white/10 hover:text-edu-sun"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <a
            href="/login"
            onClick={handleLogin}
            className="rounded-full border border-white/20 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white transition-all hover:border-edu-sun hover:text-edu-sun"
          >
            Login
          </a>
          <a
            href="#v2-produk"
            className="rounded-full bg-edu-sun px-5 py-2 text-xs font-bold text-edu-ink shadow-sun transition-all hover:bg-edu-sun-hover hover:-translate-y-0.5"
          >
            Mulai Belajar
          </a>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#081736] px-5 py-5 md:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-sm font-medium text-white/85 hover:text-edu-sun"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-white/10 pt-4">
            <a
              href="/login"
              onClick={handleLogin}
              className="w-full rounded-full border border-white/25 py-2.5 text-center text-sm font-semibold text-white"
            >
              Login
            </a>
            <a
              href="#v2-produk"
              onClick={() => setMobileOpen(false)}
              className="w-full rounded-full bg-edu-sun py-2.5 text-center text-sm font-bold text-edu-ink"
            >
              Mulai Belajar
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
