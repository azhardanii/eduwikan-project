import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Loader2, Mail, ShoppingBag } from 'lucide-react';
import { BrandLogo, GoogleIcon, LOGO_SRC } from '../app/shared';

const HIGHLIGHTS = [
  'Belajar Excel dari 0 sampai Pivot Table',
  'Template keuangan & bisnis yang udah otomatis',
  'CV ATS, contekan interview, dan Job Tracker',
];

/**
 * Login is Google-only. There is no register page: an account is created
 * automatically when someone completes a purchase with their Gmail address
 * (Mayar checkout webhook), so this page only signs existing buyers in.
 */
export function LoginPage({ onBackHome, onLoginSuccess, onSeeProducts }) {
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = () => {
    // TODO: replace with the real Google Sign-In (Firebase Auth / GIS) call.
    setLoading(true);
    setTimeout(() => onLoginSuccess?.(), 600);
  };

  return (
    <div className="flex min-h-screen bg-white font-sans text-ew-ink">
      {/* Left brand panel */}
      <aside
        className="relative hidden w-[49%] flex-col justify-between overflow-hidden bg-ew-navy p-12 text-white lg:flex"
        style={{ backgroundImage: 'radial-gradient(ellipse at 85% 0%, rgba(255,255,255,0.12), transparent 50%)' }}
      >
        <span className="pointer-events-none absolute -bottom-24 -left-24 h-[360px] w-[360px] rounded-full bg-white/[0.05]" />
        <button type="button" onClick={onBackHome} className="relative self-start" aria-label="Kembali ke beranda">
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
          <h2 className="text-[34px] font-extrabold tracking-tight">Hai, welcome back!</h2>
          <p className="mt-2 text-lg text-ew-muted">Login dulu yuk, lanjutin persiapan kariermu.</p>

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
              <span className="font-bold text-ew-ink">Pakai Gmail yang sama dengan saat checkout.</span>{' '}
              Produk yang udah kamu beli otomatis muncul di akunmu.
            </p>
          </div>

          <p className="mt-8 text-center text-sm text-ew-muted">
            Belum punya akun? Akun dibuat otomatis setelah kamu membeli produk.{' '}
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
