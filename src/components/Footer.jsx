import { Instagram, Mail, Music2, Phone } from 'lucide-react';
import { PRODUCTS } from '../data/eduwikanData';
import { assetUrl } from '../utils/assetUrl';

const FOOTER_PRODUCTS = PRODUCTS.slice(0, 4);

export function Footer({ onCheckoutProduct }) {
  return (
    <footer className="relative overflow-hidden bg-edu-ocean-deep text-white">
      <div className="mx-auto max-w-6xl px-5 pt-16 pb-8 sm:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-3 text-xs text-white/75">
            <a
              href="mailto:halo@eduwikan.id"
              className="flex items-center gap-2.5 transition-colors hover:text-edu-sun"
            >
              <Mail className="h-4 w-4 text-edu-sun" />
              <span>halo@eduwikan.id</span>
            </a>
            <a
              href="https://wa.me/6285182402358"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 transition-colors hover:text-edu-sun"
            >
              <Phone className="h-4 w-4 text-edu-sun" />
              <span>+62 851-8240-2358</span>
            </a>
            <p className="pt-2 max-w-xs text-[11px] leading-relaxed text-white/55">
              Platform produk digital Indonesia: belajar Excel dari nol, template keuangan &amp;
              bisnis siap pakai, dan persiapan karier profesional.
            </p>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-edu-sun">Jelajahi</h2>
            <ul className="mt-3.5 space-y-2.5 text-xs text-white/70">
              <li>
                <a href="#produk" className="transition-colors hover:text-white">
                  Produk
                </a>
              </li>
              <li>
                <a href="#keunggulan" className="transition-colors hover:text-white">
                  Keunggulan
                </a>
              </li>
              <li>
                <a href="#testimoni" className="transition-colors hover:text-white">
                  Testimoni
                </a>
              </li>
              <li>
                <a href="#founder" className="transition-colors hover:text-white">
                  Tentang Founder
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-edu-sun">Produk Utama</h2>
            <ul className="mt-3.5 space-y-2.5 text-xs text-white/70">
              {FOOTER_PRODUCTS.map((product) => (
                <li key={product.id}>
                  <a
                    href={product.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      if (onCheckoutProduct) {
                        e.preventDefault();
                        onCheckoutProduct(product);
                      }
                    }}
                    className="transition-colors hover:text-white"
                  >
                    {product.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-edu-sun">Ikuti Kami</h2>
            <div className="mt-3.5 flex items-center gap-2.5">
              <a
                href="https://instagram.com/eduwikan.id"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Eduwikan.id"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-edu-ocean-deep transition-all hover:bg-edu-sun hover:-translate-y-0.5"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://tiktok.com/@eduwikan.id"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok Eduwikan.id"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-edu-ocean-deep transition-all hover:bg-edu-sun hover:-translate-y-0.5"
              >
                <Music2 className="h-4 w-4" />
              </a>
            </div>
            <p className="mt-6 text-[11px] text-white/45">&copy; 2026 Eduwikan.id</p>
          </div>
        </div>
      </div>

      {/* Monumental cropped bottom wordmark with official logo.svg + Eduwikan */}
      <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-8 select-none" aria-hidden="true">
        <div className="flex items-center justify-center gap-2.5 sm:gap-5 translate-y-2.5 sm:translate-y-6">
          <img
            src={assetUrl('images/logo.svg')}
            alt=""
            className="h-[44px] sm:h-[96px] lg:h-[126px] w-auto shrink-0 object-contain"
          />
          <span className="text-[48px] sm:text-[112px] lg:text-[148px] font-bold leading-none tracking-[-0.04em]">
            <span className="text-white">Edu</span>
            <span className="text-edu-sun">wikan</span>
          </span>
        </div>
      </div>
      <nav aria-label="Informasi layanan" className="relative flex justify-center gap-4 py-5 text-sm text-white">
        <a className="underline" href="/privacy-policy">Kebijakan Privasi</a>
        <a className="underline" href="/terms-of-service">Syarat Layanan</a>
      </nav>
    </footer>
  );
}
