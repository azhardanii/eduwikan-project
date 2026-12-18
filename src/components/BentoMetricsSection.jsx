import { ArrowRight, CheckCircle2, Star } from 'lucide-react';
import { LEARNING_STAGES } from '../data/eduwikanData';
import { assetUrl } from '../utils/assetUrl';
import { Reveal, useInView } from './Reveal';

const AVATARS = [
  { src: assetUrl('images/testimonial-1.png'), alt: 'Rani - Pembelajar Eduwikan' },
  { src: assetUrl('images/testimonial-2.png'), alt: 'Dika - Pembelajar Eduwikan' },
  { src: assetUrl('images/testimonial-3.png'), alt: 'Maya - Pembelajar Eduwikan' },
  { src: assetUrl('images/founder-dewi.jpg'), alt: 'Dewi Malini - Founder Eduwikan' },
];

export function BentoMetricsSection() {
  const [chartRef, chartVisible] = useInView({ threshold: 0.25 });

  return (
    <section
      id="keunggulan"
      className="relative overflow-x-clip pt-10 pb-20 sm:pt-14 sm:pb-24"
      style={{
        background: 'linear-gradient(180deg, #FCFBF7 0%, #FAF6EE 100%)',
      }}
    >
      {/* Centered soft ambient wash — safely inside section bounds so edges never clip */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[380px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-edu-ocean-soft/55 blur-[110px]"
      />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        {/* Top Social Proof Intro */}
        <Reveal variant="up" className="mx-auto max-w-3xl text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-3 rounded-full bg-white/80 px-5 py-2 shadow-sm backdrop-blur-md">
            <div className="flex -space-x-2.5">
              {AVATARS.map((av, idx) => (
                <img
                  key={idx}
                  src={av.src}
                  alt={av.alt}
                  className="h-8 w-8 rounded-full border-2 border-white object-cover object-top"
                />
              ))}
            </div>
            <span className="text-xs font-semibold text-edu-ink">
              Dipercaya pembelajar &amp; UMKM Indonesia
            </span>
            <div className="flex items-center gap-0.5 text-edu-sun">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" />
              ))}
            </div>
          </div>

          <h2 className="mt-7 text-3xl font-bold leading-[1.22] tracking-tight text-edu-ink sm:text-4xl">
            Belajar lebih terarah, kerja lebih rapi,{' '}
            <span className="text-edu-ocean">tanpa pusing teori bertele-tele.</span>
          </h2>
        </Reveal>

        {/* Open Organic Pop-Out Showcase (Zero stiff boxy cards!) */}
        <div className="mt-20 grid items-center gap-14 lg:grid-cols-12">
          {/* Left: Transparent Pop-Out Subject Breaking Out Above Curved Ocean Stage */}
          <Reveal variant="scale" className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-[320px] sm:max-w-[360px] pt-10 sm:pt-14">
              {/* Organic Morphing Backdrop Shape */}
              <div
                aria-hidden="true"
                className="animate-blob-morph absolute bottom-0 left-1/2 h-[270px] w-[270px] sm:h-[330px] sm:w-[320px] -translate-x-1/2 bg-gradient-to-tr from-edu-ocean-deep via-edu-ocean to-edu-ocean-mid shadow-glow"
              />
              {/* Soft Sun Accent Glow behind subject */}
              <div
                aria-hidden="true"
                className="absolute top-12 right-4 h-28 w-28 sm:h-36 sm:w-36 rounded-full bg-edu-sun/85 blur-[2px] animate-float-reverse"
              />

              {/* True Transparent Cutout PNG popping ABOVE the backdrop */}
              <div className="relative z-10 mx-auto flex justify-center">
                <img
                  src={assetUrl('images/bento-student-cutout.png')}
                  alt="Pembelajar Eduwikan dengan catatan materi"
                  className="w-[250px] sm:w-[320px] object-contain drop-shadow-[0_24px_30px_rgba(11,31,71,0.32)] transition-transform duration-500 hover:scale-[1.03]"
                />
              </div>

              {/* Floating Transparent Pop-Out Pills breaking across edges */}
              <div className="animate-float-slow absolute left-1 sm:left-0 top-20 sm:top-24 z-20 rounded-2xl bg-white/95 px-3.5 py-2 sm:px-4 sm:py-2.5 shadow-float backdrop-blur-md">
                <p className="text-lg sm:text-xl font-extrabold text-edu-ocean leading-none">100%</p>
                <p className="mt-1 text-[10px] sm:text-[11px] font-semibold text-edu-ink">
                  Studi Kasus Kerja
                </p>
              </div>

              <div className="animate-float-reverse absolute right-1 sm:-right-2 bottom-8 sm:bottom-10 z-20 flex items-center gap-2 rounded-full bg-edu-sun px-3.5 py-1.5 sm:px-4 sm:py-2 shadow-sun">
                <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-edu-ink" />
                <span className="text-[11px] sm:text-xs font-bold text-edu-ink">
                  Akses Selamanya
                </span>
              </div>
            </div>
          </Reveal>

          {/* Right: Borderless Editorial Highlights & Animated Learning Progression Bars */}
          <div className="lg:col-span-7 space-y-10">
            <Reveal variant="right" delay={100}>
              <div className="grid gap-8 sm:grid-cols-2">
                <div className="border-l-2 border-edu-sun pl-5">
                  <p className="text-xs font-bold uppercase tracking-widest text-edu-ocean">
                    Fleksibel &amp; Hemat
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-edu-ink">
                    Sekali Bayar Selamanya
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-edu-slate">
                    Tanpa langganan bulanan. Materi Excel, template keuangan, dan berkas karier bebas
                    diakses ulang kapan saja.
                  </p>
                </div>

                <div className="border-l-2 border-edu-ocean pl-5">
                  <p className="text-xs font-bold uppercase tracking-widest text-edu-ocean">
                    Fokus &amp; Terstruktur
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-edu-ink">
                    4 Paket Pilihan
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-edu-slate">
                    Dari Excel dasar, otomatisasi arus kas UMKM, berkas lengkap karier, hingga
                    bundling hemat semua produk.
                  </p>
                </div>
              </div>
            </Reveal>

            {/* Open Flowing Learning Progression Chart (animated bar growth on scroll) */}
            <Reveal variant="up" delay={200}>
              <div
                ref={chartRef}
                className="relative overflow-hidden rounded-3xl bg-edu-ocean-soft/65 p-5 sm:p-9"
              >
                <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                  <div className="sm:max-w-[210px]">
                    <p className="text-xs font-bold uppercase tracking-wider text-edu-ocean">
                      Kurikulum Bertahap
                    </p>
                    <h3 className="mt-1.5 text-xl font-bold leading-snug text-edu-ink">
                      Skill naik konsisten dari nol sampai mahir.
                    </h3>
                    <a
                      href="#produk"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-edu-ocean hover:text-edu-ocean-deep group"
                    >
                      <span>Pilih modul belajar</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </a>
                  </div>

                  {/* Animated 5-Bar Chart */}
                  <div className="flex flex-1 items-end justify-between gap-2.5 sm:gap-4 h-44 pt-6">
                    {LEARNING_STAGES.map((stage, idx) => (
                      <div
                        key={stage.label}
                        className="flex flex-1 flex-col items-center h-full justify-end"
                      >
                        <div className="relative flex w-full flex-1 items-end justify-center">
                          <div
                            className={`relative w-full max-w-[46px] rounded-t-2xl rounded-b-lg transition-all duration-1000 ease-out ${
                              stage.active
                                ? 'bg-edu-sun shadow-sun'
                                : 'bg-edu-ocean/20'
                            }`}
                            style={{
                              height: chartVisible ? stage.height : '8%',
                              transitionDelay: `${idx * 110}ms`,
                            }}
                          >
                            {stage.badge && (
                              <span
                                className={`absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-edu-ocean-deep px-2.5 py-0.5 text-[10px] font-bold text-edu-sun shadow-sm transition-opacity duration-500 ${
                                  chartVisible ? 'opacity-100' : 'opacity-0'
                                }`}
                                style={{ transitionDelay: '650ms' }}
                              >
                                {stage.badge}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="mt-2.5 text-[10px] sm:text-[11px] text-center leading-tight font-semibold text-edu-ink/75">
                          {stage.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
