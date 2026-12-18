import { ArrowRight, CheckCircle2, Instagram, MessageCircle } from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';

const FOUNDER_PILLARS = [
  {
    title: 'Bahasa Sederhana',
    desc: 'Materi disusun step by step tanpa istilah rumit yang bikin bingung.',
  },
  {
    title: 'Langsung Bisa Dipakai',
    desc: 'Berbasis studi kasus kerja admin, keuangan UMKM, dan lamaran kerja nyata.',
  },
  {
    title: 'Harga Masuk Akal',
    desc: 'Sekali bayar untuk akses selamanya sehingga kamu bebas belajar kapan saja.',
  },
];

export function V2TeamTestimonials() {
  return (
    <section
      id="v2-founder"
      className="scroll-mt-20 bg-[#061129] py-16 text-white sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        {/* Heading Row */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-4">
            <p className="text-xs font-mono text-white/45">(04)</p>
            <p className="mt-1 text-sm font-semibold text-white/85">
              Tentang Founder
            </p>
          </div>
          <div className="lg:col-span-8">
            <h2 className="text-xl font-bold uppercase leading-[1.4] tracking-tight sm:text-2xl lg:text-[28px]">
              Dibangun dari kebutuhan nyata dengan{' '}
              <span className="inline-block rounded-md bg-edu-sun px-2.5 py-0.5 text-edu-ink">
                materi praktis &amp; ringkas
              </span>{' '}
              untuk mendampingi perkembangan karier dan bisnismu.
            </h2>
          </div>
        </div>

        {/* Dedicated Founder Highlight Spread */}
        <div className="mt-12 rounded-[28px] border border-white/12 bg-gradient-to-br from-[#0D214D] via-[#091A3D] to-[#061129] p-6 sm:p-10 shadow-glow">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Portrait Frame with Sun Accent */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[320px]">
                <div
                  aria-hidden="true"
                  className="absolute -left-4 -top-4 h-28 w-28 rounded-3xl bg-edu-sun/85 blur-[1px]"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-4 -bottom-4 h-36 w-36 rounded-full bg-edu-ocean/60 blur-2xl"
                />

                <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] border border-white/15 bg-edu-ocean-deep shadow-glow">
                  <img
                    src={assetUrl('images/founder-dewi.jpg')}
                    alt="Dewi Malini, Founder Eduwikan.id"
                    className="h-full w-full object-cover object-top"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#061129]/95 via-[#061129]/50 to-transparent"
                  />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                    <div>
                      <p className="text-base font-extrabold text-white">
                        Dewi Malini
                      </p>
                      <p className="text-xs font-semibold text-edu-sun">
                        Founder Eduwikan.id
                      </p>
                    </div>
                    <span className="h-2.5 w-2.5 rounded-full bg-edu-sun" />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Founder Story & Pillars */}
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full bg-edu-sun/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-edu-sun">
                Orang di balik Eduwikan.id
              </span>

              <h3 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Membantu kamu naik level lewat skill yang langsung terpakai.
              </h3>

              <div className="mt-4 space-y-3.5 text-xs leading-relaxed text-white/75 sm:text-sm">
                <p>
                  <strong className="font-semibold text-white">
                    Dewi Malini mendirikan Eduwikan.id
                  </strong>{' '}
                  sebagai ruang belajar praktis bagi siapa pun yang ingin menguasai skill kerja dan
                  bisnis secara bertahap. Berawal dari melihat banyak orang di sekitarnya kesulitan
                  mempelajari Excel, menyusun laporan keuangan, hingga mempersiapkan berkas kerja,
                  Dewi mulai merancang template dan modul yang langsung siap digunakan.
                </p>
                <p>
                  Respons positif dari ribuan pembelajar membuktikan bahwa banyak orang sebenarnya
                  bukan tidak mampu belajar, melainkan membutuhkan panduan yang lebih sederhana,
                  terjangkau, dan dekat dengan kebutuhan kerja sehari-hari.
                </p>
              </div>

              {/* 3 Highlight Pillars */}
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {FOUNDER_PILLARS.map((pillar) => (
                  <div
                    key={pillar.title}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-edu-sun">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>{pillar.title}</span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-white/65">
                      {pillar.desc}
                    </p>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#v2-produk"
                  className="inline-flex items-center gap-2 rounded-full bg-edu-sun px-6 py-3 text-xs font-bold text-edu-ink shadow-sun transition-all hover:bg-edu-sun-hover hover:-translate-y-0.5"
                >
                  <span>Jelajahi Produk Eduwikan</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="https://instagram.com/eduwikan.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-5 py-3 text-xs font-semibold text-white transition-colors hover:border-edu-sun hover:text-edu-sun"
                >
                  <Instagram className="h-3.5 w-3.5 text-edu-sun" />
                  <span>@eduwikan.id</span>
                </a>
                <a
                  href="https://wa.me/6285182402358"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-5 py-3 text-xs font-semibold text-white transition-colors hover:border-edu-sun hover:text-edu-sun"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-edu-sun" />
                  <span>Hubungi Tim</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
