import { ArrowUpRight, Sparkles } from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';

const HERO_AVATARS = [
  assetUrl('images/testimonial-1.png'),
  assetUrl('images/testimonial-2.png'),
  assetUrl('images/testimonial-3.png'),
];

export function V2Hero({ onOpenLogin }) {
  return (
    <section id="v2-top" className="bg-[#061129] pt-4 pb-10 sm:pt-6 sm:pb-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        {/* Rounded Architectural Hero Frame matching reference */}
        <div className="relative min-h-[540px] sm:min-h-[600px] overflow-hidden rounded-[28px] sm:rounded-[36px] border border-white/10 bg-edu-ocean-deep shadow-glow flex flex-col justify-end">
          {/* Background Video / Visual */}
          <video
            autoPlay
            muted
            loop
            playsInline
            poster={assetUrl('images/hero-learner.png')}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          >
            <source src={assetUrl('videos/hero-bg.mp4')} type="video/mp4" />
          </video>

          {/* Dark Ocean Architectural Scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(6,17,41,0.28) 0%, rgba(6,17,41,0.45) 45%, rgba(6,17,41,0.92) 86%, rgba(6,17,41,0.98) 100%)',
            }}
          />

          {/* Bottom Content Row */}
          <div className="relative z-10 flex flex-col gap-6 p-6 sm:p-10 lg:flex-row lg:items-end lg:justify-between lg:p-12">
            {/* Bottom-Left Main Headline + Avatar Stack + CTA */}
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex -space-x-2">
                  {HERO_AVATARS.map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt="Member Eduwikan.id"
                      className="h-7 w-7 rounded-full border-2 border-[#061129] object-cover object-top"
                    />
                  ))}
                </div>
                <span className="text-xs font-semibold text-edu-sun">
                  Sekali Bayar &bull; Akses Selamanya
                </span>
              </div>

              <h1 className="mt-4 text-3xl font-extrabold uppercase leading-[1.08] tracking-tight text-white sm:text-5xl">
                Platform Skill Praktis
                <span className="mt-1 block text-edu-sun">
                  &ldquo;Eduwikan.id&rdquo;
                </span>
              </h1>

              <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                <p className="max-w-md text-xs leading-relaxed text-white/80 sm:text-sm">
                  Belajar Excel dari nol, rapikan keuangan usaha dengan template otomatis, hingga
                  siapkan berkas kerja profesional dalam satu tempat.
                </p>

                <div className="flex items-center gap-3 shrink-0">
                  <a
                    href="#v2-produk"
                    className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-xs font-bold text-edu-ink shadow-sm transition-all hover:bg-edu-sun hover:-translate-y-0.5"
                  >
                    Lihat Produk
                  </a>
                  <a
                    href="/login"
                    onClick={(e) => {
                      if (onOpenLogin) {
                        e.preventDefault();
                        onOpenLogin();
                      }
                    }}
                    className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-5 py-3 text-xs font-semibold text-white backdrop-blur-md transition-all hover:border-edu-sun hover:text-edu-sun md:hidden"
                  >
                    Login
                  </a>
                </div>
              </div>
            </div>

            {/* Bottom-Right Floating Glass Pill matching reference */}
            <a
              href="#v2-produk"
              className="group inline-flex items-center gap-3 self-start rounded-full border border-white/20 bg-edu-ocean-deep/75 px-4 py-2.5 text-white backdrop-blur-xl transition-all hover:border-edu-sun lg:self-end"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-edu-sun text-edu-ink">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="text-xs font-semibold pr-1">
                Bundling Semua Produk Eduwikan
              </span>
              <ArrowUpRight className="h-4 w-4 text-edu-sun transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
