import { useState } from 'react';
import { ArrowUpRight, Play, X } from 'lucide-react';
import { buyProduct, catalogMessage } from '../../components/useCatalog';
import { formatRupiah } from '../../data/appData';
import { BUNDLE } from '../../data/eduwikanData';
import { linkProps } from '../../router';
import { assetUrl } from '../../utils/assetUrl';

export function V2ServicesBento({ products }) {
  const [videoOpen, setVideoOpen] = useState(false);
  const count = products?.length || 1;

  return (
    <section
      id="v2-produk"
      className="scroll-mt-20 bg-[#061129] py-16 text-white sm:py-24"
    >
      <div id="produk" className="mx-auto max-w-6xl scroll-mt-24 px-4 sm:px-8">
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

        {/* Product grid between two photos */}
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {/* Cell 1: Photo */}
          <div className="h-[235px] overflow-hidden md:h-auto md:min-h-[235px] rounded-[22px] border border-white/10">
            <img
              src={assetUrl('images/feature-workspace.png')}
              alt="Belajar Excel dan bisnis dari ruang kerja nyaman"
              className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
            />
          </div>

          {products?.length ? (
            products.map((product) => (
              <article
                key={product.id}
                className="flex min-h-[235px] min-w-0 flex-col justify-between gap-5 rounded-[22px] border border-white/10 bg-gradient-to-br from-[#0D214D] to-[#081635] p-6"
              >
                <div>
                  <h3 className="break-words text-base font-bold text-white">{product.title}</h3>
                  <p className="mt-2 line-clamp-4 break-words text-sm leading-relaxed text-white/75">{product.tagline}</p>
                </div>
                <div>
                  <p className="text-xl font-extrabold text-edu-sun">{formatRupiah(product.price)}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                    <button
                      type="button"
                      onClick={() => buyProduct(product)}
                      aria-label={'Beli ' + product.title}
                      className="inline-flex min-h-11 items-center rounded-full bg-edu-sun px-5 text-sm font-bold text-edu-ink transition-colors hover:bg-edu-sun-hover"
                    >
                      {product.available ? 'Beli sekarang' : 'Lihat di dashboard'}
                    </button>
                    <a
                      {...linkProps('/' + product.slug)}
                      aria-label={'Lihat detail ' + product.title}
                      className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
                    >
                      Lihat detail
                    </a>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <p role="status" className="flex min-h-[235px] items-center justify-center rounded-[22px] border border-white/10 p-6 text-center">
              {catalogMessage(products)}
            </p>
          )}

          {/* Cell 5: Product 4 (Bundling All-in-One) */}
          <div className="flex min-h-[235px] gap-5 flex-col justify-between rounded-[22px] border border-edu-sun/35 bg-gradient-to-br from-[#132E6B] to-[#0B1F47] p-6">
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
            <a
              href={BUNDLE.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-1.5 rounded-full bg-edu-sun min-h-11 px-4 py-2 text-sm font-bold text-edu-ink shadow-sun transition-colors hover:bg-edu-sun-hover"
            >
              <span>Tanya paket bundling</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* The photo only fills space left in the last row. */}
          {count % 3 !== 1 && (
            <div className={`h-[235px] overflow-hidden rounded-[22px] border border-white/10 md:h-auto md:min-h-[235px] ${count % 3 === 2 ? 'md:col-span-2' : ''}`}>
              <img
                src={assetUrl('images/bento-student.png')}
                alt="Pembelajar Eduwikan siap praktik"
                className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-105"
              />
            </div>
          )}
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
