import { ArrowRight, ArrowUpRight, Instagram, Mail, MessageCircle, Music2 } from 'lucide-react';
import { CONTACTS } from '../data/eduwikanData';
import { assetUrl } from '../utils/assetUrl';
import { Reveal } from './Reveal';
import { WaveTransition } from './WaveTransition';

const ICON_MAP = {
  WhatsApp: MessageCircle,
  Email: Mail,
  Instagram: Instagram,
  TikTok: Music2,
};

export function FounderContactSection() {
  return (
    <>
      {/* Open Editorial Founder Spread (No giant enclosing rectangle!) */}
      <section
        id="founder"
        className="relative scroll-mt-16 overflow-x-clip py-20 sm:py-28"
        style={{
          background: 'linear-gradient(180deg, #FAF6EE 0%, #FCFBF7 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-16 top-1/2 h-[260px] w-[260px] -translate-y-1/2 rounded-full bg-edu-ocean-soft/80 blur-[90px]"
        />

        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid items-center gap-14 lg:grid-cols-12">
            {/* Left Pop-Out Portrait Arch */}
            <Reveal variant="scale" className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[280px] sm:max-w-[330px]">
                {/* Soft rotating/morphing Sun accent behind arch */}
                <div
                  aria-hidden="true"
                  className="animate-blob-morph absolute -left-4 -top-4 sm:-left-6 sm:-top-6 h-36 w-36 sm:h-44 sm:w-44 bg-edu-sun/70"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-5 -bottom-4 h-36 w-36 rounded-full bg-edu-ocean/15 blur-xl"
                />

                <div className="relative aspect-[4/5] overflow-hidden rounded-t-[160px] rounded-b-[40px] shadow-glow">
                  <img
                    src={assetUrl('images/founder-dewi.jpg')}
                    alt="Dewi Malini — Founder Eduwikan.id"
                    className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-105"
                  />
                </div>

                {/* Floating Transparent Pop-Out Nameplate */}
                <div className="animate-float-slow absolute -bottom-5 left-1/2 -translate-x-1/2 w-max rounded-full bg-edu-ocean-deep px-6 py-3 text-center shadow-glow">
                  <p className="text-sm font-extrabold text-white">Dewi Malini</p>
                  <p className="text-[11px] font-semibold text-edu-sun">
                    Founder Eduwikan.id
                  </p>
                </div>
              </div>
            </Reveal>

            {/* Right Open Editorial Story */}
            <Reveal variant="right" delay={100} className="lg:col-span-7">
              <span className="inline-block rounded-full bg-edu-ocean-soft px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-edu-ocean">
                Tentang Founder
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-edu-ink sm:text-4xl">
                Orang di balik <span className="text-edu-ocean">Eduwikan.id</span>
              </h2>

              <div className="mt-6 space-y-4 text-sm leading-relaxed text-edu-slate sm:text-base">
                <p>
                  <strong className="font-bold text-edu-ink">
                    Dewi Malini mendirikan Eduwikan.id
                  </strong>{' '}
                  untuk membantu siapa pun mempelajari skill praktis dengan cara yang sederhana,
                  relevan, dan mudah diterapkan. Berawal dari melihat banyak orang di sekitarnya
                  kesulitan mempelajari Excel, laporan keuangan, hingga persiapan kerja, Dewi
                  mulai menyusun template dan materi pembelajaran praktis.
                </p>
                <p>
                  Respons yang diterima membuktikan bahwa banyak orang sebenarnya bukan tidak
                  mampu belajar—melainkan membutuhkan materi yang lebih ringkas, terjangkau,
                  dan langsung bisa dipakai untuk kebutuhan kerja maupun bisnis.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#produk"
                  className="group inline-flex items-center gap-2 rounded-full bg-edu-sun px-7 py-3.5 text-sm font-bold text-edu-ink shadow-sun transition-all hover:bg-edu-sun-hover hover:-translate-y-0.5"
                >
                  <span>Jelajahi Produk</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
                <a
                  href="https://wa.me/6285182402358"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-edu-ocean/25 bg-white px-7 py-3.5 text-sm font-semibold text-edu-ink transition-colors hover:border-edu-ocean hover:bg-edu-ocean-soft/50"
                >
                  <span>Tanya Dewi &amp; Tim</span>
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Open Borderless Contact Strip flowing cleanly into Ocean-Mist Footer */}
      <section
        id="kontak"
        className="relative scroll-mt-16 overflow-x-clip bg-edu-ivory pt-16 pb-52 sm:pt-20 sm:pb-60"
      >
        {/* Ocean-Mist Gradient + Alpha-Masked Soft Wave into Deep Ocean Footer */}
        <WaveTransition
          direction="bottom"
          mode="lightToDark"
          fromColor="#FCFBF7"
          toColor="#0B1F47"
        />
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal variant="up" className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-edu-ocean">
                Kontak Resmi
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-edu-ink sm:text-3xl">
                Kepoin atau konsultasi dulu? Boleh banget.
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-edu-slate sm:text-sm">
              Sapa kami lewat WhatsApp untuk rekomendasi modul yang pas, atau ikuti sosial media
              untuk tips gratis tiap minggu.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-8 border-t border-edu-ocean/15 pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {CONTACTS.map((item, idx) => {
              const Icon = ICON_MAP[item.label] || MessageCircle;
              return (
                <Reveal key={item.label} variant="up" delay={idx * 80}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-edu-ocean-soft text-edu-ocean transition-colors duration-300 group-hover:bg-edu-sun group-hover:text-edu-ink">
                        <Icon className="h-5 w-5" />
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-edu-ocean/35 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-edu-ocean" />
                    </div>
                    <div className="mt-4">
                      <p className="text-xs font-semibold text-edu-slate">{item.label}</p>
                      <p className="mt-0.5 text-base font-bold text-edu-ink group-hover:text-edu-ocean transition-colors">
                        {item.value}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-edu-slate">
                        {item.desc}
                      </p>
                    </div>
                  </a>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
