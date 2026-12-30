import { ArrowLeft, Lock, ShoppingBag } from 'lucide-react';
import { linkProps } from '../../router';
import { formatRupiah } from '../../data/appData';
import { useMember } from './memberStore';

export function PageTitle({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-[28px] font-extrabold tracking-tight text-ew-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-ew-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function BackLink({ to, label }) {
  return (
    <a {...linkProps(to)} className="inline-flex items-center gap-2 text-[15px] font-medium text-ew-muted hover:text-ew-ink">
      <ArrowLeft className="h-4 w-4" /> {label}
    </a>
  );
}

export function Card({ className = '', children }) {
  return <div className={`rounded-2xl border border-ew-line bg-white shadow-[0_1px_2px_rgba(9,31,66,0.04)] ${className}`}>{children}</div>;
}

export function YellowButton({ children, className = '', ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-ew-yellow px-5 py-3 text-[15px] font-bold text-ew-ink shadow-sm transition-colors hover:bg-ew-yellow-hover ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/** Yellow strip shown above every page of a product the member hasn't bought. */
export function LockedBanner({ product }) {
  const { openBilling, canPay } = useMember();
  const available = canPay && product.ready;
  return (
    <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex items-center gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ew-yellow text-ew-ink">
          <Lock className="h-5 w-5" />
        </span>
        <div>
          <p className="font-bold text-ew-ink">{product.title} masih kekunci</p>
          <p className="text-sm text-ew-muted">
            {available ? 'Beli sekali untuk membuka semua materi di akun ini.' : 'Pembelian belum tersedia.'}
          </p>
        </div>
      </div>
      {available && <button
        type="button"
        onClick={() => openBilling(product)}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-ew-navy px-5 py-3 text-[15px] font-bold text-white hover:bg-ew-navy-deep"
      >
        <ShoppingBag className="h-4 w-4" /> Beli {formatRupiah(product.price)}
      </button>}
    </div>
  );
}

/** Replaces page content when the member doesn't own the product. */
export function LockedPanel({ product }) {
  const { openBilling, canPay } = useMember();
  const available = canPay && product.ready;
  return (
    <div className="rounded-2xl border border-dashed border-ew-line bg-white px-6 py-14 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-ew-navy text-ew-yellow">
        <Lock className="h-6 w-6" />
      </span>
      <p className="mt-5 text-xl font-bold text-ew-ink">Bagian ini buat pemilik {product.title}</p>
      <p className="mx-auto mt-2 max-w-[440px] text-ew-muted">
        {available ? 'Akses terbuka otomatis setelah pembayaran terverifikasi.' : 'Cek produk lain yang tersedia di katalog.'}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {available && <YellowButton onClick={() => openBilling(product)}>
          <ShoppingBag className="h-4 w-4" /> Beli {formatRupiah(product.price)}
        </YellowButton>}
        <a {...linkProps('/dashboard/produk')} className="rounded-xl border border-ew-line px-5 py-3 text-[15px] font-semibold text-ew-ink hover:bg-ew-bg">
          Lihat Semua Produk
        </a>
      </div>
    </div>
  );
}
