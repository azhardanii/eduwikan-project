import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { EXTRA_TESTIMONIALS, TESTIMONIALS } from '../../data/eduwikanData';
import { assetUrl } from '../../utils/assetUrl';

const ALL_TESTIMONIALS = [
  ...TESTIMONIALS,
  ...EXTRA_TESTIMONIALS.map((t, idx) => ({
    ...t,
    image:
      idx === 0
        ? assetUrl('images/testimonial-2.png')
        : idx === 1
          ? assetUrl('images/testimonial-1.png')
          : assetUrl('images/testimonial-3.png'),
  })),
];

const LOOP_ITEMS = [...ALL_TESTIMONIALS, ...ALL_TESTIMONIALS];

export function V2ProductsCarousel() {
  const [index, setIndex] = useState(0);
  const [animateTransition, setAnimateTransition] = useState(true);
  const [paused, setPaused] = useState(false);
  const [stepPx, setStepPx] = useState(306);
  const firstCardRef = useRef(null);

  // Measure card width + 16px gap dynamically so slider steps cleanly on mobile & desktop
  useEffect(() => {
    const measure = () => {
      if (firstCardRef.current) {
        setStepPx(firstCardRef.current.offsetWidth + 16);
      }
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Auto-slide every 1.5s unless hovered
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setAnimateTransition(true);
      setIndex((prev) => prev + 1);
    }, 1500);
    return () => clearInterval(timer);
  }, [paused]);

  // Seamless loop reset after crossing original list length
  useEffect(() => {
    if (index < ALL_TESTIMONIALS.length) return;
    const snapTimer = setTimeout(() => {
      setAnimateTransition(false);
      setIndex(0);
    }, 650);
    return () => clearTimeout(snapTimer);
  }, [index]);

  const handleNext = () => {
    setAnimateTransition(true);
    setIndex((prev) => prev + 1);
  };

  const handlePrev = () => {
    if (index <= 0) {
      setAnimateTransition(false);
      setIndex(ALL_TESTIMONIALS.length);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setAnimateTransition(true);
          setIndex(ALL_TESTIMONIALS.length - 1);
        });
      });
      return;
    }
    setAnimateTransition(true);
    setIndex((prev) => prev - 1);
  };

  return (
    <section
      id="v2-testimoni"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="scroll-mt-20 bg-[#061129] py-16 text-white sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        {/* Header Bar */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-white/45">(02)</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Kata Mereka
            </h2>
            <p className="mt-1 text-xs text-white/60 sm:text-sm">
              Cerita nyata dari kamu yang sudah mempraktikkan materi Eduwikan.id.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="#v2-produk"
              className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white/80 transition-colors hover:border-edu-sun hover:text-edu-sun"
            >
              Lihat Produk
            </a>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Geser testimoni ke kiri"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white transition-colors hover:border-edu-sun hover:text-edu-sun"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Geser testimoni ke kanan"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white transition-colors hover:border-edu-sun hover:text-edu-sun"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Overflow-hidden Viewport (Zero horizontal scrollbar!) */}
        <div className="mt-8 overflow-hidden">
          <div
            className={`flex gap-4 ${
              animateTransition
                ? 'transition-transform duration-500 ease-out'
                : 'transition-none'
            }`}
            style={{
              transform: `translate3d(-${index * stepPx}px, 0, 0)`,
              willChange: 'transform',
            }}
          >
            {LOOP_ITEMS.map((item, idx) => (
              <article
                key={`${item.id}-${idx}`}
                ref={idx === 0 ? firstCardRef : undefined}
                className="group relative h-[410px] w-[275px] sm:w-[290px] shrink-0 overflow-hidden rounded-[24px] border border-white/12 bg-edu-ocean-deep"
              >
                <img
                  src={item.image}
                  alt={`${item.name} (${item.role})`}
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />

                {/* Frosted Dark Ocean Gradient Overlay */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(6,17,41,0.16) 0%, rgba(6,17,41,0.52) 45%, rgba(6,17,41,0.96) 82%)',
                  }}
                />

                {/* Top Product Tag & Rating */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="truncate rounded-full bg-edu-ocean-deep/85 border border-white/20 px-3 py-1 text-[10px] font-bold text-edu-sun backdrop-blur-md">
                    {item.product}
                  </span>
                  <div className="flex shrink-0 gap-0.5 text-edu-sun">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-current" />
                    ))}
                  </div>
                </div>

                {/* Bottom Quote + Author */}
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <Quote className="h-5 w-5 text-edu-sun/80 mb-2" aria-hidden="true" />
                  <blockquote className="text-xs leading-relaxed text-white/90 line-clamp-4">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>

                  <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3">
                    <div>
                      <p className="text-sm font-bold text-white">{item.name}</p>
                      <p className="text-[11px] text-white/65">{item.role}</p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
