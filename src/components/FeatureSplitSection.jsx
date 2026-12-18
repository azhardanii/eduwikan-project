import { ArrowRight, BarChart3, FileCheck2, Sparkles } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';
import { Reveal } from './Reveal';

export function FeatureSplitSection() {
  return (
    <section className="relative overflow-x-clip bg-edu-paper pt-20 pb-8 sm:pt-28 sm:pb-12">
      {/* Centered ambient sun aura safely inside section bounds */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-10 top-1/2 h-[300px] w-[300px] -translate-y-1/2 rounded-full bg-edu-sun/15 blur-[100px]"
      />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid items-center gap-16 lg:grid-cols-12">
          {/* Left Copy (alternates cleanly with the section above!) */}
          <Reveal variant="left" className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-edu-ocean-soft px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-edu-ocean">
              <Sparkles className="h-3.5 w-3.5 text-edu-ocean" />
              <span>Ritme Belajar Fleksibel</span>
            </div>

            <h2 className="mt-5 text-3xl font-bold leading-[1.18] tracking-tight text-edu-ink sm:text-[42px]">
              Belajar Caramu —
              <br />
              <span className="text-edu-ocean">Kapan Saja, Di Mana Saja</span>
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-relaxed text-edu-slate sm:text-base">
              Materi Eduwikan dirancang menyesuaikan kesibukan kerja dan usahamu.
              Dengan penjelasan santai, studi kasus nyata, dan template berumuskan otomatis,
              setiap sesi belajar langsung menghemat jam kerjamu sehari-hari.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-6 text-xs font-semibold text-edu-ink/80 sm:text-sm">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-edu-sun" />
                Video &amp; file praktik lengkap
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-edu-ocean" />
                Update materi gratis selamanya
              </span>
            </div>

            <div className="mt-9">
              <a
                href="#produk"
                className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-edu-sun px-8 py-3.5 text-sm font-bold text-edu-ink shadow-sun transition-all duration-300 hover:bg-edu-sun-hover hover:-translate-y-0.5"
              >
                <span>Jelajahi Semua Produk</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
            </div>
          </Reveal>

          {/* Right Pop-Out Transparent Cutout matching "Belajar lebih terarah" style */}
          <Reveal variant="scale" delay={120} className="lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-[320px] sm:max-w-[380px] pt-8 sm:pt-12">
              {/* Morphing Eduwikan Sun + Ocean Organic Backdrop */}
              <div
                aria-hidden="true"
                className="animate-blob-morph absolute bottom-2 left-1/2 h-[270px] w-[270px] sm:h-[335px] sm:w-[335px] -translate-x-1/2 bg-gradient-to-tl from-edu-ocean-deep via-edu-ocean to-[#2A57A8] shadow-glow"
              />
              {/* Warm Sun Halo behind subject */}
              <div
                aria-hidden="true"
                className="animate-float-slow absolute top-10 sm:top-14 left-4 h-32 w-32 sm:h-40 sm:w-40 rounded-full bg-edu-sun/90 blur-[1px]"
              />

              {/* Transparent PNG Cutout rising cleanly out of the backdrop */}
              <div className="relative z-10 mx-auto flex justify-center">
                <img
                  src={assetUrl('images/cutout-pro.png')}
                  alt="Profesional muda belajar fleksibel bersama Eduwikan.id"
                  className="w-[245px] sm:w-[315px] object-contain drop-shadow-[0_24px_32px_rgba(11,31,71,0.34)] transition-transform duration-500 hover:scale-[1.03]"
                />
              </div>

              {/* Floating Transparent Pop-Out UI Badges */}
              <div className="animate-float-reverse absolute left-0 sm:-left-6 top-24 sm:top-28 z-20 flex items-center gap-2 sm:gap-2.5 rounded-2xl bg-white/95 px-3 py-2 sm:px-4 sm:py-2.5 shadow-float backdrop-blur-md">
                <span className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-xl bg-edu-ocean text-white">
                  <BarChart3 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
                <div>
                  <p className="text-[10px] sm:text-[11px] font-bold text-edu-ink">Rumus Otomatis</p>
                  <p className="text-[9px] sm:text-[10px] font-medium text-edu-slate">Tinggal isi angka</p>
                </div>
              </div>

              <div className="animate-float-slow absolute right-0 sm:-right-6 bottom-8 sm:bottom-12 z-20 flex items-center gap-2 rounded-full bg-edu-sun px-3.5 py-2 sm:px-4 sm:py-2.5 shadow-sun">
                <FileCheck2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-edu-ink" />
                <span className="text-[11px] sm:text-xs font-bold text-edu-ink">Siap Kerja &amp; Bisnis</span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
