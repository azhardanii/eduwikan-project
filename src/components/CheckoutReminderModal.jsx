import { useEffect } from 'react';
import { ArrowUpRight, CheckCircle2, Mail, X } from 'lucide-react';

export function CheckoutReminderModal({ product, onClose }) {
  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-gmail-title"
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-edu-ocean-deep/75 backdrop-blur-md transition-opacity"
      />

      {/* Modal Panel */}
      <div className="animate-fade-slide relative z-10 w-full max-w-md overflow-hidden rounded-3xl bg-white p-6 text-edu-ink shadow-glow sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup popup"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-edu-ocean-soft/70 text-edu-ink/70 transition-colors hover:bg-edu-ocean-soft hover:text-edu-ink"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-edu-sun text-edu-ink shadow-sun">
            <Mail className="h-5 w-5" />
          </span>
          <div>
            <span className="inline-block rounded-full bg-edu-ocean-soft px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-edu-ocean">
              Sebelum Checkout
            </span>
            <p className="mt-0.5 text-xs font-bold text-edu-ink/80 truncate max-w-[230px]">
              {product.title}
            </p>
          </div>
        </div>

        <h2
          id="checkout-gmail-title"
          className="mt-5 text-xl font-bold tracking-tight text-edu-ink sm:text-2xl"
        >
          Gunakan Akun Gmail Saat Checkout
        </h2>

        <p className="mt-2.5 text-xs leading-relaxed text-edu-slate sm:text-sm">
          Karena akses login Member Area Eduwikan hanya menggunakan{' '}
          <strong className="font-semibold text-edu-ink">Login with Google</strong>, pastikan kamu
          mengisi alamat Gmail aktif pada halaman checkout agar proses masuk nanti lebih mudah dan
          nyaman.
        </p>

        {/* Example Gmail Box */}
        <div className="mt-4 rounded-2xl border border-edu-ocean/15 bg-edu-ocean-soft/60 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-edu-ocean">
            Contoh penulisan email yang disarankan:
          </p>
          <div className="mt-2 inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-edu-sun" />
            <code className="text-sm font-bold text-edu-ink">
              eduwikan<span className="text-edu-ocean">@gmail.com</span>
            </code>
          </div>
        </div>

        {/* Matching Login Reminder */}
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-edu-sun/15 px-4 py-3 text-xs leading-relaxed text-edu-ink">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-edu-ocean" />
          <span>
            Pastikan nanti kamu{' '}
            <strong className="font-bold">login dengan akun Gmail yang sama</strong> seperti yang
            ditulis di halaman checkout agar produkmu dapat langsung diakses.
          </span>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-edu-ocean/20 px-5 py-2.5 text-xs font-semibold text-edu-ink transition-colors hover:bg-edu-ocean-soft/50"
          >
            Batal
          </button>
          <a
            href={product.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-edu-sun px-6 py-3 text-xs font-bold text-edu-ink shadow-sun transition-all hover:bg-edu-sun-hover hover:-translate-y-0.5 sm:text-sm"
          >
            <span>Mengerti, Lanjut ke Checkout</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
