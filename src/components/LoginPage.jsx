import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Loader2, Mail, ShoppingBag } from 'lucide-react';
import { BrandLogo, GoogleIcon, LOGO_SRC } from '../app/shared';
const HIGHLIGHTS = [
  'Belajar Excel dari 0 sampai Pivot Table',
  'Template keuangan & bisnis yang udah otomatis',
  'CV ATS, contekan interview, dan Job Tracker',
];

/**
 * Login is Google-only; there is no register page. The first Google sign-in
 * creates the account. Coming from a landing "Beli" button (?buy=<id>), the
 * member lands on the dashboard with the billing popup already open.
 */
export function LoginPage({ onBackHome, onLoginSuccess, onSeeProducts, buyProductId }) {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    if (buyProductId)
      fetch('/api/products')
        .then((r) => r.json())
        .then((rows) => {
          if (Array.isArray(rows)) setProducts(rows);
        })
        .catch(() => {});
  }, [buyProductId]);
  const buyProduct = buyProductId && products.find((p) => p.id === buyProductId);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await onLoginSuccess();
    } catch {
      setError('Login Google gagal. Silakan coba lagi.');
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white font-sans text-ew-ink">
      {/* Left brand panel */}
      <aside
        className="relative hidden w-[49%] flex-col justify-between overflow-hidden bg-ew-navy p-12 text-white lg:flex"
        style={{
          backgroundImage: 'radial-gradient(ellipse at 85% 0%, rgba(255,255,255,0.12), transparent 50%)',
        }}
      >
        <span className="pointer-events-none absolute -bottom-24 -left-24 h-[360px] w-[360px] rounded-full bg-white/[0.05]" />
        <button
          type="button"
          onClick={onBackHome}
          className="relative self-start"
          aria-label="Kembali ke beranda"
        >
          <BrandLogo />
        </button>
        <div className="relative">
          <img src={LOGO_SRC} alt="" className="h-28 w-28 rounded-full shadow-2xl ring-4 ring-ew-yellow/30" />
          <h1 className="mt-8 max-w-[460px] text-4xl font-extrabold leading-tight tracking-tight">
            Upgrade Your Skills, <span className="text-ew-yellow">Upgrade Your Career.</span>
          </h1>
          <ul className="mt-8 space-y-4">
            {HIGHLIGHTS.map((t) => (
              <li key={t} className="flex items-center gap-3 text-lg text-white/85">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-ew-yellow" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/55">© Eduwikan</p>
      </aside>

      {/* Right: sign in */}
      <main className="flex flex-1 flex-col px-6 py-6 sm:px-12">
        <div className="flex items-center justify-between lg:justify-end">
          <button type="button" onClick={onBackHome} className="lg:hidden" aria-label="Kembali ke beranda">
            <BrandLogo dark size="h-9 w-9" />
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ew-muted transition-colors hover:text-ew-ink"
          >
            <ArrowLeft className="h-4 w-4" /> Beranda
          </button>
        </div>

        <div className="mx-auto flex w-full max-w-[448px] flex-1 flex-col justify-center py-12">
          {buyProduct ? (
            <>
              <h2 className="text-[34px] font-extrabold tracking-tight">Satu langkah lagi!</h2>
              <p className="mt-2 text-lg text-ew-muted">
                Login pakai Google dulu, abis itu halaman pembayaran langsung muncul.
              </p>
              <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-ew-line p-4">
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-ew-ink">
                    {buyProduct.emoji} {buyProduct.title}
                  </span>
                  <span className="text-sm text-ew-muted">Sekali bayar, akses selamanya</span>
                </span>
                <span className="shrink-0 text-lg font-extrabold text-ew-ink">
                  Rp{buyProduct.price.toLocaleString('id-ID')}
                </span>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-[34px] font-extrabold tracking-tight">Hai, welcome back!</h2>
              <p className="mt-2 text-lg text-ew-muted">Login dulu yuk, lanjutin persiapan kariermu.</p>
            </>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="mt-10 flex w-full items-center justify-center gap-3 rounded-2xl bg-ew-navy px-5 py-4 text-base font-bold text-white shadow-lg shadow-ew-navy/20 transition-all hover:-translate-y-0.5 hover:bg-ew-navy-deep disabled:translate-y-0 disabled:opacity-80"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white">
                <GoogleIcon className="h-4 w-4" />
              </span>
            )}
            {loading ? 'Menghubungkan ke Google...' : 'Login with Google'}
          </button>

          <div className="mt-6 flex gap-3 rounded-2xl border border-ew-line bg-ew-bg p-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ew-yellow text-ew-ink">
              <Mail className="h-4 w-4" />
            </span>
            <p className="text-sm leading-relaxed text-ew-muted">
              <span className="font-bold text-ew-ink">Cukup satu akun Google.</span> Nggak perlu daftar atau
              bikin password. Semua produk yang kamu beli tersimpan di akun ini.
            </p>
          </div>

          <p className="mt-8 text-center text-sm text-ew-muted">
            {error && (
              <span role="alert" className="block text-red-700">
                {error}
              </span>
            )}
            Dengan masuk, kamu menyetujui{' '}
            <a href="/terms-of-service" className="underline">
              Syarat Layanan
            </a>{' '}
            dan telah membaca{' '}
            <a href="/privacy-policy" className="underline">
              Kebijakan Privasi
            </a>
            .<br />
            Belum punya akun? Langsung login pakai Google, akunmu dibuat otomatis.{' '}
            <button
              type="button"
              onClick={onSeeProducts}
              className="inline-flex items-center gap-1 font-bold text-ew-ink hover:underline"
            >
              <ShoppingBag className="h-3.5 w-3.5" /> Lihat produk
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
