import { useState } from 'react';
import {
  ArrowUpRight,
  Briefcase,
  Check,
  FileSpreadsheet,
  Layers,
  LayoutTemplate,
  MessageCircle,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { PRODUCTS } from '../data/eduwikanData';
import { Reveal } from './Reveal';
import { WaveTransition } from './WaveTransition';

const CORE_PRODUCTS = PRODUCTS.slice(0, 4);

const PRODUCT_META = {
  'excel-dari-0': {
    badge: 'Skill Fundamental',
    icon: FileSpreadsheet,
    tagline: 'Dari nol hingga percaya diri mengolah data kerja.',
    previewTitle: 'Workbook Praktik Admin & Olah Data',
    formula: '=VLOOKUP(B4, Master_Produk!A:D, 3, FALSE)',
    stats: [
      { label: 'Level', value: 'Pemula → Mahir' },
      { label: 'Format', value: 'Video + File Latihan' },
    ],
  },
  'template-keuangan': {
    badge: 'Paling Laris',
    icon: LayoutTemplate,
    tagline: 'Jurnal, arus kas, dan laporan laba rugi jalan otomatis.',
    previewTitle: 'Dashboard Arus Kas & Laba Rugi UMKM',
    formula: 'Saldo & Laba Bersih Otomatis Terhitung',
    stats: [
      { label: 'Cocok Untuk', value: 'UMKM & Freelancer' },
      { label: 'Update', value: 'Gratis Selamanya' },
    ],
  },
  'cv-karier': {
    badge: 'Paket Lengkap',
    icon: Briefcase,
    tagline: 'Siap kirim lamaran profesional & hadapi wawancara kerja.',
    previewTitle: 'ATS Resume + Interview Kit + Job Tracker',
    formula: 'Lolos Screening ATS & HR Lebih Cepat',
    stats: [
      { label: 'Isi Paket', value: '5+ Berkas Siap Edit' },
      { label: 'Bonus', value: 'Contekan Interview' },
    ],
  },
  'bundling-all-in': {
    badge: 'Hemat All-in-One',
    icon: Layers,
    tagline: 'Semua produk Eduwikan (Excel + Keuangan + Karier) dalam 1 paket.',
    previewTitle: 'Bundling Lengkap 3 Pilar Skill Eduwikan',
    formula: 'Excel + Template Bisnis + Paket Karier',
    stats: [
      { label: 'Cakupan', value: 'Semua Produk Eduwikan' },
      { label: 'Akses', value: 'Sekali Bayar Selamanya' },
    ],
  },
};

export function ProductsSection({ onCheckoutProduct }) {
  // Default to #2 (Template Keuangan & Bisnis — Paling Laris)
  const [selectedId, setSelectedId] = useState('template-keuangan');
  const activeProduct =
    CORE_PRODUCTS.find((p) => p.id === selectedId) || CORE_PRODUCTS[1];
  const meta = PRODUCT_META[activeProduct.id];
  const ActiveIcon = meta.icon;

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
          {/* Left: Interactive Selector List (non-boxy open tracks) */}
          <div className="lg:col-span-5 space-y-3">
            {CORE_PRODUCTS.map((product) => {
              const isSelected = product.id === selectedId;
              const ItemIcon = PRODUCT_META[product.id].icon;

              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => setSelectedId(product.id)}
                  className={`group relative w-full rounded-2xl p-5 text-left transition-all duration-300 ${
                    isSelected
                      ? 'bg-white text-edu-ink shadow-glow translate-x-1 sm:translate-x-2'
                      : 'bg-white/[0.06] text-white hover:bg-white/[0.12]'
                  }`}
                >
                  {/* Active left sun indicator bar */}
                  {isSelected && (
                    <span className="absolute left-0 top-4 bottom-4 w-1.5 rounded-r-full bg-edu-sun" />
                  )}

                  <div className="flex items-start gap-4">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isSelected
                          ? 'bg-edu-ocean text-edu-sun'
                          : 'bg-white/10 text-edu-sun group-hover:bg-edu-sun group-hover:text-edu-ink'
                      }`}
                    >
                      <ItemIcon className="h-5 w-5" />
                    </span>

                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[11px] font-bold tracking-wider uppercase ${
                            isSelected ? 'text-edu-ocean' : 'text-edu-sun/90'
                          }`}
                        >
                          0{product.number}
                        </span>
                        {product.featured && (
                          <span className="rounded-full bg-edu-sun px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-edu-ink">
                            Paling Laris
                          </span>
                        )}
                        {product.bundle && (
                          <span className="rounded-full bg-edu-sun/20 border border-edu-sun/50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-edu-sun">
                            Semua Produk
                          </span>
                        )}
                      </div>

                      <h3 className="mt-1 text-lg font-bold tracking-tight">
                        {product.title}
                      </h3>
                      <p
                        className={`mt-1 text-xs leading-relaxed ${
                          isSelected ? 'text-edu-slate' : 'text-white/70'
                        }`}
                      >
                        {PRODUCT_META[product.id].tagline}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Dynamic Floating Pop-Out Interactive Product Preview Stage */}
          <div className="lg:col-span-7 min-w-0">
            <div
              key={activeProduct.id}
              className="animate-fade-slide relative rounded-[28px] sm:rounded-[32px] bg-gradient-to-br from-edu-ocean via-[#193F85] to-edu-ocean-deep p-5 sm:p-10 shadow-glow border border-white/15"
            >
              {/* Floating Interactive Mockup Header Pop-Out */}
              <div className="relative overflow-hidden rounded-2xl bg-edu-ocean-deep/75 p-5 sm:p-6 backdrop-blur-xl border border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-edu-sun text-edu-ink">
                      <ActiveIcon className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-bold tracking-wide text-white/90">
                      {meta.previewTitle}
                    </span>
                  </div>
                  <span className="rounded-full bg-edu-sun/20 px-3 py-1 text-[11px] font-bold text-edu-sun">
                    {meta.badge}
                  </span>
                </div>

                {/* Tailored Animated Live Visual Preview per Product */}
                {activeProduct.id === 'excel-dari-0' && (
                  <div className="mt-5 space-y-2.5">
                    <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2 font-mono text-xs text-edu-sun">
                      <span className="text-white/50">fx</span>
                      <span className="truncate">{meta.formula}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[11px]">
                      <div className="rounded-lg bg-white/10 px-3 py-2 text-white/80">
                        Kode Data
                      </div>
                      <div className="rounded-lg bg-white/10 px-3 py-2 text-white/80">
                        Rekap Otomatis
                      </div>
                      <div className="rounded-lg bg-edu-sun/25 px-3 py-2 font-bold text-edu-sun animate-pulse">
                        Valid ✓
                      </div>
                    </div>
                  </div>
                )}

                {activeProduct.id === 'template-keuangan' && (
                  <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="text-[11px] text-white/60">Otomatisasi Laporan</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-lg font-extrabold text-edu-sun">
                        <TrendingUp className="h-4 w-4" />
                        <span>{meta.formula}</span>
                      </p>
                    </div>
                    <div className="flex items-end gap-1.5 h-12">
                      {[40, 62, 54, 82, 100].map((h, i) => (
                        <span
                          key={i}
                          style={{ height: `${h}%` }}
                          className={`w-3.5 rounded-t-md ${
                            i === 4 ? 'bg-edu-sun' : 'bg-white/25'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {activeProduct.id === 'cv-karier' && (
                  <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
                    {['CV ATS-Friendly', 'Body Email HR', 'Contekan Interview'].map(
                      (tag, i) => (
                        <div
                          key={tag}
                          className={`rounded-xl px-3 py-2.5 text-xs font-bold ${
                            i === 0
                              ? 'bg-edu-sun text-edu-ink'
                              : 'bg-white/10 text-white/90'
                          }`}
                        >
                          {tag}
                        </div>
                      )
                    )}
                  </div>
                )}

                {activeProduct.id === 'bundling-all-in' && (
                  <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
                    {[
                      { name: 'Excel dari 0', sub: 'Kelas + Latihan' },
                      { name: 'Template Bisnis', sub: 'Laporan Otomatis' },
                      { name: 'CV & Karier', sub: 'Berkas + Interview' },
                    ].map((mod) => (
                      <div
                        key={mod.name}
                        className="rounded-xl border border-edu-sun/35 bg-edu-sun/15 px-3.5 py-2.5"
                      >
                        <p className="text-xs font-bold text-edu-sun">{mod.name}</p>
                        <p className="mt-0.5 text-[11px] text-white/80">{mod.sub}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Details + Highlights */}
              <div className="mt-7">
                <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  {activeProduct.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-white/80">
                  {activeProduct.subtitle}
                </p>

                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {activeProduct.highlights?.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-xs sm:text-[13px] text-white/90"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-edu-sun text-edu-ink">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Bottom Action Bar */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
                  <div className="flex flex-wrap gap-6">
                    {meta.stats.map((st) => (
                      <div key={st.label}>
                        <p className="text-[10px] uppercase tracking-wider text-white/55">
                          {st.label}
                        </p>
                        <p className="text-xs font-bold text-white">{st.value}</p>
                      </div>
                    ))}
                  </div>

                  <a
                    href={activeProduct.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      if (onCheckoutProduct) {
                        e.preventDefault();
                        onCheckoutProduct(activeProduct);
                      }
                    }}
                    className="group inline-flex items-center justify-center gap-2 rounded-full bg-edu-sun px-7 py-3.5 text-sm font-bold text-edu-ink shadow-sun transition-all hover:bg-edu-sun-hover hover:-translate-y-0.5"
                  >
                    <span>{activeProduct.bundle ? 'Pesan Bundling' : 'Akses Sekarang'}</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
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
