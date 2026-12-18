export function WaveTransition({
  direction = 'bottom',
  fromColor = '#0B1F47',
  toColor = '#FCFBF7',
  mode = 'darkToLight',
  compact = false,
}) {
  const isTop = direction === 'top';

  // Route through Eduwikan's Ocean Blue -> Ocean Soft (#E5ECF6) ramp so sRGB never hits muddy gray!
  const gradientBg =
    mode === 'lightToDark'
      ? isTop
        ? `linear-gradient(180deg, ${fromColor} 0%, rgba(229,236,246,0.85) 26%, rgba(88,127,196,0.52) 54%, rgba(22,55,116,0.28) 78%, rgba(11,31,71,0) 100%)`
        : `linear-gradient(180deg, rgba(252,251,247,0) 0%, rgba(229,236,246,0.58) 26%, rgba(88,127,196,0.48) 54%, rgba(22,55,116,0.82) 78%, ${toColor} 100%)`
      : `linear-gradient(180deg, rgba(11,31,71,0) 0%, rgba(22,55,116,0.34) 26%, rgba(88,127,196,0.44) 52%, rgba(229,236,246,0.82) 76%, ${toColor} 100%)`;

  const waveMask = isTop
    ? 'linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 42%, rgba(0,0,0,0) 100%)'
    : 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.65) 58%, rgba(0,0,0,1) 100%)';

  const waveColor = isTop ? fromColor : toColor;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 ${
        isTop ? 'top-0' : 'bottom-0'
      } z-10 ${
        compact ? 'h-32 sm:h-40' : 'h-52 sm:h-64'
      } overflow-hidden leading-none`}
    >
      {/* Layer 1: Smooth Ocean-Mist Atmospheric Gradient */}
      <div
        className="absolute inset-0"
        style={{ background: gradientBg }}
      />

      {/* Layer 2: Softly Blurred Wave Contour with Alpha Gradient Mask (smoothly fades from 0 -> 100%) */}
      <div
        className={`absolute inset-x-0 ${isTop ? 'top-0' : 'bottom-0'} h-32 sm:h-40`}
        style={{
          maskImage: waveMask,
          WebkitMaskImage: waveMask,
        }}
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className={`block h-full w-full blur-[6px] scale-x-105 ${
            isTop ? 'rotate-180' : ''
          }`}
        >
          <path
            d="M-60,74 C280,136 680,18 1080,82 C1280,114 1400,72 1500,56 L1500,180 L-60,180 Z"
            fill={waveColor}
            fillOpacity="0.45"
          />
          <path
            d="M-60,104 C360,48 760,144 1160,84 C1320,60 1420,86 1500,102 L1500,180 L-60,180 Z"
            fill={waveColor}
            fillOpacity="0.88"
          />
        </svg>
      </div>
    </div>
  );
}
