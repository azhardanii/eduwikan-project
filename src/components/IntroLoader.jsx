import { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../utils/assetUrl';

export function IntroLoader({ onComplete }) {
  const [logoReady, setLogoReady] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);
  const imgRef = useRef(null);

  // Lock both html & body scrollbars immediately so scrollbar never appears before intro finishes
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDone(true);
      onComplete?.();
      return;
    }

    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;

    htmlEl.style.overflow = 'hidden';
    bodyEl.style.overflow = 'hidden';

    // Safety fallback if image takes unusually long
    const fallbackTimer = setTimeout(() => setLogoReady(true), 600);

    return () => {
      clearTimeout(fallbackTimer);
      htmlEl.style.overflow = prevHtmlOverflow;
      bodyEl.style.overflow = prevBodyOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Check if already cached/complete
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLogoReady(true);
    }
  }, []);

  // Start choreography timers ONLY once logo is decoded & ready to paint
  useEffect(() => {
    if (!logoReady || done) return;

    const exitTimer = setTimeout(() => {
      setExiting(true);
    }, 1520);

    const doneTimer = setTimeout(() => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      setDone(true);
      onComplete?.();
    }, 2480);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logoReady]);

  if (done) return null;

  return (
    <div
      role="status"
      aria-label="Membuka Eduwikan.id"
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden ${
        exiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Diagonal Dark Blue to Yellow Brand Gradient Backdrop */}
      <div
        className={`absolute inset-0 ${logoReady ? 'animate-intro-backdrop' : ''}`}
        style={{
          background:
            'linear-gradient(135deg, #071636 0%, #0B1F47 36%, #163774 66%, #B49A1A 88%, #FAC70B 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(11, 31, 71, 0.55) 0%, rgba(11, 31, 71, 0) 60%)',
          }}
        />
      </div>

      {/* Centered Logo + Eduwikan Wordmark (Fade In -> Pulse -> Zoom-Expand & Fade Out) */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center select-none px-6 ${
          logoReady ? 'animate-intro-brand' : 'opacity-0'
        }`}
      >
        <div className="relative flex items-center justify-center">
          <span
            aria-hidden="true"
            className="animate-intro-aura absolute h-32 w-32 rounded-full bg-edu-sun/35 blur-2xl"
          />
          <img
            ref={imgRef}
            src={assetUrl('images/logo.svg')}
            alt="Logo Eduwikan"
            decoding="sync"
            loading="eager"
            onLoad={() => setLogoReady(true)}
            className="relative w-[108px] h-[84px] sm:w-[132px] sm:h-[103px] object-contain"
          />
        </div>

        <p className="mt-4 text-4xl sm:text-5xl font-bold tracking-[-0.03em] drop-shadow-[0_8px_24px_rgba(7,22,54,0.45)]">
          <span className="text-white">Edu</span>
          <span className="text-edu-sun">wikan</span>
        </p>
      </div>
    </div>
  );
}
