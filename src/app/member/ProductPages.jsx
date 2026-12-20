import { useState } from 'react';
import { CheckCircle2, Clock3, PlayCircle } from 'lucide-react';
import { linkProps } from '../../router';
import {
  CAREER_GUIDE_IDS,
  MODULES,
  PRODUCT_SECTIONS,
  findSection,
  productById,
} from '../../data/appData';
import { ProgressBar, SECTION_ICONS } from '../shared';
import { toggleIn, useMember } from './memberStore';
import {
  BackLink,
  Card,
  LockedBanner,
  LockedPanel,
  PageTitle,
  ResourceCard,
  SectionCardLink,
  VideoCard,
  VideoModal,
  YellowButton,
} from './ui';

export function moduleProgress(productId, completedModules) {
  const ids = PRODUCT_SECTIONS[productId]
    .filter((s) => s.type === 'modules')
    .flatMap((s) => s.items);
  const done = ids.filter((id) => completedModules.includes(id)).length;
  return { done, total: ids.length, pct: ids.length ? Math.round((done / ids.length) * 100) : 0 };
}

function sectionMeta(section, progress) {
  const n = section.items.length;
  if (section.type === 'modules') {
    const done = section.items.filter((id) => progress.completedModules.includes(id)).length;
    return (
      <>
        {n} modul{done > 0 && <span className="text-emerald-600"> · {done} selesai</span>}
      </>
    );
  }
  if (section.type === 'videos') return `${n} video`;
  return `${n} file`;
}

export function ProductOverviewPage({ productId }) {
  const { owned, progress } = useMember();
  const product = productById(productId);
  const isOwned = owned.includes(productId);
  const sections = PRODUCT_SECTIONS[productId];
  const mp = moduleProgress(productId, progress.completedModules);

  return (
    <>
      {!isOwned && <LockedBanner product={product} />}
      <section
        className="rounded-3xl bg-ew-navy p-7 text-white sm:p-8"
        style={{ backgroundImage: 'radial-gradient(ellipse at 100% 0%, rgba(255,211,42,0.14), transparent 45%)' }}
      >
        <p className="font-semibold text-ew-yellow">
          {product.emoji} {product.brand}
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-[32px]">{product.title}</h1>
        <p className="mt-2 max-w-[560px] text-white/75">{product.description}</p>
        {isOwned && mp.total > 0 && (
          <div className="mt-7">
            <div className="mb-2 flex justify-between text-[15px]">
              <span className="text-white/80">{mp.done} dari {mp.total} modul selesai</span>
              <span className="font-bold text-ew-yellow">{mp.pct}%</span>
            </div>
            <ProgressBar value={mp.pct} dark />
          </div>
        )}
      </section>

      <h2 className="mt-9 text-xl font-bold text-ew-ink">Isi {product.short}</h2>
      <p className="mt-1 text-ew-muted">
        {isOwned ? 'Pilih bagian yang mau kamu buka.' : 'Ini semua yang kamu dapet kalau buka produk ini.'}
      </p>
      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sections.map((s, i) => (
          <SectionCardLink
            key={s.id}
            to={`/dashboard/${productId}/${s.id}`}
            index={i + 1}
            icon={SECTION_ICONS[s.icon]}
            title={s.title}
            description={s.description}
            meta={sectionMeta(s, progress)}
            locked={!isOwned}
          />
        ))}
      </div>
    </>
  );
}

export function SectionPage({ productId, sectionId }) {
  const { owned, progress, setProgress } = useMember();
  const [playing, setPlaying] = useState(null);
  const product = productById(productId);
  const section = findSection(productId, sectionId);
  if (!section) return <NotFound />;
  const isOwned = owned.includes(productId);
  const Icon = SECTION_ICONS[section.icon];

  const toggle = (key, id) => setProgress((p) => ({ ...p, [key]: toggleIn(p[key], id) }));

  let body;
  if (!isOwned) {
    body = <LockedPanel product={product} />;
  } else if (section.type === 'modules') {
    body = (
      <div className="grid gap-4 lg:grid-cols-2">
        {section.items.map((id) => {
          const m = MODULES[id];
          const done = progress.completedModules.includes(id);
          return (
            <a key={id} {...linkProps(`/dashboard/materials/${id}`)} className="flex gap-4 rounded-2xl border border-ew-line bg-white p-5 transition-shadow hover:shadow-md">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ew-navy font-bold text-ew-yellow">
                {String(m.number).padStart(2, '0')}
              </span>
              <span>
                <span className="block text-lg font-bold text-ew-ink">{m.title}</span>
                <span className="mt-1 block text-[15px] text-ew-muted">{m.summary}</span>
                <span className="mt-2 flex items-center gap-4 text-sm">
                  <span className="inline-flex items-center gap-1 text-ew-muted"><Clock3 className="h-3.5 w-3.5" /> {m.minutes} menit</span>
                  {done && <span className="inline-flex items-center gap-1 font-semibold text-emerald-600"><CheckCircle2 className="h-3.5 w-3.5" /> Selesai</span>}
                </span>
              </span>
            </a>
          );
        })}
      </div>
    );
  } else if (section.type === 'videos') {
    body = (
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {section.items.map((v) => (
          <VideoCard
            key={v.id}
            video={v}
            watched={progress.watchedVideos.includes(v.id)}
            onPlay={() => {
              setPlaying(v);
              if (!progress.watchedVideos.includes(v.id)) toggle('watchedVideos', v.id);
            }}
            onToggleWatched={() => toggle('watchedVideos', v.id)}
          />
        ))}
      </div>
    );
  } else {
    body = (
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {section.items.map((f) => (
          <ResourceCard key={f.id} item={f} used={progress.usedFiles.includes(f.id)} onToggleUsed={() => toggle('usedFiles', f.id)} />
        ))}
      </div>
    );
  }

  return (
    <>
      {!isOwned && <LockedBanner product={product} />}
      <BackLink to={`/dashboard/${productId}`} label={product.title} />
      <div className="mb-7 mt-5 flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ew-navy text-ew-yellow">
          <Icon className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-ew-ink">{section.title}</h1>
          <p className="mt-1 text-ew-muted">{section.description}</p>
        </div>
      </div>
      {body}
      <VideoModal video={playing} onClose={() => setPlaying(null)} />
    </>
  );
}

function Blocks({ content }) {
  return content.map((b, i) => {
    if (b.h) return <h2 key={i} className="mt-8 text-xl font-bold text-ew-ink first:mt-0">{b.h}</h2>;
    if (b.code) return <p key={i} className="mt-3"><code className="rounded-lg bg-ew-bg px-2.5 py-1 font-mono text-[15px] text-ew-ink">{b.code}</code></p>;
    if (b.list) {
      return (
        <ul key={i} className="mt-3 list-disc space-y-1.5 pl-6 text-ew-ink">
          {b.list.map((li) => <li key={li}>{li}</li>)}
        </ul>
      );
    }
    return <p key={i} className="mt-3 leading-relaxed text-ew-ink">{b.p}</p>;
  });
}

export function ModuleReaderPage({ moduleId }) {
  const { owned, progress, setProgress } = useMember();
  const mod = MODULES[moduleId];
  if (!mod) return <NotFound />;
  const product = productById(mod.productId);
  const isOwned = owned.includes(mod.productId);
  const section = mod.sectionId ? findSection(mod.productId, mod.sectionId) : null;
  const back = section
    ? { to: `/dashboard/${mod.productId}/${section.id}`, label: section.title }
    : { to: '/dashboard/materials', label: 'Semua materi' };
  const done = progress.completedModules.includes(moduleId);

  return (
    <>
      {!isOwned && <LockedBanner product={product} />}
      <BackLink {...back} />
      {isOwned ? (
        <Card className="mx-auto mt-6 max-w-[768px] p-6 sm:p-10">
          <p className="flex items-center gap-1.5 text-sm text-ew-muted"><Clock3 className="h-4 w-4" /> {mod.minutes} menit baca</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ew-ink sm:text-[34px]">{mod.title}</h1>
          <p className="mt-2 text-lg text-ew-muted">{mod.summary}</p>
          <hr className="my-7 border-ew-line" />
          <Blocks content={mod.content} />
          <div className="mt-10 flex justify-end">
            {done ? (
              <button
                type="button"
                onClick={() => setProgress((p) => ({ ...p, completedModules: toggleIn(p.completedModules, moduleId) }))}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-5 py-3 font-bold text-emerald-700"
              >
                <CheckCircle2 className="h-5 w-5" /> Udah selesai
              </button>
            ) : (
              <YellowButton onClick={() => setProgress((p) => ({ ...p, completedModules: toggleIn(p.completedModules, moduleId) }))}>
                <CheckCircle2 className="h-5 w-5" /> Tandai Selesai
              </YellowButton>
            )}
          </div>
        </Card>
      ) : (
        <div className="mt-6"><LockedPanel product={product} /></div>
      )}
    </>
  );
}

export function MaterialsListPage() {
  const { progress } = useMember();
  return (
    <>
      <PageTitle title="Materi Karier" subtitle="Panduan singkat buat nyiapin CV dan interview." />
      <div className="grid gap-4 lg:grid-cols-2">
        {CAREER_GUIDE_IDS.map((id) => {
          const m = MODULES[id];
          const done = progress.completedModules.includes(id);
          return (
            <a key={id} {...linkProps(`/dashboard/materials/${id}`)} className="flex gap-4 rounded-2xl border border-ew-line bg-white p-5 hover:shadow-md">
              <PlayCircle className="mt-0.5 h-8 w-8 shrink-0 text-ew-navy" />
              <span>
                <span className="block text-lg font-bold text-ew-ink">{m.title}</span>
                <span className="mt-1 block text-ew-muted">{m.summary}</span>
                <span className="mt-2 flex items-center gap-4 text-sm text-ew-muted">
                  <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" /> {m.minutes} menit</span>
                  {done && <span className="inline-flex items-center gap-1 font-semibold text-emerald-600"><CheckCircle2 className="h-3.5 w-3.5" /> Selesai</span>}
                </span>
              </span>
            </a>
          );
        })}
      </div>
    </>
  );
}

export function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-2xl font-bold text-ew-ink">Halaman nggak ketemu</p>
      <p className="mt-2 text-ew-muted">Mungkin link-nya salah atau materinya udah dipindah.</p>
      <a {...linkProps('/dashboard')} className="mt-6 inline-flex rounded-xl bg-ew-navy px-5 py-3 font-semibold text-white">
        Balik ke Beranda
      </a>
    </div>
  );
}
