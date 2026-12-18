import { useState } from 'react';
import { ArrowUpRight, Play, X } from 'lucide-react';
import { PRODUCTS } from '../../data/eduwikanData';
import { assetUrl } from '../../utils/assetUrl';

export function V2ServicesBento({ onCheckoutProduct }) {
  const [videoOpen, setVideoOpen] = useState(false);

  return (
    <section
      id="v2-produk"
      className="scroll-mt-20 bg-[#061129] py-16 text-white sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        {/* Heading Row */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-4">
            <p className="text-xs font-mono text-white/45">(03)</p>
            <p className="mt-1 text-sm font-semibold text-white/85">
              Produk &amp; Layanan
            </p>
          </div>
          <div className="lg:col-span-8">
            <h2 className="text-xl font-bold uppercase leading-[1.4] tracking-tight sm:text-2xl lg:text-[28px]">
              Kami menyediakan{' '}
              <span className="inline-block rounded-md bg-edu-sun px-2.5 py-0.5 text-edu-ink">
                modul praktis lengkap
              </span>{' '}
              agar kamu belajar tanpa rasa bingung
            </h2>
          </div>
        </div>

        {/* Asymmetric 6-Cell Bento Grid */}
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {/* Cell 1: Photo */}
          <div className="h-[235px] overflow-hidden rounded-[22px] border border-white/10">
            <img
              src={assetUrl('images/feature-workspace.png')}
              alt="Belajar Excel dan bisnis dari ruang kerja nyaman"
              className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
            />
          </div>

          {/* Cell 2: Product 1 */}
          <div className="flex h-[235px] flex-col justify-between rounded-[22px] border border-white/10 bg-gradient-to-br from-[#0D214D] to-[#081635] p-6">
            <div>
              <h3 className="text-base font-bold text-white">
                Belajar Excel dari 0
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-white/65">
                Materi bertahap dari fungsi dasar, VLOOKUP, hingga studi kasus kerja admin
                sehari-hari yang langsung bisa kamu praktikkan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onCheckoutProduct?.(PRODUCTS[0])}
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-[11px] font-semibold text-white transition-colors hover:border-edu-sun hover:bg-edu-sun hover:text-edu-ink"
            >
              <span>Dapatkan Akses</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Cell 3: Product 2 */}
          <div className="flex h-[235px] flex-col justify-between rounded-[22px] border border-white/10 bg-gradient-to-br from-[#0D214D] to-[#081635] p-6">
            <div>
              <h3 className="text-base font-bold text-white">
                Template Keuangan &amp; Bisnis
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-white/65">
                Template laporan keuangan siap pakai untuk UMKM &amp; freelancer. Kamu tinggal isi
                angka, jurnal dan arus kas langsung terhitung rapi.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onCheckoutProduct?.(PRODUCTS[1])}
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-[11px] font-semibold text-white transition-colors hover:border-edu-sun hover:bg-edu-sun hover:text-edu-ink"
            >
              <span>Dapatkan Akses</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Cell 4: Product 3 */}
          <div className="flex h-[235px] flex-col justify-between rounded-[22px] border border-white/10 bg-gradient-to-br from-[#0D214D] to-[#081635] p-6">
            <div>
              <h3 className="text-base font-bold text-white">
                CV &amp; Persiapan Karier
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-white/65">
                Satu paket CV ATS-friendly, portofolio, surat lamaran, body email HR, hingga contekan
                wawancara dan job tracker.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onCheckoutProduct?.(PRODUCTS[2])}
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-[11px] font-semibold text-white transition-colors hover:border-edu-sun hover:bg-edu-sun hover:text-edu-ink"
            >
              <span>Dapatkan Akses</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Cell 5: Product 4 (Bundling All-in-One) */}
          <div className="flex h-[235px] flex-col justify-between rounded-[22px] border border-edu-sun/35 bg-gradient-to-br from-[#132E6B] to-[#0B1F47] p-6">
            <div>
              <span className="inline-block rounded-full bg-edu-sun px-2.5 py-0.5 text-[10px] font-extrabold text-edu-ink">
                HEMAT ALL-IN-ONE
              </span>
              <h3 className="mt-3 text-base font-bold text-white">
                Bundling Semua Produk Eduwikan
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                Dapatkan seluruh modul Excel, template bisnis, dan paket persiapan karier dalam satu
                paket hemat dengan akses selamanya.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onCheckoutProduct?.(PRODUCTS[3])}
              className="inline-flex w-fit items-center gap-1.5 rounded-full bg-edu-sun px-4 py-2 text-[11px] font-bold text-edu-ink shadow-sun transition-colors hover:bg-edu-sun-hover"
            >
              <span>Ambil Bundling</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Cell 6: Photo */}
          <div className="h-[235px] overflow-hidden rounded-[22px] border border-white/10">
            <img
              src={assetUrl('images/bento-student.png')}
              alt="Pembelajar Eduwikan siap praktik"
              className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-105"
            />
          </div>
        </div>

        {/* Wide Cinematic Video Banner with Full-Circle Spinning Text */}
        <div className="mt-6">
          <button
            type="button"
            onClick={() => setVideoOpen(true)}
            aria-label="Tonton preview metode belajar Eduwikan"
            className="group relative block h-[270px] sm:h-[380px] w-full overflow-hidden rounded-[26px] border border-white/12 bg-edu-ocean-deep text-left shadow-glow"
          >
            <img
              src={assetUrl('images/hero-learner.png')}
              alt="Preview metode belajar Eduwikan.id"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#061129]/45 transition-colors group-hover:bg-[#061129]/35"
            />

            {/* Full 360-Degree Circular Text + Play Trigger */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative flex h-36 w-36 items-center justify-center">
                <svg
                  viewBox="0 0 140 140"
                  className="h-full w-full animate-[spin_18s_linear_infinite]"
                  aria-hidden="true"
                >
                  <defs>
                    <path
                      id="v2-circle-text"
                      d="M 70, 70 m -50, 0 a 50,50 0 1,1 100,0 a 50,50 0 1,1 -100,0"
                    />
                  </defs>
                  <text
                    fill="#FFFFFF"
                    fontSize="8.2"
                    fontWeight="700"
                    letterSpacing="1.6"
                  >
                    <textPath
                      href="#v2-circle-text"
                      textLength="312"
                      lengthAdjust="spacing"
                    >
                      TONTON PREVIEW • EDUWIKAN.ID • BELAJAR PRAKTIS • EDUWIKAN.ID •
                    </textPath>
                  </text>
                </svg>

                <span className="absolute flex h-14 w-14 items-center justify-center rounded-full bg-white text-edu-ink shadow-glow transition-transform duration-300 group-hover:scale-110 group-hover:bg-edu-sun">
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Lightweight Video Modal */}
      {videoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[95] flex items-center justify-center p-4"
        >
          <div
            onClick={() => setVideoOpen(false)}
            className="absolute inset-0 bg-[#040B1C]/85 backdrop-blur-md"
          />
          <div className="relative z-10 w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-black shadow-glow">
            <button
              type="button"
              onClick={() => setVideoOpen(false)}
              aria-label="Tutup video"
              className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-edu-sun hover:text-edu-ink"
            >
              <X className="h-5 w-5" />
            </button>
            <video
              controls
              autoPlay
              playsInline
              poster={assetUrl('images/hero-learner.png')}
              className="w-full aspect-video"
            >
              <source src={assetUrl('videos/hero-bg.mp4')} type="video/mp4" />
            </video>
          </div>
        </div>
      )}
    </section>
  );
}
