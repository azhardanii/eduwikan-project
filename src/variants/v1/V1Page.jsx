import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Calculator,
  CheckCircle2,
  ChevronDown,
  FileText,
  GraduationCap,
  HandCoins,
  Instagram,
  CreditCard,
  KeyRound,
  Mail,
  Menu,
  MessageSquareText,
  Play,
  Repeat,
  Rocket,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  Table2,
  UserRound,
  Users,
  Video,
  X,
} from 'lucide-react';
import { linkProps, navigate } from '../../router';
import { Reveal } from '../../components/Reveal';
import {
  CONTACT_EMAIL,
  INSTAGRAM_URL,
  TIKTOK_URL,
  WHATSAPP_DISPLAY,
  ADMIN_WHATSAPP,
  formatRupiah,
} from '../../data/appData';
import { BrandLogo, LOGO_SRC } from '../../app/shared';
import { AppMockup } from './AppMockup';

const NAV_LINKS = [
  { href: '#beranda', label: 'Beranda' },
  { href: '#produk', label: 'Produk' },
  { href: '#fitur', label: 'Fitur' },
  { href: '#tentang', label: 'Tentang Kami' },
  { href: '#faq', label: 'FAQ' },
];

const PRODUCT_ICONS = { excel: Table2, accounting: Calculator, career: Briefcase };

function Eyebrow({ children, light = false }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${
        light ? 'bg-white/10 text-ew-yellow' : 'bg-ew-navy text-ew-yellow'
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-ew-yellow" />
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */

/** Landing sections are on the home page, so product pages link there first. */
const sectionLink = (href, home) => (home ? linkProps(home + href) : { href });

// Members go straight to the payment popup. Everyone else signs in first and then lands there.
export const buyProduct = (product) =>
  navigate(product.available ? '/login?buy=' + encodeURIComponent(product.id) : '/dashboard/p/' + product.id);

export function Navbar({ onOpenLogin, home = '' }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-6">
      <nav className="mx-auto flex max-w-[1280px] items-center justify-between rounded-[28px] border border-white/10 bg-[#13315f]/80 px-4 py-2.5 shadow-lg backdrop-blur-xl sm:px-5">
        <a {...(home ? linkProps(home) : { href: '#beranda' })} aria-label="Eduwikan beranda">
          <BrandLogo size="h-9 w-9 sm:h-10 sm:w-10" />
        </a>
        <ul className="hidden items-center gap-8 text-[15px] font-medium text-white/85 lg:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a {...sectionLink(l.href, home)} className="transition-colors hover:text-ew-yellow">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="hidden items-center gap-6 lg:flex">
          <button
            type="button"
            onClick={onOpenLogin}
            className="text-[15px] font-medium text-white transition-colors hover:text-ew-yellow"
          >
            Login
          </button>
          <a
            {...sectionLink('#produk', home)}
            className="rounded-full bg-ew-yellow px-5 py-2.5 text-[15px] font-bold text-ew-ink transition-colors hover:bg-ew-yellow-hover"
          >
            Mulai Sekarang
          </a>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={open}
          className="flex h-10 w-10 items-center justify-center rounded-full text-white lg:hidden"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>
      {open && (
        <div className="animate-fade-slide mx-auto mt-2 max-w-[1280px] rounded-3xl border border-white/10 bg-[#13315f]/95 p-4 backdrop-blur-xl lg:hidden">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              {...sectionLink(l.href, home)}
              onClickCapture={() => setOpen(false)}
              className="block rounded-xl px-3 py-3 font-medium text-white/90 hover:bg-white/10"
            >
              {l.label}
            </a>
          ))}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onOpenLogin}
              className="rounded-full border border-white/25 py-3 font-semibold text-white"
            >
              Login
            </button>
            <a
              {...sectionLink('#produk', home)}
              onClickCapture={() => setOpen(false)}
              className="rounded-full bg-ew-yellow py-3 text-center font-bold text-ew-ink"
            >
              Mulai Sekarang
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

/* ------------------------------------------------------------------ */

function Hero() {
  const chips = [
    [Table2, 'Excel'],
    [Calculator, 'Accounting'],
    [Briefcase, 'Career'],
    [Video, 'Kelas Interaktif (soon)'],
    [HandCoins, 'Affiliate'],
  ];
  return (
    <section
      id="beranda"
      className="relative overflow-hidden bg-ew-navy pb-16 pt-32 text-white sm:pt-40 lg:pb-28"
      style={{
        backgroundImage:
          'radial-gradient(ellipse at 80% 0%, rgba(255,255,255,0.10), transparent 55%), linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
        backgroundSize: 'auto, 56px 56px, 56px 56px',
      }}
    >
      <div className="mx-auto grid max-w-[1216px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.05fr]">
        <div>
          <Eyebrow light>Upgrade Your Skills, Upgrade Your Career</Eyebrow>
          <h1 className="mt-6 text-[44px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-[64px] xl:text-[72px]">
            Skill Naik,
            <br />
            <span className="text-ew-yellow sm:whitespace-nowrap">Karier Ikut Naik.</span>
          </h1>
          <p className="mt-6 max-w-[540px] text-lg leading-relaxed text-white/80 sm:text-xl">
            Belajar Excel dari nol, akuntansi dan template laporan keuangan, sampai persiapan CV dan
            interview. Semuanya ada di 1 aplikasi, pakai bahasa santai, dan aksesnya buat kamu
            selamanya.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#produk"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-ew-yellow px-7 py-4 text-base font-bold text-ew-ink transition-transform hover:-translate-y-0.5"
            >
              Lihat 3 Produknya <ArrowRight className="h-5 w-5" />
            </a>
            <a
              href="#preview"
              className="inline-flex items-center justify-center rounded-2xl border border-white/25 px-7 py-4 text-base font-semibold text-white transition-colors hover:bg-white/10"
            >
              Lihat Isi Aplikasi
            </a>
          </div>
          <div className="mt-10 flex flex-wrap gap-2.5">
            {chips.map(([Icon, label]) => (
              <span
                key={label}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.08] px-4 py-2.5 text-[15px] font-medium"
              >
                <Icon className="h-4 w-4 text-ew-yellow" />
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[580px] lg:mt-4">
          <div className="absolute -left-6 -top-14 hidden w-[230px] -rotate-6 rounded-2xl bg-white p-5 text-ew-ink shadow-2xl sm:block" aria-hidden="true">
            <div className="flex items-start justify-between">
              <div className="mt-2 h-2 w-28 rounded-full bg-ew-navy" />
              <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">ATS<br />92%</span>
            </div>
            <div className="mt-1.5 h-1.5 w-20 rounded-full bg-ew-navy-soft" />
            {['RINGKASAN', 'PENGALAMAN', 'SKILL'].map((t) => (
              <p key={t} className="mt-7 text-[10px] font-bold tracking-wide">{t}</p>
            ))}
          </div>
          <AppMockup className="relative sm:ml-20 sm:mt-6" />
          <div className="absolute -bottom-6 right-0 flex rotate-2 items-center gap-3 rounded-2xl bg-ew-yellow px-4 py-3 text-ew-ink shadow-xl sm:-right-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ew-navy text-ew-yellow">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-xs">Progress naik!</span>
              <span className="text-sm font-extrabold">Modul VLOOKUP selesai</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Marquee() {
  const items = ['VLOOKUP & Pivot', 'Template Laporan Keuangan', 'Jurnal Otomatis', 'CV ATS', 'Cover Letter', '100+ Pertanyaan Interview'];
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden bg-ew-yellow py-4 text-ew-ink">
      <div className="animate-marquee">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-12 pr-12 text-lg font-extrabold tracking-tight sm:text-xl">
            <Sparkles className="h-5 w-5" />
            <span className="whitespace-nowrap">{t}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function ProductsSection() {
  const [products, setProducts] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/products', { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Catalog unavailable');
        return res.json();
      })
      .then(setProducts)
      .catch(() => {
        if (!controller.signal.aborted) setProducts(false);
      });
    return () => controller.abort();
  }, []);
  if (!products) return (
    <p id="produk" role="status" className="py-16 text-center">
      {products === null ? 'Memuat produk…' : 'Katalog belum bisa dimuat. Coba muat ulang halaman.'}
    </p>
  );
  return <ProductList products={products} />;
}

function ProductList({ products }) {
  const styles = [
    { card: 'bg-ew-navy text-white', brand: 'text-ew-yellow', muted: 'text-white/70', icon: 'bg-ew-yellow text-ew-ink', check: 'text-ew-yellow', btn: 'bg-ew-yellow text-ew-ink hover:bg-ew-yellow-hover', sub: 'text-white/55' },
    { card: 'border border-ew-line bg-ew-bg text-ew-ink', brand: 'text-ew-muted', muted: 'text-ew-muted', icon: 'bg-ew-navy text-ew-yellow', check: 'text-ew-ink', btn: 'bg-ew-navy text-white hover:bg-ew-navy-deep', sub: 'text-ew-muted' },
    { card: 'bg-ew-yellow text-ew-ink', brand: 'text-ew-ink/60', muted: 'text-ew-ink/65', icon: 'bg-ew-navy text-ew-yellow', check: 'text-ew-ink', btn: 'bg-ew-navy text-white hover:bg-ew-navy-deep', sub: 'text-ew-ink/55' },
  ];
  return (
    <section id="produk" className="scroll-mt-24 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-[1216px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <Eyebrow>Produk Eduwikan</Eyebrow>
            <h2 className="mt-5 text-4xl font-extrabold tracking-[-0.03em] text-ew-ink sm:text-5xl">
              Pilih yang Kamu Butuhin
              <br className="hidden sm:block" /> Sekarang
            </h2>
          </div>
          <p className="max-w-[390px] text-lg leading-relaxed text-ew-muted">
            Beli satu-satu sesuai kebutuhan. Semua bisa diakses dari satu akun, dan produk yang udah
            dibayar langsung kebuka.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {products.map((p, i) => {
            const s = styles[i % styles.length];
            const Icon = PRODUCT_ICONS[p.id] || ShoppingBag;
            return (
              <Reveal key={p.id} delay={i * 90}>
                <article className={`relative flex h-full flex-col rounded-[28px] p-8 sm:p-9 ${s.card}`}>
                  {i === 0 && (
                    <span className="absolute right-6 top-6 rounded-full bg-ew-yellow px-3 py-1 text-xs font-bold text-ew-ink">
                      Eduwikan
                    </span>
                  )}
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${s.icon}`}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <p className={`mt-8 text-sm font-semibold ${s.brand}`}>{p.brand}</p>
                  <h3 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight">{p.title}</h3>
                  <p className={`mt-2 ${s.muted}`}>{p.tagline}</p>
                  <ul className="mt-6 space-y-2.5">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-3 text-[15px]">
                        <CheckCircle2 className={`mt-0.5 h-5 w-5 shrink-0 ${s.check}`} />
                        <span className={i === 0 ? 'text-white/90' : ''}>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-10">
                    <p className="text-3xl font-extrabold tracking-tight">
                      {formatRupiah(p.price)}{' '}
                      <span className={`text-sm font-medium ${s.sub}`}>sekali bayar</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => buyProduct(p)}
                      className={`mt-5 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-bold transition-colors ${s.btn}`}
                    >
                      <ShoppingBag className="h-5 w-5" /> {p.available?'Mulai Sekarang':'Lihat di dashboard'}
                    </button>
                    <a
                      {...linkProps('/' + p.slug)}
                      aria-label={'Lihat detail ' + p.title}
                      className="mt-2 flex min-h-11 items-center justify-center font-semibold underline underline-offset-4"
                    >
                      Lihat detail
                    </a>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-6 text-center text-sm text-ew-muted">
          Login pakai Google, lalu bayar pakai QRIS, transfer bank (Virtual Account), atau e-wallet
          langsung di halaman yang sama. Produknya kebuka begitu pembayaran lunas.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function ProblemSection() {
  const problems = [
    ['Kerjaan Excel masih manual dan lama.', 'Rekap data seharian, padahal harusnya bisa 10 menit pakai rumus.'],
    ['Nggak paham VLOOKUP, Pivot, dan rumus lainnya.', 'Tiap ada tes Excel pas interview, langsung deg-degan.'],
    ['Keuangan usaha campur aduk sama uang pribadi.', 'Jualan rame, tapi pas dicek kok nggak ada untungnya?'],
    ['CV nggak pernah lolos screening.', 'Udah apply puluhan lowongan, yang manggil interview nol.'],
    ['Blank pas ditanya HR atau user.', 'Pas ditanya "ceritakan tentang dirimu", langsung bingung mulai dari mana.'],
  ];
  return (
    <section className="bg-white pb-24">
      <div className="mx-auto max-w-[1216px] px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <Eyebrow>Kenapa Eduwikan</Eyebrow>
            <h2 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] text-ew-ink sm:text-[52px]">
              Skill Kerja Masih Kurang, Tapi Bingung Mulai Belajar dari Mana?
            </h2>
            <p className="mt-5 max-w-[440px] text-lg leading-relaxed text-ew-muted">
              Tenang, kamu nggak sendirian. Ini masalah yang paling sering dialami anak muda,
              karyawan baru, dan pelaku usaha.
            </p>
          </div>
          <div className="space-y-3">
            {problems.map(([title, quote], i) => (
              <Reveal key={title} delay={i * 60}>
                <div className="flex gap-5 rounded-3xl border border-ew-line bg-ew-bg/50 px-6 py-5">
                  <span className="text-3xl font-extrabold text-ew-line">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <p className="text-lg font-bold text-ew-ink">{title}</p>
                    <p className="mt-1 text-ew-muted">“{quote}”</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-14 grid items-center gap-8 overflow-hidden rounded-[32px] bg-ew-navy p-8 text-white sm:p-12 lg:grid-cols-[1.1fr_1fr]"
          style={{ backgroundImage: 'radial-gradient(ellipse at 100% 50%, rgba(255,211,42,0.18), transparent 50%)' }}>
          <p className="text-3xl font-extrabold leading-tight tracking-tight sm:text-[40px]">
            Eduwikan bantu kamu upgrade skill yang{' '}
            <span className="text-ew-yellow">beneran kepake</span> di dunia kerja dan usaha.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {['Excel dari nol + video', 'Akuntansi & template laporan', 'CV ATS & 100+ soal interview', 'Semua dalam 1 aplikasi'].map((t) => (
              <span key={t} className="flex items-center gap-3 rounded-2xl bg-white/10 px-5 py-4 text-[15px] font-medium">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-ew-yellow" /> {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function CheckList({ items, iconClass, cols = 1 }) {
  return (
    <ul className={`grid gap-x-8 gap-y-2 ${cols === 2 ? 'sm:grid-cols-2' : ''}`}>
      {items.map((t) => (
        <li key={t} className="flex items-center gap-3 text-[15px]">
          <CheckCircle2 className={`h-5 w-5 shrink-0 ${iconClass}`} /> {t}
        </li>
      ))}
    </ul>
  );
}

function FeaturesSection() {
  return (
    <section id="fitur" className="scroll-mt-24 bg-ew-bg py-20 sm:py-28">
      <div className="mx-auto max-w-[1216px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <Eyebrow>Isi Aplikasi Eduwikan</Eyebrow>
            <h2 className="mt-5 max-w-[700px] text-4xl font-extrabold tracking-[-0.03em] text-ew-ink sm:text-5xl">
              Semua Fitur, Cukup dalam 1 Aplikasi
            </h2>
          </div>
          <p className="max-w-[390px] text-lg leading-relaxed text-ew-muted">
            Belajar Excel, akuntansi, sampai persiapan karier, semuanya dari satu akun. Nggak perlu
            pindah-pindah aplikasi.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <article className="relative h-full overflow-hidden rounded-[28px] bg-ew-navy p-8 text-white sm:p-9"
              style={{ backgroundImage: 'radial-gradient(ellipse at 85% 10%, rgba(255,211,42,0.16), transparent 45%)' }}>
              <div className="grid items-center gap-8 md:grid-cols-[1fr_200px]">
                <div>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ew-yellow text-ew-ink">
                    <Table2 className="h-6 w-6" />
                  </span>
                  <p className="mt-7 text-sm font-semibold text-ew-yellow">Excel & Template Admin</p>
                  <h3 className="mt-1 text-2xl font-extrabold">Jago Excel dari 0</h3>
                  <p className="mt-2 text-white/70">
                    Belajar lewat modul dan video, terus langsung praktik pakai template admin.
                  </p>
                  <div className="mt-6">
                    <CheckList
                      cols={2}
                      iconClass="text-ew-yellow"
                      items={['Modul Excel', 'Modul Admin', 'Video Excel Rumus dari 0', 'Video Excel Tes Admin', 'Template Admin', 'Ikuti Sertifikat Tes Excel']}
                    />
                  </div>
                </div>
                <div className="hidden text-center md:block">
                  <div className="rounded-2xl bg-white/10 p-3">
                    <div className="flex h-24 items-center justify-center rounded-xl bg-ew-navy-deep">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ew-yellow">
                        <Play className="h-5 w-5 fill-ew-ink text-ew-ink" />
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-white/60">Video materi langsung ditonton di web</p>
                </div>
              </div>
            </article>
          </Reveal>
          <Reveal delay={90}>
            <article className="flex h-full flex-col justify-between rounded-[28px] bg-ew-yellow p-8 text-ew-ink">
              <p className="text-sm font-semibold">Satu akun buat semuanya</p>
              <p className="my-8 text-7xl font-extrabold">3</p>
              <p className="text-lg font-bold leading-snug">
                produk belajar, beli sesuai kebutuhan, kebuka di akun yang sama
              </p>
            </article>
          </Reveal>

          <Reveal className="lg:col-span-3">
            <div className="grid gap-5 md:grid-cols-2">
              <article className="rounded-[28px] border border-ew-line bg-white p-8 sm:p-9">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ew-navy text-ew-yellow">
                  <Calculator className="h-6 w-6" />
                </span>
                <p className="mt-7 text-sm font-semibold text-ew-muted">Accounting & Template Laporan Keuangan</p>
                <h3 className="mt-1 text-2xl font-extrabold text-ew-ink">Paham Akuntansi, Laporan Rapi</h3>
                <p className="mt-2 text-ew-muted">
                  Dari jurnal sampai laporan keuangan, lengkap sama latihan dan pembahasannya.
                </p>
                <div className="mt-6 text-ew-ink">
                  <CheckList
                    iconClass="text-ew-ink"
                    items={['Modul Akuntansi Jasa', 'Modul Akuntansi Dagang', 'Modul Akuntansi Manufaktur', 'Analisis Latihan Jurnal Akuntansi Jasa', 'Analisis Latihan Akuntansi Dagang', 'Analisis Latihan Akuntansi Manufaktur', 'Template Laporan Keuangan & UMKM']}
                  />
                </div>
              </article>
              <article className="rounded-[28px] border border-ew-line bg-white p-8 sm:p-9">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ew-navy text-ew-yellow">
                  <Briefcase className="h-6 w-6" />
                </span>
                <p className="mt-7 text-sm font-semibold text-ew-muted">Berkas Lengkap Career</p>
                <h3 className="mt-1 text-2xl font-extrabold text-ew-ink">Siap Lamar Kerja</h3>
                <p className="mt-2 text-ew-muted">Semua yang kamu butuhin dari nyiapin CV sampai mantau lamaran.</p>
                <div className="mt-4 flex gap-2">
                  <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700">Applied</span>
                  <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">Interview</span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">Accepted</span>
                </div>
                <div className="mt-5 text-ew-ink">
                  <CheckList
                    iconClass="text-ew-ink"
                    items={['CV ATS Indonesia, Inggris & Magang', 'Cover Letter & Body Email Lamaran', 'Template Portfolio PPTX', '100+ Pertanyaan Interview + Jawaban', 'STAR Method & Tips Interview', 'Job Application Tracker', 'Career Checklist']}
                  />
                </div>
              </article>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-3">
            <div className="grid gap-5 md:grid-cols-2">
              <article className="relative rounded-[28px] bg-ew-navy-deep p-8 text-white sm:p-9">
                <span className="absolute right-6 top-6 rounded-full bg-ew-yellow px-3 py-1 text-xs font-extrabold tracking-wide text-ew-ink">
                  COMING SOON
                </span>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-ew-yellow">
                  <Video className="h-6 w-6" />
                </span>
                <h3 className="mt-7 text-2xl font-extrabold">Kelas Interaktif</h3>
                <p className="mt-2 text-white/70">
                  Kelas live bareng mentor, bisa tanya jawab langsung. Lagi kami siapin, pantau terus ya!
                </p>
              </article>
              <article className="rounded-[28px] border border-ew-line bg-white p-8 sm:p-9">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ew-yellow text-ew-ink">
                  <HandCoins className="h-6 w-6" />
                </span>
                <h3 className="mt-7 text-2xl font-extrabold text-ew-ink">Affiliate</h3>
                <p className="mt-2 text-ew-muted">
                  Bagiin link khusus kamu. Tiap ada yang beli lewat link itu, kamu dapet komisi.
                  Link referral ada di dashboard, saldo komisi ada di akun Mayar kamu.
                </p>
              </article>
            </div>
          </Reveal>
        </div>

        <div className="mt-10 text-center">
          <a
            href="#produk"
            className="inline-flex items-center gap-2 rounded-2xl bg-ew-navy px-7 py-4 text-base font-bold text-white transition-transform hover:-translate-y-0.5"
          >
            Pilih Produk & Lihat Isinya <ArrowRight className="h-5 w-5" />
          </a>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function PreviewSection() {
  const floats = [
    { icon: Table2, label: 'Progress belajar Excel', pos: 'left-0 top-[8%]' },
    { icon: Calculator, label: 'Modul & latihan akuntansi', pos: '-left-4 top-[45%]' },
    { icon: Play, label: 'Video materi', pos: 'left-4 bottom-[8%]' },
    { icon: FileText, label: 'Template siap pakai', pos: 'right-0 top-[8%]' },
    { icon: Briefcase, label: 'Job Tracker & interview', pos: '-right-4 top-[45%]' },
    { icon: HandCoins, label: 'Komisi affiliate', pos: 'right-4 bottom-[8%]' },
  ];
  return (
    <section
      id="preview"
      className="scroll-mt-24 overflow-hidden bg-ew-navy-deep py-20 text-white sm:py-28"
      style={{ backgroundImage: 'radial-gradient(ellipse at 50% 30%, rgba(255,255,255,0.07), transparent 55%)' }}
    >
      <div className="mx-auto max-w-[1216px] px-5 text-center sm:px-8">
        <Eyebrow light>Preview Aplikasi</Eyebrow>
        <h2 className="mx-auto mt-5 max-w-[800px] text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-[52px]">
          Satu Aplikasi Buat <span className="text-ew-yellow">Upgrade Skill &amp; Karier</span> Kamu.
        </h2>
        <div className="relative mx-auto mt-14 max-w-[1240px] px-0 lg:px-44">
          <div className="mx-auto max-w-[640px] text-left lg:[zoom:1.4]">
            <AppMockup showTemplates />
          </div>
          {floats.map(({ icon: Icon, label, pos }) => (
            <span
              key={label}
              className={`absolute hidden items-center gap-3 rounded-2xl bg-white px-4 py-3 text-[15px] font-bold text-ew-ink shadow-xl lg:flex ${pos}`}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ew-yellow">
                <Icon className="h-4 w-4" />
              </span>
              {label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function StepsSection() {
  const steps = [
    { icon: ShoppingBag, title: 'Pilih Produk', text: 'Pilih produk yang kamu butuhin, Excel, Accounting, atau Career.' },
    { icon: KeyRound, title: 'Login pakai Google', text: 'Klik Mulai Sekarang, masuk pakai akun Google. Nggak perlu daftar atau isi data.' },
    { icon: CreditCard, title: 'Bayar di Tempat', text: 'Halaman pembayaran langsung muncul. Bayar pakai QRIS, transfer, atau e-wallet.' },
    { icon: Rocket, title: 'Langsung Belajar', text: 'Begitu lunas, produknya kebuka. Belajar kapan aja dari HP atau laptop.', highlight: true },
  ];
  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-[1216px] px-5 sm:px-8">
        <Eyebrow>How It Works</Eyebrow>
        <h2 className="mt-5 max-w-[700px] text-4xl font-extrabold tracking-[-0.03em] text-ew-ink sm:text-5xl">
          Cuma 4 Langkah, Langsung Bisa Belajar
        </h2>
        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {steps.map((s, i) => (
            <li key={s.title} className="relative">
              <div className="flex items-center">
                <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${s.highlight ? 'bg-ew-yellow text-ew-ink' : 'bg-ew-navy text-ew-yellow'}`}>
                  <s.icon className="h-6 w-6" />
                </span>
                <span className="ml-2 hidden h-px flex-1 border-t-2 border-dashed border-ew-line lg:block" />
              </div>
              <p className="mt-6 text-sm font-semibold text-ew-muted">Langkah {i + 1}</p>
              <h3 className="mt-1 text-xl font-extrabold text-ew-ink">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-ew-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function AboutSection() {
  const audiences = [
    [GraduationCap, 'Mahasiswa', 'outline'],
    [GraduationCap, 'Fresh Graduate', 'navy'],
    [Search, 'Job Seekers', 'outline'],
    [Briefcase, 'Admin & Staf Kantor', 'yellow'],
    [Store, 'Pelaku UMKM', 'outline'],
    [Repeat, 'Career Switchers', 'outline'],
    [Users, 'Freelancer', 'outline'],
  ];
  const tone = {
    outline: 'border border-ew-line bg-white text-ew-ink',
    navy: 'bg-ew-navy text-white',
    yellow: 'bg-ew-yellow text-ew-ink',
  };
  return (
    <section id="tentang" className="scroll-mt-24 bg-ew-bg py-20 sm:py-28">
      <div className="mx-auto grid max-w-[1216px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-2">
        <div>
          <Eyebrow>Tentang Kami</Eyebrow>
          <h2 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] text-ew-ink sm:text-5xl">
            Cocok Buat Kamu yang Mau Naik Level
          </h2>
          <p className="mt-5 max-w-[520px] text-lg leading-relaxed text-ew-muted">
            Eduwikan itu tempat belajar buat anak muda Indonesia yang mau upgrade skill dan siap
            bersaing di dunia kerja. Mulai dari Excel, keuangan usaha, sampai persiapan karier,
            semuanya dijelasin pakai bahasa santai biar gampang dipraktekin.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {audiences.map(([Icon, label, t]) => (
            <span key={label} className={`inline-flex items-center gap-3 rounded-full px-6 py-4 text-lg font-bold ${tone[t]}`}>
              <Icon className={`h-5 w-5 ${t === 'navy' ? 'text-ew-yellow' : ''}`} /> {label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

const FAQS = [
  ['Apa itu Eduwikan?', 'Eduwikan adalah aplikasi belajar online berisi 3 produk: Excel & Template Admin, Accounting & Template Laporan Keuangan, dan Berkas Lengkap Career. Semuanya bisa diakses dari satu akun.'],
  ['Ada kelas live-nya nggak?', 'Kelas Interaktif bareng mentor lagi kami siapin. Info jadwalnya bakal diumumin di Instagram @eduwikan.id.'],
  ['Kalau aku beli Excel, produk lain ikut kebuka?', 'Nggak. Tiap produk dibeli terpisah, jadi kamu cuma bayar yang kamu butuhin. Produk lain tetap kelihatan di akun dan bisa dibeli kapan aja.'],
  ['Bayarnya pakai apa?', 'Bisa QRIS, transfer bank (Virtual Account), e-wallet, atau minimarket.'],
  ['Setelah bayar, berapa lama produknya kebuka?', 'Otomatis begitu pembayaran lunas, langsung di akun yang kamu pakai buat beli. Nggak perlu nunggu admin.'],
  ['Apakah aksesnya selamanya?', 'Iya, sekali bayar dan aksesnya buat kamu selamanya, termasuk update materinya.'],
  ['Apakah template bisa diedit?', 'Bisa. Semua template bisa di-download atau dibuka di Google Sheets/Docs lalu disesuaikan dengan datamu.'],
  ['Aku pemula banget, bisa ikut kelas Excel?', 'Bisa banget. Modulnya mulai dari kenalan sama sel dan kolom, pelan-pelan sampai Pivot Table.'],
  ['Apakah bisa diakses melalui HP?', 'Bisa. Tampilan aplikasinya menyesuaikan layar HP, tablet, maupun laptop.'],
  ['Gimana cara daftar akunnya?', 'Nggak perlu daftar. Klik Mulai Sekarang di produk yang kamu mau, login pakai Google, dan akunmu langsung jadi.'],
  ['Bisa dapet uang dari Eduwikan?', 'Bisa lewat program Affiliate. Daftar dari menu Affiliate di dashboard member, bagiin link referralmu, dan dapetin komisi dari tiap pembelian lewat link itu.'],
  ['Login pakai apa? Perlu password?', 'Nggak perlu password. Login cukup pakai akun Google, dan semua produk yang kamu beli tersimpan di akun itu.'],
];

function FaqSection() {
  const [open, setOpen] = useState(null);
  return (
    <section id="faq" className="scroll-mt-24 bg-white py-20 sm:py-28">
      <div className="mx-auto grid max-w-[1216px] gap-12 px-5 sm:px-8 lg:grid-cols-[0.75fr_1.15fr]">
        <div>
          <Eyebrow>FAQ</Eyebrow>
          <h2 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] text-ew-ink sm:text-5xl">
            Masih Ada yang Bikin Penasaran?
          </h2>
          <div className="mt-8 rounded-3xl bg-ew-bg p-6">
            <p className="font-bold text-ew-ink">Pertanyaanmu belum kejawab?</p>
            <p className="mt-1 text-sm text-ew-muted">Kirim aja ke kami, nanti dibalas secepatnya.</p>
            <a href={`https://wa.me/${ADMIN_WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="mt-2 flex min-h-11 items-center gap-2 text-sm font-semibold text-ew-ink hover:underline">
              <MessageSquareText className="h-4 w-4" /> WhatsApp {WHATSAPP_DISPLAY}
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="flex min-h-11 items-center gap-2 text-sm font-semibold text-ew-ink hover:underline">
              <Mail className="h-4 w-4" /> {CONTACT_EMAIL}
            </a>
          </div>
        </div>
        <div className="border-t border-ew-line">
          {FAQS.map(([question, answer], i) => {
            const isOpen = open === i;
            return (
              <div key={question} className="border-b border-ew-line">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 py-6 text-left text-lg font-bold text-ew-ink"
                >
                  {question}
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ew-bg">
                    <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </span>
                </button>
                {isOpen && <p className="animate-fade-slide -mt-2 pb-6 pr-12 leading-relaxed text-ew-muted">{answer}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function CtaSection() {
  return (
    <section className="relative overflow-hidden bg-ew-yellow py-24 text-center text-ew-ink sm:py-32">
      <span className="pointer-events-none absolute -right-24 -top-24 h-[300px] w-[300px] rounded-full border-[48px] border-black/[0.04]" />
      <span className="pointer-events-none absolute -bottom-40 -left-24 h-[340px] w-[340px] rounded-full border-[48px] border-black/[0.04]" />
      <div className="relative mx-auto max-w-[1000px] px-5">
        <img src={LOGO_SRC} alt="" className="mx-auto h-20 w-20 rounded-full shadow-lg" />
        <h2 className="mt-8 text-5xl font-extrabold leading-[1] tracking-[-0.04em] sm:text-7xl">
          Upgrade Your Skills, Upgrade Your Career.
        </h2>
        <p className="mx-auto mt-6 max-w-[580px] text-lg text-ew-ink/75">
          Jangan tunggu sampai kesempatan datang. Mulai upgrade skill hari ini bareng Eduwikan.
        </p>
        <a
          href="#produk"
          className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-ew-navy px-8 py-4 text-base font-bold text-white shadow-xl transition-transform hover:-translate-y-0.5"
        >
          Pilih Produk Sekarang <ArrowRight className="h-5 w-5" />
        </a>
      </div>
    </section>
  );
}

export function Footer({ onOpenLogin, home = '' }) {
  return (
    <footer className="relative overflow-hidden bg-ew-navy-deep text-white">
      <div className="mx-auto grid max-w-[1216px] gap-10 px-5 pb-10 pt-14 sm:px-8 md:grid-cols-[1.6fr_0.7fr_0.9fr]">
        <div>
          <BrandLogo />
          <p className="mt-5 max-w-[380px] leading-relaxed text-white/70">
            Upgrade Your Skills, Upgrade Your Career. Belajar Excel, keuangan, dan persiapan karier
            pakai bahasa santai.
          </p>
        </div>
        <div>
          <p className="font-bold">Navigasi</p>
          <ul className="mt-3 text-white/70 md:mt-4 md:space-y-2.5">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a {...sectionLink(l.href, home)} className="flex items-center hover:text-ew-yellow max-md:min-h-11">{l.label}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-bold">Kontak</p>
          <ul className="mt-3 text-white/70 md:mt-4 md:space-y-2.5">
            <li><a href={`mailto:${CONTACT_EMAIL}`} className="flex items-center gap-2.5 hover:text-ew-yellow max-md:min-h-11"><Mail className="h-4 w-4" />{CONTACT_EMAIL}</a></li>
            <li><a href={`https://wa.me/${ADMIN_WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-ew-yellow max-md:min-h-11"><MessageSquareText className="h-4 w-4" />WhatsApp {WHATSAPP_DISPLAY}</a></li>
            <li><a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-ew-yellow max-md:min-h-11"><Instagram className="h-4 w-4" />@eduwikan.id</a></li>
            <li><a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-ew-yellow max-md:min-h-11"><Sparkles className="h-4 w-4" />TikTok @eduwikan.id</a></li>
            <li className="pt-1">
              <button type="button" onClick={onOpenLogin} className="flex items-center gap-2.5 hover:text-ew-yellow max-md:min-h-11">
                <UserRound className="h-4 w-4" />Login Member
              </button>
            </li>
            <li>
              <button type="button" onClick={onOpenLogin} className="flex items-center gap-2.5 hover:text-ew-yellow max-md:min-h-11">
                <HandCoins className="h-4 w-4" />Jadi Affiliate
              </button>
            </li>
          </ul>
        </div>
      </div>
      <p aria-hidden="true" className="pointer-events-none select-none text-center text-[22vw] font-extrabold leading-[0.8] tracking-tight text-white/[0.04] lg:text-[250px]">
        EDUWIKAN
      </p>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-[1216px] px-5 py-6 text-sm text-white/60 sm:px-8">
          © 2026 Eduwikan. <a href="/privacy-policy" className="ml-3 underline">Kebijakan Privasi</a> · <a href="/terms-of-service" className="underline">Syarat Layanan</a>
        </p>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */

export function V1Page({ onOpenLogin }) {
  // The browser looks for #produk before this page is drawn.
  useEffect(() => {
    if (/^#[\w-]+$/.test(location.hash)) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);
  return (
    <div className="min-h-screen bg-white font-sans text-ew-ink">
      <Navbar onOpenLogin={onOpenLogin} />
      <main className="overflow-x-clip">
        <Hero />
        <Marquee />
        <ProductsSection />
        <ProblemSection />
        <FeaturesSection />
        <PreviewSection />
        <StepsSection />
        <AboutSection />
        <FaqSection />
        <CtaSection />
      </main>
      <Footer onOpenLogin={onOpenLogin} />
    </div>
  );
}

