import { useEffect, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';

export function Navbar({ onOpenLogin }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { label: 'Produk', href: '#produk', hasDropdown: true },
    { label: 'Keunggulan', href: '#keunggulan' },
    { label: 'Testimoni', href: '#testimoni' },
    { label: 'Founder', href: '#founder' },
    { label: 'Kontak', href: '#kontak' },
  ];

  const handleLoginClick = (e) => {
    if (onOpenLogin) {
      e.preventDefault();
      setMobileOpen(false);
      onOpenLogin();
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Top hero scrim layer — fades out smoothly */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-b from-edu-ocean-deep/75 to-transparent transition-opacity duration-500 ease-out ${
          scrolled ? 'opacity-0' : 'opacity-100'
        }`}
      />
      {/* Scrolled glass surface — fades in smoothly via pure GPU opacity (no snapping border line!) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-edu-ivory/90 backdrop-blur-xl shadow-[0_8px_30px_-10px_rgba(11,31,71,0.12)] transition-opacity duration-500 ease-out ${
          scrolled ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div className="relative z-10 mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8">
        <div className="flex items-center gap-10">
          <a
            href="#"
            className="flex items-center gap-2 group"
            aria-label="Eduwikan.id — Beranda"
          >
            <span
              className={`inline-flex items-center justify-center rounded-xl px-2 py-1.5 transition-colors duration-500 ease-out ${
                scrolled ? 'bg-edu-ocean-deep' : 'bg-transparent'
              }`}
            >
              <img
                src={assetUrl('images/logo.svg')}
                alt="Logo Eduwikan.id"
                className="h-7 w-auto object-contain"
              />
            </span>
            <span
              className={`text-[21px] font-bold tracking-tight transition-colors duration-500 ${
                scrolled ? 'text-edu-ink' : 'text-white'
              }`}
            >
              Eduwikan
              <span
                className={`transition-colors duration-500 ${
                  scrolled ? 'text-edu-ocean' : 'text-edu-sun'
                }`}
              >
                .id
              </span>
            </span>
          </a>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Navigasi utama">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider transition-colors duration-500 ${
                  scrolled
                    ? 'text-edu-ink/75 hover:text-edu-ocean'
                    : 'text-white/80 hover:text-edu-sun'
                }`}
              >
                {item.label}
                {item.hasDropdown && <ChevronDown className="h-3.5 w-3.5 opacity-65" />}
              </a>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href="/login"
            onClick={handleLoginClick}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition-all duration-500 ${
              scrolled
                ? 'border border-edu-ocean/25 text-edu-ink hover:border-edu-ocean hover:bg-edu-ocean-soft/60'
                : 'border border-white/30 bg-white/10 text-white backdrop-blur-md hover:bg-white/20'
            }`}
          >
            Login
          </a>
          <a
            href="#produk"
            className="rounded-full bg-edu-sun px-5 py-2 text-xs font-bold text-edu-ink shadow-sun transition-all duration-300 hover:bg-edu-sun-hover hover:-translate-y-0.5"
          >
            Mulai Belajar
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-500 md:hidden ${
            scrolled
              ? 'border-edu-ocean/20 bg-white text-edu-ink'
              : 'border-white/30 bg-white/10 text-white backdrop-blur-md'
          }`}
          aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="relative z-10 border-t border-edu-ocean/10 bg-edu-ivory/95 px-5 py-5 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-3" aria-label="Menu mobile">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-sm font-semibold text-edu-ink/85 hover:text-edu-ocean"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-edu-ocean/10 pt-4">
            <a
              href="/login"
              onClick={handleLoginClick}
              className="w-full rounded-full border border-edu-ocean/25 py-2.5 text-center text-sm font-semibold text-edu-ink"
            >
              Login
            </a>
            <a
              href="#produk"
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
