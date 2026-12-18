import { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { PRODUCTS } from '../data/eduwikanData';
import { assetUrl } from '../utils/assetUrl';
import { CheckoutReminderModal } from './CheckoutReminderModal';

const PURCHASABLE_PRODUCTS = PRODUCTS.slice(0, 4);

export function LoginPage({ onBackHome, onLoginSuccess }) {
  const [view, setView] = useState('login'); // 'login' | 'register'
  const [checkoutProduct, setCheckoutProduct] = useState(null);

  const handleGoogleLogin = () => {
    if (onLoginSuccess) {
      onLoginSuccess();
    }
  };

  return (
    <>
      <div className="min-h-screen w-full bg-[#061129] text-white flex flex-col lg:grid lg:grid-cols-2">
        {/* Left Pane — Google-Only Auth */}
        <div className="flex min-h-screen flex-col justify-between px-6 py-7 sm:px-12 lg:px-14">
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-4">
            <a
              href="/"
              onClick={(e) => {
                if (onBackHome) {
                  e.preventDefault();
                  onBackHome();
                }
              }}
              className="flex items-center gap-2.5 group"
              aria-label="Kembali ke beranda Eduwikan.id"
            >
              <img
                src={assetUrl('images/logo.svg')}
                alt="Logo Eduwikan.id"
                className="h-7 w-auto object-contain"
              />
              <span className="text-lg font-bold tracking-tight text-white">
                Eduwikan<span className="text-edu-sun">.id</span>
              </span>
            </a>

            <div className="flex items-center gap-2.5 text-xs">
              <span className="hidden text-white/55 sm:inline">
                {view === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setView(view === 'login' ? 'register' : 'login');
                }}
                className="rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-semibold text-white transition-all hover:border-edu-sun/60 hover:text-edu-sun"
              >
                {view === 'login' ? 'Daftar' : 'Masuk'}
              </button>
            </div>
          </div>

          {/* Center Content */}
          <div className="mx-auto my-10 w-full max-w-[390px]">
            {view === 'login' ? (
              <div key="login" className="animate-fade-slide">
                <div className="text-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-edu-sun/15 px-3 py-1 text-[11px] font-bold text-edu-sun">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Member Area Eduwikan.id</span>
                  </span>
                  <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-[28px]">
                    Masuk ke Akun Anda
                  </h1>
                  <p className="mt-2.5 text-xs leading-relaxed text-white/65 sm:text-sm">
                    Masuk praktis hanya dengan satu klik menggunakan akun{' '}
                    <strong className="font-semibold text-white">Gmail</strong> yang kamu pakai saat
                    checkout produk.
                  </p>
                </div>

                {/* Sole Login Method: Login with Google */}
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-edu-ink shadow-glow transition-all hover:bg-edu-sun hover:-translate-y-0.5"
                >
                  <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M12 5.04c1.64 0 3.12.56 4.28 1.66l3.2-3.2C17.54 1.68 14.96.6 12 .6 7.34.6 3.34 3.28 1.4 7.18l3.73 2.9C6.02 7.42 8.76 5.04 12 5.04Z"
                    />
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.85-.08-1.68-.22-2.47H12v4.67h6.44a5.51 5.51 0 0 1-2.39 3.61l3.7 2.87c2.16-2 3.74-4.94 3.74-8.68Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.13 14.92A6.96 6.96 0 0 1 4.76 12c0-1.02.18-2 .37-2.92L1.4 6.18A11.4 11.4 0 0 0 .2 12c0 1.86.44 3.62 1.2 5.18l3.73-2.26Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23.4c3.24 0 5.96-1.07 7.95-2.91l-3.7-2.87c-1.07.72-2.44 1.14-4.25 1.14-3.24 0-5.98-2.18-6.96-5.12l-3.73 2.26C3.34 20.72 7.34 23.4 12 23.4Z"
                    />
                  </svg>
                  <span>Login with Google</span>
                </button>

                {/* Gmail Checkout Tip Box */}
                <div className="mt-6 rounded-2xl border border-white/12 bg-white/[0.04] p-4">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-edu-sun/15 text-edu-sun">
                      <Mail className="h-4 w-4" />
                    </span>
                    <div className="text-xs leading-relaxed text-white/70">
                      <p className="font-semibold text-white">
                        Gunakan Gmail yang sama dengan checkout
                      </p>
                      <p className="mt-1">
                        Contoh: <span className="font-semibold text-edu-sun">eduwikan@gmail.com</span>.
                        Setelah membeli produk menggunakan Gmail tersebut, kamu bisa langsung login
                        dan mengakses seluruh materimu.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Purchase requirement reminder */}
                <p className="mt-6 text-center text-[11px] leading-relaxed text-white/55">
                  Belum membeli produk Eduwikan? Untuk mendaftar akun, beli minimal 1 produk terlebih
                  dahulu.{' '}
                  <button
                    type="button"
                    onClick={() => setView('register')}
                    className="font-semibold text-edu-sun hover:underline"
                  >
                    Lihat pilihan produk
                  </button>
                </p>
              </div>
            ) : (
              /* Purchase-Required Register Gate */
              <div key="register" className="animate-fade-slide">
                <button
                  type="button"
                  onClick={() => setView('login')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/65 hover:text-edu-sun transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Kembali ke Login</span>
                </button>

                <div className="mt-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-edu-sun/15 px-3 py-1 text-[11px] font-bold text-edu-sun">
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span>Syarat Pendaftaran Akun</span>
                  </span>
                  <h1 className="mt-3 text-2xl font-bold tracking-tight">
                    Beli Minimal 1 Produk Eduwikan
                  </h1>
                  <p className="mt-2 text-xs leading-relaxed text-white/65 sm:text-sm">
                    Pendaftaran akun otomatis aktif untuk pembeli minimal satu produk Eduwikan. Pilih
                    produk di bawah dan masukkan alamat{' '}
                    <strong className="font-semibold text-edu-sun">Gmail</strong> saat checkout:
                  </p>
                </div>

                <div className="mt-5 space-y-2.5">
                  {PURCHASABLE_PRODUCTS.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => setCheckoutProduct(product)}
                      className={`group flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all ${
                        product.bundle
                          ? 'border-edu-sun/45 bg-edu-sun/10 hover:bg-edu-sun/18'
                          : 'border-white/12 bg-white/[0.04] hover:border-white/30 hover:bg-white/[0.08]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-white truncate">
                            {product.title}
                          </p>
                          {product.featured && (
                            <span className="rounded-full bg-edu-sun px-2 py-0.5 text-[9px] font-extrabold text-edu-ink">
                              LARIS
                            </span>
                          )}
                          {product.bundle && (
                            <span className="rounded-full bg-edu-sun px-2 py-0.5 text-[9px] font-extrabold text-edu-ink">
                              BUNDLING
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-white/55 truncate">
                          {product.subtitle}
                        </p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-edu-sun transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  ))}
                </div>

                <div className="mt-5 rounded-xl border border-white/12 bg-white/[0.03] p-4">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-edu-sun" />
                    <div>
                      <p className="text-xs font-semibold text-white">
                        Sudah membeli salah satu produk dengan Gmail?
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-white/60">
                        Jika akun Gmail kamu belum terhubung, konfirmasi bukti transaksi ke admin
                        kami untuk aktivasi cepat.
                      </p>
                      <a
                        href="https://wa.me/6285182402358?text=Halo%20Admin%20Eduwikan%2C%20saya%20sudah%20membeli%20produk%20Eduwikan%20dan%20ingin%20aktivasi%20login%20Gmail."
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-2 rounded-lg bg-edu-sun px-3.5 py-2 text-xs font-bold text-edu-ink transition-colors hover:bg-edu-sun-hover"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Konfirmasi Gmail via WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Bar */}
          <div className="flex items-center justify-between text-xs text-white/45">
            <span>&copy; 2026 Eduwikan.id</span>
            <a
              href="/"
              onClick={(e) => {
                if (onBackHome) {
                  e.preventDefault();
                  onBackHome();
                }
              }}
              className="inline-flex items-center gap-1.5 text-white/65 hover:text-edu-sun transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Beranda</span>
            </a>
          </div>
        </div>

        {/* Right Pane — Bright Luminous Ocean-Blue + Sun-Yellow Abstract Gradient Canvas */}
        <div className="hidden lg:block p-4">
          <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-[#0C2152]">
            {/* Base vibrant Ocean -> Sun Gold -> Warm Cream luminous sweep */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(145deg, #091B45 0%, #163774 32%, #2B62C9 56%, #FAC70B 82%, #FFF9DF 100%)',
              }}
            />
            {/* Radiant Sun Yellow upper-mid & bottom-right bloom */}
            <div
              className="animate-blob-morph absolute -bottom-24 -right-16 h-[560px] w-[560px] rounded-full opacity-95 blur-[65px]"
              style={{
                background:
                  'radial-gradient(circle, #FFFDF2 0%, #FAC70B 45%, rgba(250, 199, 11, 0.25) 75%, rgba(22, 55, 116, 0) 100%)',
              }}
            />
            {/* Warm Golden Glow weaving into Royal Blue */}
            <div
              className="animate-float-slow absolute top-1/4 left-1/4 h-[380px] w-[380px] rounded-full opacity-70 blur-[85px]"
              style={{
                background:
                  'radial-gradient(circle, rgba(250, 199, 11, 0.72) 0%, rgba(43, 98, 201, 0.55) 48%, rgba(11, 31, 71, 0) 80%)',
              }}
            />
            {/* Soft top-left Ocean highlight */}
            <div
              className="animate-float-reverse absolute -top-20 -left-16 h-[340px] w-[340px] rounded-full opacity-60 blur-[90px]"
              style={{
                background: 'radial-gradient(circle, #3875E0 0%, rgba(11, 31, 71, 0) 75%)',
              }}
            />

            {/* Clean Bottom Caption */}
            <div className="absolute bottom-8 left-8 right-8 flex items-center justify-between text-xs font-semibold text-edu-ink/85">
              <span>Belajar Excel &bull; Keuangan Bisnis &bull; Persiapan Karier</span>
              <span className="rounded-full bg-edu-ocean-deep/12 px-3.5 py-1 font-bold text-edu-ocean-deep backdrop-blur-sm">
                Google Sign-In
              </span>
            </div>
          </div>
        </div>
      </div>

      <CheckoutReminderModal
        product={checkoutProduct}
        onClose={() => setCheckoutProduct(null)}
      />
    </>
  );
}
