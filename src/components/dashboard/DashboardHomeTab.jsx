import { ArrowRight, ArrowUpRight, CheckCircle2, FolderOpen, ReceiptText } from 'lucide-react';
import { PRODUCTS } from '../../data/eduwikanData';
import {
  DUMMY_TRANSACTIONS,
  PRODUCT_DRIVE_LINKS,
  PRODUCT_IMAGES,
  formatIDR,
  getTimeGreeting,
} from '../../data/memberDummyData';

export function DashboardHomeTab({ member, onNavigateTab }) {
  const greeting = getTimeGreeting();
  const purchasedProducts = PRODUCTS.slice(0, 4).filter((p) =>
    member.unlockedProductIds.includes(p.id)
  );
  const paidTransactions = DUMMY_TRANSACTIONS.filter((t) => t.status === 'LUNAS');
  const totalSpent = paidTransactions.reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-8 animate-fade-slide">
      {/* Greeting Banner Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-edu-ocean-deep via-edu-ocean to-[#2352A8] p-6 text-white shadow-glow sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-16 h-60 w-60 rounded-full bg-edu-sun/25 blur-3xl"
        />
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <img
              src={member.avatar}
              alt={member.name}
              className="h-16 w-16 shrink-0 rounded-2xl object-cover object-top ring-2 ring-edu-sun shadow-sun"
            />
            <div>
              <p className="text-sm font-semibold text-edu-sun">
                Haii, {greeting}
              </p>
              <h1 className="mt-0.5 text-2xl font-bold tracking-tight sm:text-3xl">
                Kak {member.name}
              </h1>
              <p className="mt-1 text-xs text-white/80 sm:text-sm">
                Siap lanjut belajar dan praktik hari ini? Semua materimu tersimpan rapi di sini.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('akses')}
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-edu-sun px-5 py-2.5 text-xs font-bold text-edu-ink shadow-sun transition-all hover:bg-edu-sun-hover hover:-translate-y-0.5 sm:self-center"
          >
            <span>Lihat Semua Produk</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Access to Purchased Products */}
      <div>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-edu-ink sm:text-xl">
              Akses Cepat Produk Saya
            </h2>
            <p className="text-xs text-edu-slate">
              Klik kartu produk di bawah untuk langsung membuka materi belajarmu.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('akses')}
            className="inline-flex items-center gap-1 text-xs font-bold text-edu-ocean hover:underline"
          >
            <span>Lihat semua produk</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {purchasedProducts.map((product) => {
            const accessUrl = PRODUCT_DRIVE_LINKS[product.id];
            return (
              <a
                key={product.id}
                href={accessUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col overflow-hidden rounded-3xl border border-edu-ocean/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-float"
              >
                <div className="relative h-40 overflow-hidden bg-edu-ocean-soft">
                  <img
                    src={PRODUCT_IMAGES[product.id]}
                    alt={product.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-edu-ocean-deep/75 via-edu-ocean-deep/15 to-transparent" />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-edu-sun px-3 py-1 text-[10px] font-extrabold text-edu-ink shadow-sm">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Aktif</span>
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="text-base font-bold text-edu-ink group-hover:text-edu-ocean transition-colors">
                      {product.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-edu-slate line-clamp-2">
                      {product.subtitle}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-edu-ocean/10 pt-3 text-xs font-bold text-edu-ocean">
                    <span className="inline-flex items-center gap-1.5">
                      <FolderOpen className="h-4 w-4" />
                      <span>Buka Materi</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </div>

      {/* Transaction Summary */}
      <div className="rounded-3xl border border-edu-ocean/10 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-edu-ocean-soft text-edu-ocean">
              <ReceiptText className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-edu-ink">Ringkasan Transaksi</h2>
              <p className="text-xs text-edu-slate">
                Catatan status pembelian produkmu di Eduwikan.id.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('transaksi')}
            className="rounded-full border border-edu-ocean/20 px-4 py-1.5 text-xs font-bold text-edu-ocean transition-colors hover:bg-edu-ocean-soft"
          >
            Lihat Riwayat
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-edu-ivory p-4 border border-edu-ocean/10">
            <p className="text-xs font-medium text-edu-slate">Produk Terbuka</p>
            <p className="mt-1 text-2xl font-extrabold text-edu-ocean">
              {purchasedProducts.length} Produk
            </p>
          </div>
          <div className="rounded-2xl bg-edu-ivory p-4 border border-edu-ocean/10">
            <p className="text-xs font-medium text-edu-slate">Transaksi Lunas</p>
            <p className="mt-1 text-2xl font-extrabold text-edu-ink">
              {paidTransactions.length} Transaksi
            </p>
          </div>
          <div className="rounded-2xl bg-edu-ivory p-4 border border-edu-ocean/10">
            <p className="text-xs font-medium text-edu-slate">Total Pembelian</p>
            <p className="mt-1 text-2xl font-extrabold text-edu-ink">
              {formatIDR(totalSpent)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
