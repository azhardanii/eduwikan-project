import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { EXTRA_TESTIMONIALS, TESTIMONIALS } from '../data/eduwikanData';
import { Reveal } from './Reveal';

const ALL_REVIEWS = [
  ...TESTIMONIALS.map(({ id, name, role, product, quote }) => ({
    id,
    name,
    role,
    product,
    quote,
  })),
  ...EXTRA_TESTIMONIALS,
];

export function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Auto-rotate featured spotlight every 5s unless user is hovering/interacting
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused]);

  const active = TESTIMONIALS[activeIndex];

  const handlePrev = () => {
    setPaused(true);
    setActiveIndex((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const handleNext = () => {
    setPaused(true);
    setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  return (
    <section
      id="testimoni"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative scroll-mt-16 overflow-x-clip pt-10 pb-20 sm:pt-12 sm:pb-28"
      style={{
        background: 'linear-gradient(180deg, #FCFBF7 0%, #FAF6EE 100%)',
      }}
    >
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal variant="up" className="flex flex-col items-center text-center">
          <span className="rounded-full bg-edu-ocean-soft px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-edu-ocean">
            Cerita Nyata Pembelajar
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-edu-ink sm:text-4xl">
            Kata Mereka yang{' '}
            <span className="text-edu-ocean">Sudah Merasakan Dampaknya</span>
          </h2>
        </Reveal>

        {/* Interactive Auto-Rotating Spotlight + Expanding Portrait Gallery */}
        <div className="mt-14 grid items-center gap-12 lg:grid-cols-12">
          {/* Left Animated Quote Spotlight */}
          <div className="lg:col-span-5">
            <div key={active.id} className="animate-fade-slide">
              <Quote
                className="h-12 w-12 fill-edu-ocean/10 text-transparent"
                aria-hidden="true"
              />
              <blockquote className="mt-3 text-base leading-relaxed text-edu-ink/90 sm:text-lg font-medium">
                &ldquo;{active.quote}&rdquo;
              </blockquote>

              <div className="mt-5 flex items-center gap-1 text-edu-sun">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>

              <div className="mt-6 inline-flex flex-col rounded-2xl bg-edu-sun px-5 py-3 shadow-sun">
                <span className="text-sm font-extrabold text-edu-ink">
                  {active.name}
                </span>
                <span className="text-xs font-semibold text-edu-ink/75">
                  {active.role} &bull; {active.product}
                </span>
              </div>
            </div>

            {/* Live Progress Bar + Controls */}
            <div className="mt-8 flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Testimoni sebelumnya"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-edu-ocean/20 bg-white text-edu-ink transition-colors hover:bg-edu-ocean hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Testimoni berikutnya"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-edu-ocean/20 bg-white text-edu-ink transition-colors hover:bg-edu-ocean hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Animated indicator bars */}
              <div className="flex flex-1 items-center gap-2">
                {TESTIMONIALS.map((item, idx) => {
                  const isCurrent = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setPaused(true);
                        setActiveIndex(idx);
                      }}
                      aria-label={`Lihat testimoni ${item.name}`}
                      className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-edu-ocean/15"
                    >
                      {isCurrent && (
                        <span
                          key={`${item.id}-${paused ? 'p' : 'r'}`}
                          className={`block h-full w-full rounded-full bg-edu-ocean ${
                            paused ? '' : 'animate-progress-fill'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Dynamic Accordion Portrait Cards (no rigid uniform boxes!) */}
          <div className="lg:col-span-7">
            <div className="flex h-[280px] sm:h-[380px] items-stretch gap-2 sm:gap-4">
              {TESTIMONIALS.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setPaused(true);
                      setActiveIndex(idx);
                    }}
                    aria-pressed={isActive}
                    className={`group relative overflow-hidden rounded-[22px] sm:rounded-[28px] text-left transition-all duration-700 ease-out ${
                      isActive
                        ? 'flex-[2.2] shadow-glow ring-2 ring-edu-sun ring-offset-2 ring-offset-edu-ivory'
                        : 'flex-1 opacity-75 hover:opacity-100 hover:flex-[1.15]'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={`${item.name} - ${item.role}`}
                      className={`h-full w-full object-cover object-top transition-transform duration-700 ${
                        isActive ? 'scale-105' : 'group-hover:scale-105'
                      }`}
                    />
                    <div
                      className={`absolute inset-0 transition-opacity duration-500 ${
                        isActive
                          ? 'bg-gradient-to-t from-edu-ocean-deep/85 via-edu-ocean-deep/15 to-transparent'
                          : 'bg-gradient-to-t from-edu-ocean-deep/80 via-edu-ocean-deep/30 to-transparent'
                      }`}
                    />

                    {/* Floating Top Badge on Active Portrait */}
                    {isActive && (
                      <span className="animate-fade-slide absolute top-3 left-3 max-w-[calc(100%-24px)] truncate rounded-full bg-edu-sun px-2.5 sm:px-3 py-1 text-[9px] sm:text-[10px] font-extrabold text-edu-ink shadow-sm">
                        {item.product}
                      </span>
                    )}

                    <div className="absolute bottom-3 left-2.5 right-2.5 sm:bottom-4 sm:left-4 sm:right-4">
                      <p className="text-xs sm:text-sm font-bold text-white truncate">
                        {item.name}
                      </p>
                      <p
                        className={`text-[10px] sm:text-[11px] text-white/80 truncate transition-all duration-300 ${
                          isActive ? 'opacity-100' : 'opacity-70'
                        }`}
                      >
                        {item.role}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Continuous Living Testimonial Stream (overflow-x-clip keeps shadows 100% unclipped vertically!) */}
      <div className="relative mt-12 overflow-x-clip py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 sm:w-24 bg-gradient-to-r from-[#FBF8F2] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 sm:w-24 bg-gradient-to-l from-[#FBF8F2] to-transparent"
        />

        <div className="animate-marquee gap-5">
          {[...ALL_REVIEWS, ...ALL_REVIEWS].map((item, idx) => (
            <figure
              key={`${item.id}-${idx}`}
              className="w-[280px] sm:w-[350px] shrink-0 rounded-3xl bg-white/90 p-5 sm:p-6 shadow-float backdrop-blur-sm transition-transform duration-300 hover:-translate-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-edu-ocean-soft px-3 py-1 text-[10px] font-bold text-edu-ocean">
                  {item.product}
                </span>
                <div className="flex gap-0.5 text-edu-sun">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3 w-3 fill-current" />
                  ))}
                </div>
              </div>
              <blockquote className="mt-4 text-xs leading-relaxed text-edu-ink/85 line-clamp-4">
                &ldquo;{item.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-2.5 pt-3 border-t border-edu-ocean/10">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-edu-ocean text-[11px] font-bold text-edu-sun">
                  {item.name.charAt(0)}
                </span>
                <div>
                  <p className="text-xs font-bold text-edu-ink">{item.name}</p>
                  <p className="text-[10px] text-edu-slate">{item.role}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
