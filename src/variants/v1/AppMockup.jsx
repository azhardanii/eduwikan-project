import {
  CheckCircle2,
  Circle,
  FileSpreadsheet,
  Gift,
  LayoutGrid,
  Lock,
  Play,
  Sheet,
  Briefcase,
  Video,
} from 'lucide-react';
import { LOGO_SRC } from '../../app/shared';

/** Miniature, non-interactive render of the member dashboard used on the landing page. */
export function AppMockup({ showTemplates = false, className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`overflow-hidden rounded-2xl border border-white/60 bg-white text-ew-ink shadow-[0_30px_60px_-20px_rgba(4,16,40,0.55)] ${className}`}
    >
      <div className="flex items-center gap-1.5 border-b border-ew-line bg-ew-bg px-3 py-2">
        <i className="h-2.5 w-2.5 rounded-full bg-rose-300" />
        <i className="h-2.5 w-2.5 rounded-full bg-amber-300" />
        <i className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
        <span className="ml-2 flex-1 rounded-md bg-white px-2 py-0.5 text-[10px] text-ew-muted">
          eduwikan.id/dashboard
        </span>
      </div>
      <div className="flex">
        <div className="hidden w-[30%] shrink-0 bg-ew-navy p-2.5 text-white sm:block">
          <div className="mb-3 flex items-center gap-1.5 px-1">
            <img src={LOGO_SRC} alt="" className="h-5 w-5 rounded-full" />
            <span className="text-[10px] font-extrabold">EDUWIKAN</span>
          </div>
          {[
            [LayoutGrid, 'Beranda', true],
            [Sheet, 'Excel'],
            [FileSpreadsheet, 'Accounting'],
            [Briefcase, 'Career'],
            [Video, 'Kelas Interaktif', false, true],
          ].map(([Icon, label, active, soon]) => (
            <div
              key={label}
              className={`mb-0.5 flex items-center gap-1.5 rounded-md px-1.5 py-1.5 text-[10px] ${active ? 'bg-white/12 font-semibold' : 'text-white/75'}`}
            >
              <Icon className="h-3 w-3 shrink-0" />
              <span className="flex-1 leading-tight">{label}</span>
              {soon && (
                <span className="rounded bg-ew-yellow px-1 text-[7px] font-bold text-ew-ink">SOON</span>
              )}
            </div>
          ))}
        </div>
        <div className="min-w-0 flex-1 p-3">
          <p className="text-[9px] text-ew-muted">Welcome back,</p>
          <p className="text-xs font-bold">Nadia Putri 👋</p>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            <MiniProduct label="Excel" pct={64} />
            <div className="rounded-lg border border-dashed border-ew-line bg-ew-bg p-1.5">
              <div className="flex justify-between text-ew-muted">
                <FileSpreadsheet className="h-3 w-3" />
                <Lock className="h-2.5 w-2.5" />
              </div>
              <p className="mt-1 text-[9px] font-semibold text-ew-muted">Accounting</p>
              <p className="text-[7px] font-semibold">Beli buat buka</p>
            </div>
            <MiniProduct label="Career" pct={72} />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <div className="rounded-lg border border-ew-line p-1.5">
              <p className="text-[8px] font-bold">Lanjut Belajar</p>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="flex h-5 w-7 items-center justify-center rounded bg-ew-navy">
                  <Play className="h-2.5 w-2.5 fill-ew-yellow text-ew-yellow" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[8px] font-semibold">Video 3: IF dan Logika</p>
                  <p className="truncate text-[7px] text-ew-muted">Video Excel Rumus dari 0</p>
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-ew-line p-1.5">
              <p className="text-[8px] font-bold">Checklist Karier</p>
              {['CV ATS final', 'Riset perusahaan'].map((t) => (
                <p key={t} className="mt-0.5 flex items-center gap-1 text-[7px]">
                  <CheckCircle2 className="h-2.5 w-2.5 text-emerald-500" /> {t}
                </p>
              ))}
              <p className="mt-0.5 flex items-center gap-1 text-[7px] text-ew-muted">
                <Circle className="h-2.5 w-2.5" /> Latihan STAR
              </p>
            </div>
          </div>
          {showTemplates && (
            <div className="mt-2 rounded-lg border border-ew-line p-1.5">
              <p className="text-[8px] font-bold">Template Favorit</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {['Template Admin', 'Laporan Laba Rugi', 'Arus Kas UMKM', 'CV ATS ID', 'Portfolio PPTX'].map((t) => (
                  <span key={t} className="rounded bg-ew-bg px-1.5 py-0.5 text-[7px]">{t}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MiniProduct({ label, pct }) {
  return (
    <div className="rounded-lg bg-ew-navy p-1.5 text-white">
      <div className="flex justify-between">
        <Gift className="h-3 w-3 text-ew-yellow" />
        <span className="text-[8px] font-bold text-ew-yellow">{pct}%</span>
      </div>
      <p className="mt-1 text-[9px] font-semibold">{label}</p>
      <div className="mt-1 h-1 rounded-full bg-white/20">
        <div className="h-full rounded-full bg-ew-yellow" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
