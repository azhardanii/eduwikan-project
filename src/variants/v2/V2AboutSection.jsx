import { Instagram, Mail, MessageCircle, Music2 } from 'lucide-react';
import { CONTACTS } from '../../data/eduwikanData';

const ICON_MAP = {
  WhatsApp: MessageCircle,
  Email: Mail,
  Instagram: Instagram,
  TikTok: Music2,
};

export function V2AboutSection() {
  return (
    <section
      id="v2-tentang"
      className="scroll-mt-20 bg-[#061129] py-16 text-white sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left Index + Social Icons */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-10">
            <div>
              <p className="text-xs font-mono text-white/45">(01)</p>
              <p className="mt-1 text-sm font-semibold text-white/85">
                Tentang Eduwikan
              </p>
            </div>

            <div>
              <p className="text-[11px] font-medium text-white/50">
                Terhubung bersama kami
              </p>
              <div className="mt-3 flex items-center gap-2.5">
                {CONTACTS.map((item) => {
                  const Icon = ICON_MAP[item.label] || MessageCircle;
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white/80 transition-all hover:border-edu-sun hover:bg-edu-sun hover:text-edu-ink"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Bold Editorial Manifesto + 2-Column Body */}
          <div className="lg:col-span-8">
            <h2 className="text-xl font-bold uppercase leading-[1.4] tracking-tight text-white sm:text-2xl lg:text-[27px]">
              Skill kamu adalah aset karier.{' '}
              <span className="text-white/90">
                Kami membantu kamu menguasai Excel, laporan keuangan bisnis, dan persiapan kerja.
              </span>{' '}
              Kemajuanmu adalah{' '}
              <span className="inline-block rounded-md bg-edu-sun px-2.5 py-0.5 text-edu-ink align-baseline">
                prioritas kami.
              </span>
            </h2>

            <div className="mt-8 grid gap-6 text-xs leading-relaxed text-white/65 sm:grid-cols-2 sm:text-[13px]">
              <p>
                Eduwikan.id mengubah materi belajar yang biasanya rumit dan kaku menjadi panduan
                praktis yang langsung bisa diikuti. Mulai dari fungsi Excel kerja admin, otomatisasi
                jurnal UMKM, hingga berkas lamaran ATS-friendly yang siap pakai.
              </p>
              <p>
                Semua produk dirancang sekali bayar dengan akses selamanya. Kamu cukup fokus
                mempraktikkannya di pekerjaan maupun bisnis tanpa bingung teori bertele-tele dan
                tanpa biaya langganan bulanan.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
