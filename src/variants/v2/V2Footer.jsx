import { ArrowUpRight, Instagram, Mail, MessageCircle, Music2 } from 'lucide-react';
import { CONTACTS, PRODUCTS } from '../../data/eduwikanData';
import { assetUrl } from '../../utils/assetUrl';

const FOOTER_PRODUCTS = PRODUCTS.slice(0, 4);

export function V2Footer({ onCheckoutProduct }) {
  return (
    <footer
      id="v2-kontak"
      className="scroll-mt-20 border-t border-white/10 bg-[#040B1C] py-16 text-white"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Summary */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <img
                src={assetUrl('images/logo.svg')}
                alt="Logo Eduwikan.id"
                className="h-8 w-auto object-contain"
              />
              <span className="text-xl font-bold tracking-tight">
                <span className="text-white">Edu</span>
                <span className="text-edu-sun">wikan</span>
                <span className="text-white/70">.id</span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-white/60">
              Platform skill praktis Indonesia: kelas Belajar Excel dari nol, Template Keuangan
              &amp; Bisnis siap pakai, dan Paket Persiapan Karier.
            </p>
          </div>

          {/* Products */}
          <div className="lg:col-span-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-edu-sun">
              Produk Eduwikan
            </h2>
            <ul className="mt-4 space-y-2.5 text-xs text-white/70">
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
                    className="inline-flex items-center gap-1 transition-colors hover:text-edu-sun"
                  >
                    <span>{product.title}</span>
                    <ArrowUpRight className="h-3 w-3 opacity-60" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacts */}
          <div className="lg:col-span-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-edu-sun">
              Kontak Resmi
            </h2>
            <ul className="mt-4 space-y-2.5 text-xs text-white/70">
              {CONTACTS.map((c) => (
                <li key={c.label}>
                  <a
                    href={c.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition-colors hover:text-edu-sun"
                  >
                    {c.label === 'WhatsApp' && <MessageCircle className="h-3.5 w-3.5 text-edu-sun" />}
                    {c.label === 'Email' && <Mail className="h-3.5 w-3.5 text-edu-sun" />}
                    {c.label === 'Instagram' && <Instagram className="h-3.5 w-3.5 text-edu-sun" />}
                    {c.label === 'TikTok' && <Music2 className="h-3.5 w-3.5 text-edu-sun" />}
                    <span>{c.value}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-[11px] text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 Eduwikan.id. Hak cipta dilindungi.</p>
          <p>Belajar Praktis • Karier &amp; Bisnis Naik Kelas</p>
        </div>
      </div>
      <nav aria-label="Informasi layanan" className="relative flex justify-center gap-4 py-5 text-sm text-white">
        <a className="underline" href="/privacy-policy">Kebijakan Privasi</a>
        <a className="underline" href="/terms-of-service">Syarat Layanan</a>
      </nav>
    </footer>
  );
}
