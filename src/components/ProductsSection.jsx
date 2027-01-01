import { useState } from 'react';
import { Briefcase, Check, FileSpreadsheet, LayoutTemplate, MessageCircle, Package, Sparkles } from 'lucide-react';
import { formatRupiah } from '../data/appData';
import { BUNDLE } from '../data/eduwikanData';
import { linkProps } from '../router';
import { buyProduct, catalogMessage } from './useCatalog';
import { Reveal } from './Reveal';
import { WaveTransition } from './WaveTransition';

const ICONS = { excel: FileSpreadsheet, accounting: LayoutTemplate, career: Briefcase };

export function ProductsSection({ products }) {
  const [selectedId, setSelectedId] = useState('');
  const active = products && (products.find((p) => p.id === selectedId) || products[0]);

  return (
    <section
      id="produk"
      className="relative scroll-mt-16 overflow-x-clip bg-edu-ocean-deep pt-52 pb-52 text-white sm:pt-60 sm:pb-60"
    >
      {/* Ocean-Mist Gradient + Alpha-Masked Soft Wave from #FAF6EE into #0B1F47 */}
      <WaveTransition
        direction="top"
        mode="lightToDark"
        fromColor="#FAF6EE"
        toColor="#0B1F47"
      />

      {/* Centered Atmospheric Glows — safely inside section so edges never clip */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/4 h-[380px] w-[380px] -translate-y-1/2 rounded-full bg-edu-ocean/60 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-12 h-[320px] w-[320px] -translate-y-1/2 rounded-full bg-edu-sun/12 blur-[110px]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section Heading */}
        <Reveal variant="up" className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-edu-sun backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Produk Digital Eduwikan</span>
            </div>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-[44px]">
              Pilih yang paling kamu butuhkan{' '}
              <span className="font-light italic text-edu-sun">hari ini.</span>
            </h2>
          </div>

          <a
            href="https://wa.me/6285182402358"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition-all hover:border-edu-sun hover:text-edu-sun sm:self-auto"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Bingung pilih? Tanya Admin</span>
          </a>
        </Reveal>

        {/* Interactive Split Product Showcase */}
        <div className="mt-14 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {!active ? (
            <p role="status" className="py-16 text-center lg:col-span-12">{catalogMessage(products)}</p>
          ) : (
            <>
              <div className="min-w-0 space-y-3 lg:col-span-5" role="group" aria-label="Pilih produk">
                {products.map((product) => {
                  const selected = product === active;
                  const Icon = ICONS[product.id] || Package;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedId(product.id)}
                      className={`flex w-full items-start gap-4 rounded-2xl p-5 text-left transition-colors ${
                        selected ? 'bg-white text-edu-ink' : 'bg-white/[0.06] text-white hover:bg-white/[0.12]'
                      }`}
                    >
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-edu-sun ${
                          selected ? 'bg-edu-ocean' : 'bg-white/10'
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block break-words text-lg font-bold leading-snug">{product.title}</span>
                        <span className={`mt-1 block text-[15px] ${selected ? 'text-edu-slate' : 'text-white/80'}`}>
                          {formatRupiah(product.price)}
                        </span>
                      </span>
                    </button>
                  );
                })}
                <a
                  href={BUNDLE.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center px-1 text-[15px] font-semibold underline underline-offset-4"
                >
                  Mau semua produk? Tanya paket bundling
                </a>
              </div>

              <div
                key={active.id}
                className="animate-fade-slide min-w-0 rounded-[28px] border border-white/15 bg-gradient-to-br from-edu-ocean via-[#193F85] to-edu-ocean-deep p-6 sm:p-10 lg:col-span-7"
              >
                <h3 className="break-words text-2xl font-bold tracking-tight sm:text-3xl">{active.title}</h3>
                {active.tagline && <p className="mt-3 break-words text-[15px] leading-relaxed text-white/85">{active.tagline}</p>}
                {active.contents.length > 0 && (
                  <>
                    <p className="mt-7 font-bold">Yang kamu dapatkan</p>
                    <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                      {active.contents.map((item, i) => (
                        <li key={i} className="flex min-w-0 items-start gap-2.5 text-[15px]">
                          <Check className="mt-1 h-4 w-4 shrink-0 text-edu-sun" aria-hidden="true" />
                          <span className="min-w-0 break-words">{item.title}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-white/15 pt-6">
                  <p>
                    <span className="block text-3xl font-extrabold">{formatRupiah(active.price)}</span>
                    <span className="text-sm text-white/80">Sekali bayar</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    <a
                      {...linkProps('/' + active.slug)}
                      aria-label={'Lihat detail ' + active.title}
                      className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
                    >
                      Lihat detail
                    </a>
                    <button
                      type="button"
                      onClick={() => buyProduct(active)}
                      aria-label={'Beli ' + active.title}
                      className="inline-flex min-h-12 items-center rounded-full bg-edu-sun px-7 font-bold text-edu-ink transition-colors hover:bg-edu-sun-hover"
                    >
                      {active.available ? 'Beli sekarang' : 'Lihat di dashboard'}
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Ocean-Mist Gradient + Alpha-Masked Soft Wave from #0B1F47 into #FCFBF7 */}
      <WaveTransition
        direction="bottom"
        mode="darkToLight"
        fromColor="#0B1F47"
        toColor="#FCFBF7"
      />
    </section>
  );
}
