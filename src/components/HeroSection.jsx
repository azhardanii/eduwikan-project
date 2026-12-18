import { useState } from 'react';
import { ArrowDown, Briefcase, FileSpreadsheet, LayoutTemplate, Sparkles } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';
import { WaveTransition } from './WaveTransition';

export function HeroSection() {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 18;
    setPointer({ x, y });
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setPointer({ x: 0, y: 0 })}
      className="relative min-h-[100vh] w-full overflow-hidden bg-edu-ocean-deep flex items-center"
    >
      {/* Full-Width Edge-to-Edge Looping Video Background */}
      <video
        autoPlay
        muted
        loop
        playsInline
        poster={assetUrl('images/hero-learner.png')}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center scale-[1.03]"
      >
        <source src={assetUrl('videos/hero-bg.mp4')} type="video/mp4" />
      </video>

      {/* Eduwikan Ocean-Deep Cinematic Scrim + Soft Warm Sun Glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(105deg, rgba(11,31,71,0.94) 0%, rgba(11,31,71,0.80) 42%, rgba(22,55,116,0.48) 72%, rgba(11,31,71,0.58) 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute -right-24 top-1/4 h-[440px] w-[440px] rounded-full opacity-25 blur-[110px]"
        style={{ background: '#FAC70B' }}
      />

      {/* Main Content Container — vertically centered inside 100vh */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-24 pb-32 sm:px-8 sm:py-24 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Editorial Typography */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-edu-sun backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Platform Skill Praktis Eduwikan.id</span>
            </div>

            <h1 className="mt-6 text-4xl leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-[60px]">
              <span className="block font-light italic text-edu-sun">
                Skill Praktis,
              </span>
              <span className="mt-1 block font-bold">
                Karier &amp; Bisnis<br /> Naik Kelas.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-relaxed text-white/80 sm:text-lg">
              Belajar Excel dari nol, kelola laporan keuangan usaha dengan template otomatis,
              sampai siapkan berkas kerja profesional—semua dijelaskan santai dan langsung siap pakai.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#produk"
                className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-edu-sun px-8 py-3.5 text-sm font-bold text-edu-ink shadow-sun transition-all duration-300 hover:bg-edu-sun-hover hover:-translate-y-0.5"
              >
                <span className="relative z-10">Mulai Belajar</span>
                <ArrowDown className="relative z-10 h-4 w-4 transition-transform group-hover:translate-y-0.5" />
              </a>
              <a
                href="#keunggulan"
                className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all hover:bg-white/20"
              >
                Lihat Cara Kerjanya
              </a>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-white/75 sm:text-sm">
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-edu-sun" />
                Sekali bayar
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-edu-sun" />
                Akses selamanya
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-edu-sun" />
                Langsung bisa dipakai
              </span>
            </div>
          </div>

          {/* Right Immersive Floating Pop-Out Pills (transparent glass & free-floating, zero rigid grid boxes) */}
          <div className="relative hidden lg:col-span-5 lg:flex lg:flex-col lg:items-end lg:gap-5">
            <div
              style={{
                transform: `translate3d(${pointer.x * 0.5}px, ${pointer.y * 0.5}px, 0)`,
              }}
              className="transition-transform duration-300 ease-out w-full max-w-[330px] -translate-x-10"
            >
              <a
                href="#produk"
                className="animate-float-slow flex items-center gap-4 rounded-full border border-white/25 bg-white/12 px-5 py-3.5 text-white backdrop-blur-xl shadow-glow transition-all hover:bg-white/20"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-edu-sun text-edu-ink">
                  <FileSpreadsheet className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold">Belajar Excel dari 0</p>
                  <p className="text-xs text-white/75">Studi kasus admin sehari-hari</p>
                </div>
              </a>
            </div>

            <div
              style={{
                transform: `translate3d(${pointer.x * -0.7}px, ${pointer.y * -0.5}px, 0)`,
              }}
              className="transition-transform duration-300 ease-out w-full max-w-[355px] translate-x-2"
            >
              <a
                href="#produk"
                className="animate-float-reverse relative flex items-center gap-4 rounded-full border border-edu-sun/55 bg-edu-ocean-deep/80 pl-5 pr-7 py-4 text-white backdrop-blur-xl shadow-glow transition-all hover:border-edu-sun"
              >
                <span className="absolute -top-3 right-4 rotate-6 rounded-full bg-edu-sun px-3.5 py-1 text-xs font-extrabold tracking-wider text-edu-ink shadow-sun">
                  POPULER
                </span>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-edu-sun text-edu-ink">
                  <LayoutTemplate className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <p className="text-[17px] leading-snug font-bold tracking-tight">
                    Template Keuangan
                  </p>
                  <p className="mt-0.5 text-[13px] text-white/80">
                    Rumus otomatis siap pakai
                  </p>
                </div>
              </a>
            </div>

            <div
              style={{
                transform: `translate3d(${pointer.x * 0.4}px, ${pointer.y * 0.8}px, 0)`,
              }}
              className="transition-transform duration-300 ease-out w-full max-w-[325px] -translate-x-6"
            >
              <a
                href="#produk"
                className="animate-float-slow flex items-center gap-4 rounded-full border border-white/25 bg-white/12 px-5 py-3.5 text-white backdrop-blur-xl shadow-glow transition-all hover:bg-white/20"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-edu-sun text-edu-ink">
                  <Briefcase className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold">CV &amp; Persiapan Karier</p>
                  <p className="text-xs text-white/75">ATS-friendly &amp; contekan interview</p>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Ocean-Mist Gradient + Alpha-Masked Soft Wave into #FCFBF7 */}
      <WaveTransition
        direction="bottom"
        mode="darkToLight"
        toColor="#FCFBF7"
        compact
      />

      {/* Subtle Animated Bottom Scroll Indicator positioned clearly above transition */}
      <a
        href="#keunggulan"
        aria-label="Gulir ke bawah"
        className="absolute bottom-16 sm:bottom-24 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 text-[11px] font-semibold tracking-widest uppercase text-white/85 hover:text-edu-sun transition-colors"
      >
        <span>Scroll</span>
        <span className="h-5 w-[1.5px] bg-gradient-to-b from-edu-sun to-transparent animate-pulse" />
      </a>
    </section>
  );
}
