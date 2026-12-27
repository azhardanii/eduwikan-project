import { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  Link2,
  Lock,
  Play,
  Presentation,
  ShoppingBag,
  X,
} from 'lucide-react';
import { linkProps } from '../../router';
import { formatRupiah } from '../../data/appData';
import { FORMAT_LABEL } from '../../data/productContent';
import { downloadUrl, googleCopyUrl, resolveUrl } from '../contentStore';
import { Tag } from '../shared';
import { useMember } from './memberStore';

export function PageTitle({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-[28px] font-extrabold tracking-tight text-ew-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-ew-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function BackLink({ to, label }) {
  return (
    <a {...linkProps(to)} className="inline-flex items-center gap-2 text-[15px] font-medium text-ew-muted hover:text-ew-ink">
      <ArrowLeft className="h-4 w-4" /> {label}
    </a>
  );
}

export function Card({ className = '', children }) {
  return <div className={`rounded-2xl border border-ew-line bg-white shadow-[0_1px_2px_rgba(9,31,66,0.04)] ${className}`}>{children}</div>;
}

export function YellowButton({ children, className = '', ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-ew-yellow px-5 py-3 text-[15px] font-bold text-ew-ink shadow-sm transition-colors hover:bg-ew-yellow-hover ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/** Yellow strip shown above every page of a product the member hasn't bought. */
export function LockedBanner({ product }) {
  const { openCheckout } = useMember();
  return (
    <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex items-center gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ew-yellow text-ew-ink">
          <Lock className="h-5 w-5" />
        </span>
        <div>
          <p className="font-bold text-ew-ink">{product.title} masih kekunci</p>
          <p className="text-sm text-ew-muted">Beli sekali, semua isinya langsung kebuka di akun ini.</p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => openCheckout(product)}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-ew-navy px-5 py-3 text-[15px] font-bold text-white hover:bg-ew-navy-deep"
      >
        <ShoppingBag className="h-4 w-4" /> Beli {formatRupiah(product.price)}
      </button>
    </div>
  );
}

/** Replaces page content when the member doesn't own the product. */
export function LockedPanel({ product }) {
  const { openCheckout } = useMember();
  return (
    <div className="rounded-2xl border border-dashed border-ew-line bg-white px-6 py-14 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-ew-navy text-ew-yellow">
        <Lock className="h-6 w-6" />
      </span>
      <p className="mt-5 text-xl font-bold text-ew-ink">Bagian ini buat pemilik {product.title}</p>
      <p className="mx-auto mt-2 max-w-[440px] text-ew-muted">
        Begitu pembayaranmu masuk, halaman ini otomatis kebuka. Nggak perlu nunggu admin.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <YellowButton onClick={() => openCheckout(product)}>
          <ShoppingBag className="h-4 w-4" /> Beli {formatRupiah(product.price)}
        </YellowButton>
        <a {...linkProps('/dashboard/produk')} className="rounded-xl border border-ew-line px-5 py-3 text-[15px] font-semibold text-ew-ink hover:bg-ew-bg">
          Lihat Semua Produk
        </a>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const FORMAT_ICON = {
  Sheet: [FileSpreadsheet, 'text-emerald-600 bg-emerald-50'],
  Doc: [FileText, 'text-sky-600 bg-sky-50'],
  PDF: [FileText, 'text-rose-600 bg-rose-50'],
  Slide: [Presentation, 'text-orange-600 bg-orange-50'],
  Link: [Link2, 'text-ew-ink bg-ew-navy-soft'],
};

function FilePreview({ format }) {
  const [Icon, tone] = FORMAT_ICON[format] || FORMAT_ICON.Doc;
  return (
    <div className="flex h-[200px] items-center justify-center bg-ew-bg">
      <div className="w-[64%] rounded-xl bg-white p-4 shadow-sm">
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tone}`}>
          <Icon className="h-4 w-4" />
        </span>
        <div className="mt-4 h-1.5 w-2/3 rounded-full bg-ew-line" />
        <div className="mt-2 h-1.5 w-full rounded-full bg-ew-bg" />
        <div className="mt-2 h-1.5 w-5/6 rounded-full bg-ew-bg" />
        <div className="mt-2 h-1.5 w-3/5 rounded-full bg-ew-bg" />
      </div>
    </div>
  );
}

const primaryBtn = 'flex items-center justify-center gap-2 rounded-xl bg-ew-navy py-2.5 font-semibold text-white hover:bg-ew-navy-deep';
const secondaryBtn = 'flex items-center justify-center gap-2 rounded-xl border border-ew-line py-2.5 font-semibold text-ew-ink hover:bg-ew-bg';

/** Buttons per format: PDF = lihat + download, Google file = buat salinan (link diubah ke /copy), Link = buka. */
function ResourceActions({ item, onOpen }) {
  const ext = { target: '_blank', rel: 'noopener noreferrer', onClick: onOpen };
  if (item.format === 'PDF') {
    return (
      <div className="mt-5 grid grid-cols-2 gap-2">
        <a href={resolveUrl(item.url)} {...ext} className={primaryBtn}><Eye className="h-4 w-4" /> Lihat PDF</a>
        <a href={downloadUrl(item.url)} download {...ext} className={secondaryBtn}><Download className="h-4 w-4" /> Download</a>
      </div>
    );
  }
  if (['Sheet', 'Doc', 'Slide'].includes(item.format)) {
    return (
      <>
        <a href={googleCopyUrl(item.url)} {...ext} className={`mt-5 ${primaryBtn}`}><Copy className="h-4 w-4" /> Buat Salinan</a>
        <p className="mt-2 text-center text-xs text-ew-muted">Salinan masuk ke Google Drive kamu dan bebas kamu edit.</p>
      </>
    );
  }
  return <a href={item.url} {...ext} className={`mt-5 ${primaryBtn}`}><ExternalLink className="h-4 w-4" /> Buka Link</a>;
}

/** Card for a PDF, Google Sheets/Docs/Slides template, or link. */
export function ResourceCard({ item, used, onToggleUsed, showUsedBadge = false }) {
  return (
    <Card className="relative flex flex-col overflow-hidden">
      {showUsedBadge && used && (
        <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white">
          <CheckCircle2 className="h-3.5 w-3.5" /> Sudah dipakai
        </span>
      )}
      <FilePreview format={item.format} />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-2">
          <Tag>{FORMAT_LABEL[item.format] || item.format}</Tag>
          <Tag tone="yellow">{item.language}</Tag>
        </div>
        <h3 className="mt-3 text-lg font-bold text-ew-ink">{item.title}</h3>
        <p className="mt-1.5 flex-1 text-[15px] leading-relaxed text-ew-muted">{item.description}</p>
        {item.url ? (
          <>
            <ResourceActions item={item} onOpen={() => !used && onToggleUsed()} />
            <button type="button" onClick={onToggleUsed} className="mt-3 text-sm font-medium text-ew-muted hover:text-ew-ink">
              {used ? 'Tandai belum dipakai' : 'Tandai sudah dipakai'}
            </button>
          </>
        ) : (
          <p className="mt-5 rounded-xl bg-ew-bg py-2.5 text-center text-sm text-ew-muted">File-nya lagi disiapin admin</p>
        )}
      </div>
    </Card>
  );
}

export function VideoCard({ video, watched, onPlay, onToggleWatched }) {
  return (
    <Card className="flex flex-col overflow-hidden">
      <button type="button" onClick={onPlay} className="group flex h-[200px] items-center justify-center bg-ew-navy" aria-label={`Putar ${video.title}`}>
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ew-yellow transition-transform group-hover:scale-110">
          <Play className="ml-0.5 h-6 w-6 fill-ew-ink text-ew-ink" />
        </span>
      </button>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-2">
          <Tag>Video</Tag>
          <Tag tone="yellow">{video.language}</Tag>
          {watched && <Tag tone="green">Sudah ditonton</Tag>}
        </div>
        <h3 className="mt-3 text-lg font-bold text-ew-ink">{video.title}</h3>
        <p className="mt-1.5 flex-1 text-[15px] leading-relaxed text-ew-muted">{video.description}</p>
        <button type="button" onClick={onPlay} className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-ew-navy py-2.5 font-semibold text-white hover:bg-ew-navy-deep">
          <Play className="h-4 w-4" /> Tonton Video
        </button>
        <button type="button" onClick={onToggleWatched} className="mt-3 text-sm font-medium text-ew-muted hover:text-ew-ink">
          {watched ? 'Tandai belum ditonton' : 'Tandai sudah ditonton'}
        </button>
      </div>
    </Card>
  );
}

/** Turns a YouTube (unlisted is fine) / Google Drive / MP4 link into something playable inline. */
function toEmbed(url) {
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  if (yt) return { kind: 'iframe', src: `https://www.youtube.com/embed/${yt[1]}?autoplay=1&rel=0&modestbranding=1` };
  const drive = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  if (drive) return { kind: 'iframe', src: `https://drive.google.com/file/d/${drive[1]}/preview` };
  return { kind: 'video', src: resolveUrl(url) };
}

export function VideoModal({ video, onClose }) {
  useEffect(() => {
    if (!video) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [video, onClose]);
  if (!video) return null;
  const embed = video.url ? toEmbed(video.url) : null;
  return (
    <div role="dialog" aria-modal="true" aria-label={video.title} className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ew-ink/70 backdrop-blur-sm" onClick={onClose} />
      <div className="animate-fade-slide relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-ew-line px-5 py-3">
          <p className="truncate font-bold text-ew-ink">{video.title}</p>
          <button type="button" onClick={onClose} aria-label="Tutup video" className="rounded-lg p-1.5 hover:bg-ew-bg">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="aspect-video bg-ew-navy-deep">
          {embed?.kind === 'iframe' && (
            <iframe src={embed.src} title={video.title} className="h-full w-full" allow="autoplay; encrypted-media; fullscreen" allowFullScreen />
          )}
          {embed?.kind === 'video' && <video src={embed.src} controls autoPlay className="h-full w-full" />}
          {!embed && (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center text-white">
              <Play className="h-10 w-10 text-ew-yellow" />
              <p className="mt-3 font-semibold">Video lagi disiapin admin</p>
              <p className="mt-1 text-sm text-white/60">Begitu link videonya diisi, langsung bisa diputar di sini.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function SectionCardLink({ to, index, icon: Icon, title, description, meta, locked }) {
  return (
    <a
      {...linkProps(to)}
      className="group relative flex flex-col rounded-2xl border border-ew-line bg-white p-5 transition-shadow hover:shadow-md"
    >
      <span className="absolute right-5 top-5 text-sm text-ew-muted/70">{String(index).padStart(2, '0')}</span>
      <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${locked ? 'bg-ew-bg text-ew-muted' : 'bg-ew-navy text-ew-yellow'}`}>
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="mt-5 text-lg font-bold text-ew-ink">{title}</h3>
      <p className="mt-1.5 flex-1 text-[15px] leading-relaxed text-ew-muted">{description}</p>
      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="text-ew-muted">
          {locked ? (
            <span className="inline-flex items-center gap-1"><Lock className="h-3.5 w-3.5" /> Terkunci</span>
          ) : (
            meta
          )}
        </span>
        <ArrowRight className="h-4 w-4 text-ew-muted transition-transform group-hover:translate-x-0.5" />
      </div>
    </a>
  );
}
