import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Lock,
  MessagesSquare,
  ReceiptText,
  ShoppingBag,
  Users,
  Video,
} from 'lucide-react';
import { linkProps } from '../../router';
import {
  INSTAGRAM_URL,

  PAYMENT_STATUS,
  formatRupiah,
} from '../../data/appData';
import { useMember } from './memberStore';
import { Card, PageTitle } from './ui';

const TOP_ACCENT = ['bg-emerald-500', 'bg-sky-500', 'bg-ew-yellow', 'bg-violet-500'];

function ProductCard({ product, owned, index }) {
  const { openBilling,canPay } = useMember();
  return (
    <article
      className={`relative flex flex-col overflow-hidden rounded-3xl bg-white p-6 pt-7 ${
        owned ? 'border-[1.5px] border-ew-navy' : 'border border-ew-line shadow-sm'
      }`}
    >
      <span className={`absolute inset-x-0 top-0 h-1.5 ${TOP_ACCENT[index % TOP_ACCENT.length]}`} />
      <div className="flex items-start justify-between">
        <span className="text-4xl" aria-hidden="true">{product.emoji}</span>
        {owned ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" /> Udah kamu punya
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-ew-bg px-2.5 py-1 text-xs font-semibold text-ew-muted">
            <Lock className="h-3.5 w-3.5" /> Kekunci
          </span>
        )}
      </div>
      <h2 className="mt-4 text-xl font-bold leading-snug text-ew-ink">{product.title}</h2>
      <p className="mt-1.5 text-ew-muted">{product.tagline}</p>
      <ul className="mt-4 space-y-1.5">
        {product.features.map((f) => (
          <li key={f} className={`flex gap-2.5 text-[15px] ${owned ? 'text-ew-ink' : 'text-ew-muted'}`}>
            <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${owned ? 'text-emerald-600' : 'text-ew-line'}`} />
            {f}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-6">
        {owned ? (
          <a
            {...linkProps(`/dashboard/p/${product.id}`)}
            className="flex items-center justify-center gap-2 rounded-xl bg-ew-navy py-3 font-semibold text-white hover:bg-ew-navy-deep"
          >
            Buka {product.short} <ArrowRight className="h-4 w-4" />
          </a>
        ) : (
          <>
            <p className="mb-4 text-[26px] font-extrabold text-ew-ink">
              {formatRupiah(product.price)} <span className="text-sm font-medium text-ew-muted">sekali bayar</span>
            </p>
            <button
              type="button"
              disabled={!canPay||!product.ready} onClick={() => openBilling(product)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-ew-yellow py-3 font-bold text-ew-ink hover:bg-ew-yellow-hover"
            >
              <ShoppingBag className="h-4 w-4" /> {canPay&&product.ready?'Beli Sekarang':'Belum tersedia'}
            </button>
          </>
        )}
      </div>
    </article>
  );
}

function ProductGrid() {
  const { owned, products } = useMember();
  const visible = products.filter((p) => p.sellOnline || owned.includes(p.id));
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {visible.map((p, i) => (
        <ProductCard key={p.id} product={p} owned={owned.includes(p.id)} index={i} />
      ))}
    </div>
  );
}

export function BerandaPage() {
  const { member, owned, products,activities } = useMember();
  return (
    <>
      <PageTitle
        title={`Halo, ${member.firstName} 👋`}
        subtitle={`Kamu punya ${owned.length} dari ${products.length} produk Eduwikan. Yuk lanjut belajar!`}
      />
      <ProductGrid />
      <Card className="mt-6 p-6">
        <h2 className="text-lg font-bold text-ew-ink">Aktivitas Terakhir</h2>
        <ul className="mt-4 grid gap-x-10 gap-y-4 md:grid-cols-2">
          {activities.map((a) => (
            <li key={a.id} className="flex gap-3">
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-ew-muted" />
              <span>
                <span className="block text-[15px] text-ew-ink">{a.text}</span>
                <span className="text-xs text-ew-muted">{a.time}</span>
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}

export function ProdukPage() {
  const { openBilling, orders, products, member } = useMember();
  const payments = orders.filter((o) => o.buyerEmail === member.email);
  return (
    <>
      <PageTitle
        title="Produk & Pembelian"
        subtitle="Produk yang udah kamu punya, produk yang masih kekunci, dan riwayat pembayaranmu."
      />
      <ProductGrid />
      <Card className="mt-6 overflow-hidden">
        <h2 className="flex items-center gap-2.5 border-b border-ew-line px-6 py-4 text-lg font-bold text-ew-ink">
          <ReceiptText className="h-5 w-5" /> Riwayat Pembayaran
        </h2>
        <ul className="divide-y divide-ew-line">
          {payments.length === 0 && <li className="px-6 py-8 text-center text-ew-muted">Belum ada pembayaran.</li>}
          {payments.map((pay) => {
            const product = products.find((p) => p.id === pay.productId) || { emoji: '📦', short: 'Produk dihapus', title: 'Produk dihapus' };
            const status = PAYMENT_STATUS[pay.status];
            return (
              <li key={pay.id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
                <div>
                  <p className="text-lg font-semibold text-ew-ink">
                    {product.emoji} {product.short} · {formatRupiah(pay.amount)}
                  </p>
                  <p className="text-sm text-ew-muted">
                    {pay.date}
                    {pay.method && ` · ${pay.method}`}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}>{status.label}</span>
                  {pay.status === 'pending' && product.id && (
                    <button
                      type="button"
                      onClick={() => openBilling(product)}
                      className="inline-flex items-center gap-1.5 font-semibold text-ew-ink hover:underline"
                    >
                      Bayar <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
      <p className="mt-4 text-sm text-ew-muted">
        Setelah pembayaran lunas, produknya otomatis kebuka di akun ini.
      </p>
    </>
  );
}

export function KelasInteraktifPage() {
  const perks = [
    [Video, 'Kelas live bareng mentor', 'Belajar Excel, akuntansi, dan persiapan karier langsung lewat Zoom.'],
    [MessagesSquare, 'Tanya jawab langsung', 'Bingung? Tanya pas kelas, langsung dijawab.'],
    [Users, 'Belajar bareng teman', 'Kelas kecil biar lebih fokus dan nggak sungkan nanya.'],
  ];
  return (
    <>
      <section
        className="rounded-3xl bg-ew-navy px-6 py-14 text-center text-white sm:py-16"
        style={{ backgroundImage: 'radial-gradient(ellipse at 100% 100%, rgba(255,255,255,0.09), transparent 50%)' }}
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-ew-yellow px-4 py-1.5 text-sm font-extrabold tracking-wide text-ew-ink">
          <CalendarClock className="h-4 w-4" /> COMING SOON
        </span>
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight">Kelas Interaktif</h1>
        <p className="mx-auto mt-4 max-w-[500px] text-lg text-white/75">
          Lagi kami siapin nih! Nanti kamu bisa ikut kelas live bareng mentor Eduwikan. Pantau terus ya,
          info jadwalnya bakal kami umumin.
        </p>
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex rounded-xl border border-white/25 px-5 py-3 font-semibold hover:bg-white/10"
        >
          Follow @eduwikan.id biar nggak ketinggalan
        </a>
      </section>
      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {perks.map(([Icon, title, text]) => (
          <Card key={title} className="p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-ew-bg text-ew-ink">
              <Icon className="h-5 w-5" />
            </span>
            <h2 className="mt-5 text-lg font-bold text-ew-ink">{title}</h2>
            <p className="mt-1.5 text-ew-muted">{text}</p>
          </Card>
        ))}
      </div>
    </>
  );
}
