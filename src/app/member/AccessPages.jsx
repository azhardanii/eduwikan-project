import {Loading} from '../Loading'
import {track} from '../pending'
import { notify } from '../popup';
import { Quiz } from './Quiz';
import { api } from '../session';
import { useEffect, useRef, useState } from 'react';
import {
  Award,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Copy,
  FileSpreadsheet,
  FileText,
  Lock,
  PlayCircle,
} from 'lucide-react';
import { NAV_EVENT, linkProps } from '../../router';
import { ACCESS_TYPES, accessMeta } from '../../data/catalog';
import { googleCopyUrl, youtubeEmbed } from '../catalogStore';
import { ProgressBar, Tag } from '../shared';
import { lessonCount, toggleIn, useMember } from './memberStore';
import { PdfViewer } from './PdfViewer';
import { BackLink, Card, LockedBanner, LockedPanel } from './ui';

export const ACCESS_ICON = {
  video: PlayCircle,
  quiz: Award,
  interactive: FileText,
  pdf: FileText,
  template: FileSpreadsheet,
  career: Briefcase,
};

export const accessPath = (item) => (item.type === 'career' ? '/dashboard/career' : `/dashboard/akses/${item.id}`);

function cardLabel(item) {
  if (item.type === 'interactive') return ACCESS_TYPES.interactive.label;
  if (item.type === 'pdf') return 'PDF';
  if (item.type === 'template') return 'Excel · Sheets';
  return `${ACCESS_TYPES[item.type].label} · ${accessMeta(item)}`;
}

export function AccessCard({ item, locked, index }) {
  const Icon = ACCESS_ICON[item.type];
  return (
    <a {...linkProps(accessPath(item))} className="group relative flex flex-col rounded-2xl border border-ew-line bg-white p-5 transition-shadow hover:shadow-md">
      {index != null && <span className="absolute right-5 top-5 text-sm text-ew-muted/70">{String(index).padStart(2, '0')}</span>}
      <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${locked ? 'bg-ew-bg text-ew-muted' : 'bg-ew-navy text-ew-yellow'}`}>
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="mt-5 text-lg font-bold text-ew-ink">{item.title}</h3>
      <p className="mt-1.5 flex-1 text-[15px] leading-relaxed text-ew-muted">{item.description}</p>
      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="text-ew-muted">
          {locked ? <span className="inline-flex items-center gap-1"><Lock className="h-3.5 w-3.5" /> Terkunci</span> : cardLabel(item)}
        </span>
        <ArrowRight className="h-4 w-4 text-ew-muted transition-transform group-hover:translate-x-0.5" />
      </div>
    </a>
  );
}

/* ------------------------------------------------------------------ */

export function ProductDetailPage({ productId }) {
  const { products, access, owned, progress, outlines } = useMember();
  const product = products.find((p) => p.id === productId);
  if (!product) return <NotFound />;
  const isOwned = owned.includes(productId);
  const items = product.accessIds.map((id) => access.find((a) => a.id === id)).filter(Boolean);
  const videoIds = items.filter((a) => a.type === 'video').flatMap((a) => a.videos.map((v) => v.id));
  const watched = videoIds.filter((id) => progress.watchedVideos.includes(id)).length;
  const lessons = lessonCount(items.flatMap((item) => outlines[item.id] || []), progress);
  const done = watched + lessons.done;
  const total = videoIds.length + lessons.total;
  const summary = [
    videoIds.length && `${watched} dari ${videoIds.length} video ditonton`,
    lessons.total && `${lessons.done} dari ${lessons.total} topik dipelajari`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <>
      {!isOwned && <LockedBanner product={product} />}
      <section
        className="rounded-3xl bg-ew-navy p-7 text-white sm:p-8"
        style={{ backgroundImage: 'radial-gradient(ellipse at 100% 0%, rgba(255,211,42,0.14), transparent 45%)' }}
      >
        <p className="font-semibold text-ew-yellow">{product.emoji} {product.brand}</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-[32px]">{product.title}</h1>
        <p className="mt-2 max-w-[560px] text-white/75">{product.description}</p>
        {isOwned && total > 0 && (
          <div className="mt-7">
            <div className="mb-2 flex justify-between text-[15px]">
              <span className="text-white/80">{summary}</span>
              <span className="font-bold text-ew-yellow">{Math.round((done / total) * 100)}%</span>
            </div>
            <ProgressBar value={(done / total) * 100} dark />
          </div>
        )}
      </section>

      <h2 className="mt-9 text-xl font-bold text-ew-ink">Isi {product.short}</h2>
      <p className="mt-1 text-ew-muted">{isOwned ? 'Pilih yang mau kamu buka.' : 'Ini semua yang kamu dapet kalau beli produk ini.'}</p>
      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item, i) => <AccessCard key={item.id} item={item} locked={!isOwned} index={i + 1} />)}
        {items.length === 0 && <p className="text-ew-muted">Isi produk ini lagi disiapin admin.</p>}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */

function NotReady({ text }) {
  return <p className="rounded-2xl border border-dashed border-ew-line bg-white px-6 py-12 text-center text-ew-muted">{text}</p>;
}

function YouTubePlayer({ src, title }) {
  const [loaded,setLoaded]=useState('');
  // YouTube requires the site origin (error 153). Keep no-referrer elsewhere.
  return (
    <div className="relative h-full w-full bg-slate-950">
    {loaded !== src && <Loading fill>Memuat video…</Loading>}
    <iframe
      onLoad={()=>setLoaded(src)}
      key={src}
      referrerPolicy="strict-origin-when-cross-origin"
      src={src}
      title={title}
      className="h-full w-full"
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
      allowFullScreen
    />
    </div>
  );
}

function VideoCourse({ item }) {
  const { progress, setProgress } = useMember();
  const [current, setCurrent] = useState(() => item.videos.find((v) => v.url)?.id || item.videos[0]?.id);
  const video = item.videos.find((v) => v.id === current);
  const embed = video && youtubeEmbed(video.url);
  const markWatched = (id) => setProgress((p) => (p.watchedVideos.includes(id) ? p : { ...p, watchedVideos: [...p.watchedVideos, id] }));
  const watched = item.videos.filter((v) => progress.watchedVideos.includes(v.id)).length;

  if (item.videos.length === 0) return <NotReady text="Video-nya lagi disiapin admin." />;

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
      <div>
        <div className="aspect-video overflow-hidden rounded-2xl bg-ew-navy-deep">
          {embed ? (
            <YouTubePlayer src={embed} title={video.title} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
              <PlayCircle className="h-10 w-10 text-ew-yellow" />
              <p className="mt-3 font-semibold">Video ini lagi disiapin admin</p>
            </div>
          )}
        </div>
        {video && (
          <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
            <h2 className="text-xl font-bold text-ew-ink">{video.title}</h2>
            {embed && (
              <button
                type="button"
                onClick={() => setProgress((p) => ({ ...p, watchedVideos: toggleIn(p.watchedVideos, video.id) }))}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${progress.watchedVideos.includes(video.id) ? 'bg-emerald-50 text-emerald-700' : 'border border-ew-line text-ew-ink hover:bg-ew-bg'}`}
              >
                <CheckCircle2 className="h-4 w-4" /> {progress.watchedVideos.includes(video.id) ? 'Udah ditonton' : 'Tandai udah ditonton'}
              </button>
            )}
          </div>
        )}
      </div>
      <Card className="h-fit overflow-hidden">
        <p className="border-b border-ew-line px-4 py-3 text-sm font-semibold text-ew-muted">{watched}/{item.videos.length} video ditonton</p>
        <ol className="max-h-[60vh] divide-y divide-ew-line overflow-y-auto">
          {item.videos.map((v, i) => {
            const active = v.id === current;
            const done = progress.watchedVideos.includes(v.id);
            return (
              <li key={v.id}>
                <button
                  type="button"
                  onClick={() => { setCurrent(v.id); if (v.url) markWatched(v.id); }}
                  aria-current={active ? 'true' : undefined}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left ${active ? 'bg-ew-navy-soft' : 'hover:bg-ew-bg'}`}
                >
                  <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done ? 'bg-emerald-600 text-white' : 'bg-ew-bg text-ew-ink'}`}>
                    {done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className={`block text-[15px] leading-snug ${active ? 'font-semibold text-ew-ink' : 'text-ew-ink'}`}>{v.title}</span>
                    {!v.url && <span className="text-xs text-ew-muted">Segera</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </Card>
    </div>
  );
}

function TemplateView({ item }) {
  const { progress, setProgress } = useMember();
  const tutorial = item.tutorial || { kind: 'none' };
  const tutorialEmbed = tutorial.kind === 'video' && youtubeEmbed(tutorial.url);
  return (
    <div className="space-y-6">
      <Card className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><FileSpreadsheet className="h-6 w-6" /></span>
          <div>
            <p className="font-bold text-ew-ink">Bikin salinan template ke Google Drive kamu</p>
            <p className="mt-1 text-[15px] text-ew-muted">Klik tombolnya, login Google, lalu pilih “Buat salinan”. Salinannya milikmu dan bebas kamu edit.</p>
          </div>
        </div>
        {item.sheetUrl ? (
          <a
            href={googleCopyUrl(item.sheetUrl)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => !progress.usedFiles.includes(item.id) && setProgress((p) => ({ ...p, usedFiles: [...p.usedFiles, item.id] }))}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-ew-navy px-6 py-3 font-semibold text-white hover:bg-ew-navy-deep"
          >
            <Copy className="h-4 w-4" /> Buat Salinan
          </a>
        ) : (
          <span className="shrink-0 rounded-xl bg-ew-bg px-5 py-3 text-sm text-ew-muted">Link template lagi disiapin admin</span>
        )}
      </Card>

      {tutorial.kind !== 'none' && (
        <section>
          <h2 className="mb-3 text-lg font-bold text-ew-ink">Tutorial pakai template</h2>
          {tutorial.kind === 'video' && (
            tutorialEmbed ? (
              <div className="aspect-video overflow-hidden rounded-2xl bg-ew-navy-deep">
                <YouTubePlayer src={tutorialEmbed} title={`Tutorial ${item.title}`} />
              </div>
            ) : <NotReady text="Video tutorial lagi disiapin admin." />
          )}
          {tutorial.kind === 'pdf' && <PdfViewer pdf={tutorial.pdf} />}
        </section>
      )}
    </div>
  );
}

const noOutline = [];

export function InteractiveViewer({ fileId, title, source, outline = noOutline, done, onCheck, jump }) {
  const [ready,setReady]=useState(false);
  const reader = useRef(null);
  const dialog = useRef(null);
  const [videoId, setVideoId] = useState(null);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    async function lessonAction(event) {
      if (!reader.current || event.source !== reader.current.contentWindow || event.origin !== 'null') return;
      const data = event.data;
      if (data?.type === 'lesson-ready') {setReady(true);return;}
      if (data?.type === 'lesson-check') {
        if (typeof data.key === 'string' && typeof data.done === 'boolean') checked.current?.(data.key, data.done);
        return;
      }
      if (data?.type === 'lesson-practice') {
        if (!navigator.userActivation.isActive ||
            typeof data.name !== 'string' || !/^(?:00[1-9]|0[1-9][0-9]|100) Latihan Rumus [A-Z0-9]{1,32}\.xlsx$/.test(data.name) ||
            typeof data.task !== 'string' || data.task.length > 300 ||
            typeof data.formula !== 'string' || data.formula.length > 1000) return;
        try {
          const file = await track(async()=> (await import('./excelPractice')).workbook(data));
          const url = URL.createObjectURL(file);
          const link = document.createElement('a');
          link.download = data.name;
          link.href = url;
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 60000);
        } catch {
          notify({ title: 'File latihan gagal dibuat', text: 'Coba klik tombol unduhnya sekali lagi.' });
        }
        return;
      }
      if (data?.type !== 'lesson-short' || typeof data.id !== 'string' || !/^[A-Za-z0-9_-]{11}$/.test(data.id)) return;
      setVideoId(data.id);
      setWide(data.wide === true);
      dialog.current.showModal();
    }
    window.addEventListener('message', lessonAction);
    return () => window.removeEventListener('message', lessonAction);
  }, []);
  const checked = useRef(onCheck);
  checked.current = onCheck;
  useEffect(() => {
    if (!ready || !outline.length) return;
    const items = outline.flatMap((s) => s.items.map((item) => ({ ...item, section: s.title })));
    reader.current.contentWindow.postMessage({ type: 'lesson-outline', items, done: done || [] }, '*');
  }, [ready, outline, done]);
  useEffect(() => {
    if (!ready || !outline.length) return;
    const go = (event) => {
      const section = outline[Number(new URLSearchParams(window.location.search).get('bagian')) - 1];
      if (section) reader.current?.contentWindow.postMessage({ type: 'lesson-go', section: section.title, instant: !event }, '*');
    };
    go();
    // Clicking the same section again must scroll back to it, although the URL stays the same.
    window.addEventListener(NAV_EVENT, go);
    window.addEventListener('popstate', go);
    return () => {
      window.removeEventListener(NAV_EVENT, go);
      window.removeEventListener('popstate', go);
    };
  }, [ready, outline]);
  useEffect(() => {
    if (ready && jump) reader.current.contentWindow.postMessage({ type: 'lesson-go', section: jump.section }, '*');
  }, [ready, jump]);
  const [html, setHtml] = useState(source ?? null);
  useEffect(() => {
    if (source != null) return;
    let active = true;
    api('/files/' + fileId)
      .then((blob) => blob.text())
      .then((text) => { if (active) setHtml(text); })
      .catch(() => { if (active) setHtml(''); });
    return () => { active = false; };
  }, [fileId,source]);

  if (html === '') return <NotReady text="Materi gagal dibuka. Coba muat ulang halaman." />;
  return (
    <>
      <div className="relative h-full">
      {!ready && <Loading fill>{html === null ? 'Mengunduh materi…' : 'Menyiapkan halaman…'}</Loading>}
      {html !== null && <iframe
        ref={reader}
        title={title}
        sandbox="allow-scripts allow-downloads allow-popups allow-popups-to-escape-sandbox"
        allowFullScreen
        src="/api/reader"
        className="block h-full w-full bg-white"
        onLoad={(event) => {
          const frame = event.currentTarget;
          if (frame.dataset.sent) { setReady(true); return; }
          frame.dataset.sent = 'true';
          frame.contentWindow.postMessage(html, '*');
        }}
      />}
      </div>
      <dialog
        ref={dialog}
        aria-label="Video pembahasan"
        onClose={() => setVideoId(null)}
        onClick={e => { if (e.target === e.currentTarget) dialog.current.close(); }}
        className={`m-auto ${wide ? 'w-[min(94vw,130dvh,960px)]' : 'w-[min(94vw,46dvh)]'} overflow-hidden rounded-xl bg-ew-navy p-0 text-white backdrop:bg-black/70`}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3 text-sm font-bold">
          {videoId && <a href={`https://www.youtube.com/${wide ? 'watch?v=' : 'shorts/'}${videoId}`} target="_blank" rel="noopener noreferrer" className="text-ew-yellow">Buka di YouTube</a>}
          <button type="button" onClick={() => dialog.current.close()}>Tutup</button>
        </div>
        <div className={`${wide ? 'aspect-video' : 'aspect-[9/16]'} w-full bg-black`}>
          {videoId && <YouTubePlayer title="Video pembahasan" src={`https://www.youtube.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`} />}
        </div>
      </dialog>
    </>
  );
}

export function AccessViewerPage({ accessId }) {
  const { products, access, unlocked, owned, outlines, progress, setProgress } = useMember();
  const item = access.find((a) => a.id === accessId);
  if (!item || item.type === 'career') return <NotFound />;
  const parents = products.filter(p => p.accessIds.includes(item.id));
  const parent = parents.find(p => owned.includes(p.id)) || parents[0];
  const allowed = unlocked.has(item.id);
  if (allowed && item.type === 'interactive') {
    const outline = outlines[item.id];
    const check = (key, done) => {
      if (!outline?.some((s) => s.items.some((topic) => topic.key === key))) return;
      setProgress((p) => {
        const rest = (p.lessons || []).filter((k) => k !== key);
        return { ...p, lessons: done ? [...rest, key] : rest };
      });
    };
    return (
      <InteractiveViewer
        key={item.page.fileId}
        fileId={item.page.fileId}
        title={item.title}
        outline={outline}
        done={progress.lessons}
        onCheck={check}
      />
    );
  }
  const Icon = ACCESS_ICON[item.type];

  return (
    <>
      {!allowed && parent && <LockedBanner product={parent} />}
      {parent && <BackLink to={`/dashboard/p/${parent.id}`} label={parent.title} />}
      <div className="mb-7 mt-5 flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ew-navy text-ew-yellow"><Icon className="h-6 w-6" /></span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-ew-ink">{item.title}</h1>
            <Tag>{ACCESS_TYPES[item.type].label}</Tag>
          </div>
          <p className="mt-1 text-ew-muted">{item.description}</p>
        </div>
      </div>
      {!allowed && (parent ? <LockedPanel product={parent} /> : <NotReady text="Akses ini belum dimasukkan ke produk mana pun." />)}
      {allowed && item.type === 'video' && <VideoCourse item={item} />}
      {allowed && item.type === 'quiz' && <Quiz item={item} />}
      {allowed && item.type === 'pdf' && <PdfViewer pdf={item.pdf} />}
      {allowed && item.type === 'template' && <TemplateView item={item} />}
    </>
  );
}

export function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-2xl font-bold text-ew-ink">Halaman nggak ketemu</p>
      <p className="mt-2 text-ew-muted">Mungkin link-nya salah atau isinya udah dipindah admin.</p>
      <a {...linkProps('/dashboard')} className="mt-6 inline-flex rounded-xl bg-ew-navy px-5 py-3 font-semibold text-white">Balik ke Beranda</a>
    </div>
  );
}
