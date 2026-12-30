import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  Lock,
  LogIn,
  MessagesSquare,
  ReceiptText,
  ShoppingBag,
  Users,
  Video,
} from 'lucide-react';
import { linkProps } from '../../router';
import { INSTAGRAM_URL, PAYMENT_STATUS, formatRupiah } from '../../data/appData';
import { useMember } from './memberStore';
import { Card, PageTitle } from './ui';
import { StudyArt } from './StudyArt';
import { ACCESS_ICON, accessPath } from './AccessPages';

function Cover({ items }) {
  const type = ['career', 'interactive', 'video', 'template', 'quiz', 'pdf'].find((type) =>
    items.some((item) => item.type === type),
  );
  const Icon = ACCESS_ICON[type] || BookOpen;
  const color =
    type === 'career'
      ? 'bg-ew-yellow text-ew-navy'
      : type === 'video'
        ? 'bg-ew-navy text-ew-yellow'
        : 'bg-ew-navy-soft text-ew-navy';
  return (
    <div
      aria-hidden="true"
      className={`relative grid h-[68px] w-[62px] shrink-0 place-items-center overflow-hidden rounded-xl sm:h-[86px] sm:w-[78px] ${color}`}
    >
      <span className="absolute -right-3 -top-7 h-20 w-20 rounded-full border border-current opacity-20" />
      <span className="absolute -bottom-8 -left-5 h-20 w-20 rounded-full border border-current opacity-20" />
      <Icon size={30} strokeWidth={1.7} />
    </div>
  );
}

function Library({ catalog = false }) {
  const { owned, products, access, openBilling, canPay } = useMember();
  const [filter, setFilter] = useState('all');
  const visible = products.filter((p) => filter === 'all' || owned.includes(p.id));
  return (
    <section className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold tracking-tight">
          {catalog ? 'Katalog produk' : 'Koleksi belajar'}
        </h2>
        <div className="flex gap-1 rounded-xl bg-ew-navy-soft p-1 text-xs font-semibold">
          {[
            ['all', 'Semua'],
            ['owned', 'Milik saya'],
          ].map(([key, label]) => (
            <button
              type="button"
              key={key}
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={`rounded-lg px-3 py-2 ${filter === key ? 'bg-white shadow-sm' : 'text-ew-muted'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="library divide-y divide-ew-line overflow-hidden rounded-[20px] border border-ew-line bg-white">
        {visible.map((product) => {
          const has = owned.includes(product.id);
          const items = product.accessIds.map((id) => access.find((a) => a.id === id)).filter(Boolean);
          const to = '/dashboard/p/' + product.id;
          const sell = canPay && product.ready;
          return (
            <article
              key={product.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-5 hover:bg-ew-bg/40 sm:p-5"
            >
              <a
                {...linkProps(to)}
                className="flex min-w-0 flex-[1_1_245px] items-center gap-3.5 rounded-xl sm:gap-5"
              >
                <Cover items={items} />
                <div className="min-w-0">
                  <h3 className="break-words text-base font-extrabold leading-snug tracking-tight sm:text-[17px]">
                    {product.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ew-muted">
                    {product.tagline}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-medium text-ew-muted">
                    <BookOpen size={14} />
                    {items.length} materi
                    {has ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-ew-navy">
                        <CheckCircle2 size={14} />
                        Aktif
                      </span>
                    ) : (
                      <Lock size={12} aria-label="Terkunci" />
                    )}
                  </div>
                </div>
              </a>
              {has ? (
                <a
                  {...linkProps(to)}
                  className="ml-auto inline-flex items-center gap-2 rounded-xl bg-ew-navy px-4 py-2.5 text-sm font-bold text-white"
                >
                  Buka <ChevronRight size={15} />
                </a>
              ) : (
                <div className="ml-auto flex items-center gap-3 sm:flex-col sm:items-end sm:gap-2">
                  <span className="font-extrabold tracking-tight">{formatRupiah(product.price)}</span>
                  {sell ? (
                    <button
                      onClick={() => openBilling(product)}
                      className="flex items-center gap-2 rounded-xl bg-ew-yellow px-4 py-2.5 text-[13px] font-bold hover:bg-ew-yellow-hover"
                    >
                      <ShoppingBag size={15} />
                      Beli
                    </button>
                  ) : (
                    <a
                      {...linkProps(to)}
                      className="inline-flex items-center rounded-lg bg-ew-navy-soft px-3 py-2 text-sm font-bold text-ew-navy"
                    >
                      Lihat isi
                    </a>
                  )}
                </div>
              )}
            </article>
          );
        })}
        {!visible.length && (
          <div className="p-7 text-center">
            <p className="text-sm text-ew-muted">
              {filter === 'all' ? 'Belum ada produk di katalog.' : 'Kamu belum memiliki produk.'}
            </p>
            {filter !== 'all' && (
              <button className="mt-4 font-bold underline" onClick={() => setFilter('all')}>
                Lihat semua produk
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function RecentActivity() {
  const { activities } = useMember();
  return (
    <section className="min-w-0">
      <h2 className="mb-4 flex h-10 items-center gap-2 text-xl font-extrabold tracking-tight">
        Aktivitas terakhir
      </h2>
      <div className="rounded-[20px] border border-ew-line bg-white p-5">
        {!activities.length && <p className="text-sm text-ew-muted">Belum ada aktivitas.</p>}
        {activities.slice(0, 5).map((a) => {
          const Icon = { login: LogIn, download: FileText, pembelian: ReceiptText }[a.type] || Clock3;
          return (
            <div key={a.id} className="group relative flex items-start gap-3 pb-5 last:pb-0">
              <div className="absolute bottom-0 left-4 top-8 w-px bg-ew-line group-last:hidden" />
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ew-bg text-ew-navy">
                <Icon size={15} />
              </span>
              <div className="min-w-0 pt-1">
                <p className="break-words text-[13px] font-semibold leading-snug">{a.text}</p>
                <time className="mt-1 block text-xs text-ew-muted">{a.time}</time>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function BerandaPage() {
  const { member, owned, products, access, unlocked, orders, openBilling } = useMember();
  const first = access.find((item) => unlocked.has(item.id));
  const pending = orders.find((o) => o.status === 'pending' && products.some((p) => p.id === o.productId));
  const product = pending && products.find((p) => p.id === pending.productId);
  return (
    <div className="space-y-7">
      <section
        className="relative isolate flex min-h-[200px] items-center overflow-hidden rounded-[22px] bg-ew-navy px-6 py-7 text-white sm:min-h-[222px] sm:px-9"
        style={{ backgroundImage: 'radial-gradient(ellipse at 90% 110%,#147382,transparent 55%),linear-gradient(110deg,#0a2148,#184789)' }}
      >
        <StudyArt />
        <div className="relative min-w-0 sm:w-[56%]">
          <h1 className="break-words text-[28px] font-extrabold leading-tight tracking-tight sm:text-[34px]">
            Halo, {member.firstName}!
          </h1>
          <p className="mt-2.5 max-w-[30em] text-sm leading-relaxed text-white/80 sm:text-[15px]">
            {first
              ? `Kamu punya akses ke ${unlocked.size} materi dari ${owned.length} produk.`
              : 'Pilih materi untuk mengembangkan keterampilan kerja dan mempersiapkan kariermu.'}
          </p>
          <a
            {...linkProps(first ? accessPath(first) : '/dashboard/produk')}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-ew-yellow px-4 py-3 text-sm font-bold text-ew-ink hover:bg-ew-yellow-hover max-sm:mb-0"
          >
            {first ? 'Buka materi' : 'Jelajahi produk'}
            <ArrowRight size={16} />
          </a>
        </div>
      </section>
      {product && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
          <span>
            Menunggu pembayaran · <strong>{product.title}</strong>
          </span>
          <button onClick={() => openBilling(product)} className="font-bold underline">
            Lanjutkan pembayaran
          </button>
        </div>
      )}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(265px,30%)]">
        <Library />
        <RecentActivity />
      </div>
    </div>
  );
}

export function ProdukPage() {
  const { openBilling, orders, products, member } = useMember();
  const payments = orders.filter((o) => o.buyerEmail === member.email);
  return (
    <>
      <PageTitle
        title="Produk & Pembelian"
        subtitle="Lihat isi produk, kelola akses, dan periksa riwayat pembayaran."
      />
      <Library catalog />
      <Card className="mt-6 overflow-hidden">
        <h2 className="flex items-center gap-2.5 border-b border-ew-line px-6 py-4 text-lg font-bold text-ew-ink">
          <ReceiptText className="h-5 w-5" /> Riwayat Pembayaran
        </h2>
        <ul className="divide-y divide-ew-line">
          {payments.length === 0 && (
            <li className="px-6 py-8 text-center text-ew-muted">Belum ada pembayaran.</li>
          )}
          {payments.map((pay) => {
            const product = products.find((p) => p.id === pay.productId) || {
              emoji: '📦',
              short: 'Produk dihapus',
              title: 'Produk dihapus',
            };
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
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${status.className}`}>
                    {status.label}
                  </span>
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
    [
      Video,
      'Kelas live bareng mentor',
      'Belajar Excel, akuntansi, dan persiapan karier langsung lewat Zoom.',
    ],
    [MessagesSquare, 'Tanya jawab langsung', 'Bingung? Tanya pas kelas, langsung dijawab.'],
    [Users, 'Belajar bareng teman', 'Kelas kecil biar lebih fokus dan nggak sungkan nanya.'],
  ];
  return (
    <>
      <section
        className="rounded-3xl bg-ew-navy px-6 py-14 text-center text-white sm:py-16"
        style={{
          backgroundImage: 'radial-gradient(ellipse at 100% 100%, rgba(255,255,255,0.09), transparent 50%)',
        }}
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-ew-yellow px-4 py-1.5 text-sm font-extrabold tracking-wide text-ew-ink">
          <CalendarClock className="h-4 w-4" /> COMING SOON
        </span>
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight">Kelas Interaktif</h1>
        <p className="mx-auto mt-4 max-w-[500px] text-lg text-white/75">
          Lagi kami siapin nih! Nanti kamu bisa ikut kelas live bareng mentor Eduwikan. Pantau terus ya, info
          jadwalnya bakal kami umumin.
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
