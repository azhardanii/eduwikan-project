import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  FileSpreadsheet,
  FileText,
  Link2,
  Pencil,
  PlayCircle,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { formatRupiah } from '../../data/appData';
import { ACCESS_TYPES, accessMeta } from '../../data/catalog';
import { googleCopyUrl, isGoogleFileUrl, mayarSlug, youtubeId } from '../catalogStore';
import { MAX_PDF_BYTES, deletePdf, formatBytes, savePdf } from '../pdfStore';
import { Tag } from '../shared';
import { useAdmin } from './adminStore';
import { ConfirmModal, IconBtn, Modal, Panel, SearchBox, Title, YellowBtn, inputCls } from './AdminPages';

const TYPE_ICON = { video: PlayCircle, pdf: FileText, template: FileSpreadsheet, career: Briefcase };
const TYPE_TONE = { video: 'red', pdf: 'blue', template: 'green', career: 'purple' };
const uid = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Things an access item still needs before members can use it. */
function missingParts(item) {
  if (item.type === 'video') {
    const empty = item.videos.filter((v) => !youtubeId(v.url)).length;
    return item.videos.length === 0 ? ['Belum ada video'] : empty ? [`${empty} video belum ada link`] : [];
  }
  if (item.type === 'pdf') return item.pdf ? [] : ['PDF belum diunggah'];
  if (item.type === 'template') {
    const out = item.sheetUrl ? [] : ['Link template kosong'];
    if (item.tutorial?.kind === 'video' && !youtubeId(item.tutorial.url)) out.push('Link tutorial kosong');
    if (item.tutorial?.kind === 'pdf' && !item.tutorial.pdf) out.push('PDF tutorial belum diunggah');
    return out;
  }
  return [];
}

/* =========================================================================
 * Produk
 * ========================================================================= */

/** Dropdown with checkboxes: which access items a product unlocks. */
function AccessPicker({ value, onChange }) {
  const { access } = useAdmin();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const toggle = (id) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  const move = (i, d) => {
    const next = [...value];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  const filtered = access.filter((a) => !q || a.title.toLowerCase().includes(q));

  return (
    <div>
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className={`${inputCls} flex items-center justify-between text-left`}
        >
          <span className={value.length ? 'text-ew-ink' : 'text-ew-muted'}>
            {value.length ? `${value.length} akses dipilih` : 'Pilih akses member...'}
          </span>
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && (
          <div className="absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-xl border border-ew-line bg-white shadow-xl">
            <div className="border-b border-ew-line p-2">
              <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari file akses..." className="w-full rounded-lg bg-ew-bg px-3 py-2 text-[15px] outline-none" />
            </div>
            <ul className="max-h-64 overflow-y-auto py-1">
              {filtered.map((a) => {
                const Icon = TYPE_ICON[a.type];
                const checked = value.includes(a.id);
                return (
                  <li key={a.id}>
                    <label className="flex cursor-pointer items-center gap-3 px-3 py-2.5 hover:bg-ew-bg">
                      <input type="checkbox" checked={checked} onChange={() => toggle(a.id)} className="h-4 w-4 accent-ew-navy" />
                      <Icon className="h-4 w-4 shrink-0 text-ew-muted" />
                      <span className="min-w-0 flex-1 truncate text-[15px] text-ew-ink">{a.title}</span>
                      <Tag tone={TYPE_TONE[a.type]}>{ACCESS_TYPES[a.type].short}</Tag>
                    </label>
                  </li>
                );
              })}
              {filtered.length === 0 && <li className="px-3 py-4 text-center text-sm text-ew-muted">Nggak ketemu. Bikin dulu di menu File Akses.</li>}
            </ul>
            <div className="border-t border-ew-line p-2 text-right">
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg bg-ew-navy px-4 py-1.5 text-sm font-semibold text-white">Selesai</button>
            </div>
          </div>
        )}
      </div>
      {value.length > 0 && (
        <ol className="mt-2.5 space-y-1.5">
          {value.map((id, i) => {
            const a = access.find((x) => x.id === id);
            if (!a) return null;
            const Icon = TYPE_ICON[a.type];
            return (
              <li key={id} className="flex items-center gap-2.5 rounded-xl bg-ew-bg px-3 py-2">
                <span className="w-5 text-sm text-ew-muted">{i + 1}.</span>
                <Icon className="h-4 w-4 shrink-0 text-ew-muted" />
                <span className="min-w-0 flex-1 truncate text-[15px] text-ew-ink">{a.title}</span>
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Naikkan ${a.title}`} className="rounded p-1 text-ew-muted hover:text-ew-ink disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label={`Turunkan ${a.title}`} className="rounded p-1 text-ew-muted hover:text-ew-ink disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => toggle(id)} aria-label={`Lepas ${a.title}`} className="rounded p-1 text-ew-muted hover:text-rose-600"><X className="h-3.5 w-3.5" /></button>
              </li>
            );
          })}
        </ol>
      )}
      <p className="mt-1.5 text-xs text-ew-muted">Urutan di sini = urutan yang dilihat member.</p>
    </div>
  );
}

const EMPTY_PRODUCT = { title: '', short: '', emoji: '📦', brand: '', tagline: '', description: '', price: '', sellOnline: true, mayarUrl: '', features: [], accessIds: [] };

function ProductModal({ initial, onSave, onClose }) {
  const [form, setForm] = useState(() => ({ ...EMPTY_PRODUCT, ...initial, featuresText: (initial?.features || []).join('\n') }));
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const slug = mayarSlug(form.mayarUrl);

  const submit = (e) => {
    e.preventDefault();
    const { featuresText, ...rest } = form;
    onSave({
      ...rest,
      short: rest.short.trim() || rest.title.trim().split(/\s+/)[0],
      brand: rest.brand.trim() || `Eduwikan ${rest.short.trim() || rest.title.trim().split(/\s+/)[0]}`,
      price: Number(rest.price) || 0,
      features: featuresText.split('\n').map((l) => l.trim()).filter(Boolean),
    });
  };

  return (
    <Modal
      wide
      title={initial ? 'Edit Produk' : 'Tambah Produk'}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="rounded-xl border border-ew-line px-5 py-2.5 font-semibold">Batal</button>
          <button type="submit" form="product-form" className="rounded-xl bg-ew-navy px-5 py-2.5 font-semibold text-white">Simpan</button>
        </>
      }
    >
      <form id="product-form" onSubmit={submit} className="space-y-5">
        <fieldset className="rounded-2xl border border-ew-line p-4">
          <legend className="px-1 text-sm font-bold text-ew-ink">1. Produk di Mayar</legend>
          <label className="block text-sm font-semibold text-ew-ink">Link produk Mayar
            <input value={form.mayarUrl} onChange={set('mayarUrl')} placeholder="https://tokokamu.myr.id/pl/nama-produk" className={`${inputCls} mt-1.5`} />
          </label>
          {form.mayarUrl && !slug && <p className="mt-1.5 text-xs font-medium text-rose-600">Itu bukan link produk Mayar (formatnya https://toko.myr.id/pl/nama-produk).</p>}
          {slug && (
            <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
              Produk <strong>{slug}</strong> terdeteksi. Setelah API key Mayar aktif, nama dan harga diambil otomatis dari Mayar. Untuk sekarang isi manual di bawah.
            </p>
          )}
          <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_180px]">
            <label className="block text-sm font-semibold text-ew-ink">Nama produk
              <input required value={form.title} onChange={set('title')} className={`${inputCls} mt-1.5`} />
            </label>
            <label className="block text-sm font-semibold text-ew-ink">Harga (Rp)
              <input required type="number" min="0" value={form.price} onChange={set('price')} className={`${inputCls} mt-1.5`} />
              <span className="mt-1 block text-xs font-normal text-ew-muted">{form.price ? formatRupiah(Number(form.price)) : '-'}</span>
            </label>
          </div>
        </fieldset>

        <fieldset className="rounded-2xl border border-ew-line p-4">
          <legend className="px-1 text-sm font-bold text-ew-ink">2. Akses yang didapat member</legend>
          <AccessPicker value={form.accessIds} onChange={(accessIds) => setForm({ ...form, accessIds })} />
        </fieldset>

        <fieldset className="rounded-2xl border border-ew-line p-4">
          <legend className="px-1 text-sm font-bold text-ew-ink">3. Tampilan di landing & dashboard</legend>
          <div className="grid gap-3 sm:grid-cols-[90px_1fr_1fr]">
            <label className="block text-sm font-semibold text-ew-ink">Ikon
              <input value={form.emoji} onChange={set('emoji')} maxLength={4} className={`${inputCls} mt-1.5 text-center`} />
            </label>
            <label className="block text-sm font-semibold text-ew-ink">Nama singkat (menu)
              <input value={form.short} onChange={set('short')} placeholder="Excel" className={`${inputCls} mt-1.5`} />
            </label>
            <label className="block text-sm font-semibold text-ew-ink">Tagline
              <input value={form.tagline} onChange={set('tagline')} className={`${inputCls} mt-1.5`} />
            </label>
          </div>
          <label className="mt-3 block text-sm font-semibold text-ew-ink">Deskripsi
            <textarea rows={2} value={form.description} onChange={set('description')} className={`${inputCls} mt-1.5`} />
          </label>
          <label className="mt-3 block text-sm font-semibold text-ew-ink">Poin fitur (satu per baris)
            <textarea rows={4} value={form.featuresText} onChange={set('featuresText')} placeholder={'Modul Excel\nVideo rumus dari 0'} className={`${inputCls} mt-1.5`} />
          </label>
          <label className="mt-3 flex items-center gap-2.5 text-[15px] text-ew-ink">
            <input type="checkbox" checked={form.sellOnline} onChange={set('sellOnline')} className="h-4 w-4 accent-ew-navy" />
            Jual online (tampil di landing page dengan tombol Beli)
          </label>
        </fieldset>
      </form>
    </Modal>
  );
}

export function ProductsPage() {
  const { products, setProducts, access, users, setUsers, showToast } = useAdmin();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  return (
    <>
      <Title
        title="Produk & Harga"
        subtitle="Produk yang dijual. Tiap produk memilih File Akses mana saja yang didapat pembelinya."
        action={<YellowBtn onClick={() => setEditing('new')}><Plus className="h-4 w-4" /> Tambah Produk</YellowBtn>}
      />
      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {products.map((p) => {
          const items = p.accessIds.map((id) => access.find((a) => a.id === id)).filter(Boolean);
          const buyers = users.filter((u) => u.products.includes(p.id)).length;
          return (
            <Panel key={p.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm text-ew-muted">{p.emoji} {p.short}</p>
                  <h2 className="mt-0.5 text-lg font-bold leading-snug text-ew-ink">{p.title}</h2>
                </div>
                <div className="flex shrink-0">
                  <IconBtn label={`Edit ${p.title}`} onClick={() => setEditing(p)}><Pencil className="h-4 w-4" /></IconBtn>
                  <IconBtn danger label={`Hapus ${p.title}`} onClick={() => setDeleting(p)}><Trash2 className="h-4 w-4" /></IconBtn>
                </div>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-ew-ink">{formatRupiah(p.price)}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {p.sellOnline ? <Tag tone="green">Dijual online</Tag> : <Tag tone="gray">Tidak dijual</Tag>}
                <Tag>{buyers} pembeli</Tag>
              </div>
              {p.mayarUrl && (
                <a href={p.mayarUrl} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center gap-1.5 truncate text-sm text-ew-muted hover:text-ew-ink">
                  <Link2 className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{mayarSlug(p.mayarUrl) || p.mayarUrl}</span>
                </a>
              )}
              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-ew-muted">Akses member ({items.length})</p>
              <ul className="mt-2 space-y-1.5">
                {items.map((a) => {
                  const Icon = TYPE_ICON[a.type];
                  return (
                    <li key={a.id} className="flex items-center gap-2 text-[15px] text-ew-ink">
                      <Icon className="h-4 w-4 shrink-0 text-ew-muted" /> <span className="truncate">{a.title}</span>
                    </li>
                  );
                })}
                {items.length === 0 && <li className="text-sm text-rose-600">Belum ada akses. Member yang beli nggak dapat apa-apa.</li>}
              </ul>
            </Panel>
          );
        })}
      </div>

      {editing && (
        <ProductModal
          initial={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(form) => {
            if (editing === 'new') {
              setProducts((list) => [...list, { ...form, id: uid('p') }]);
              showToast('Produk ditambahkan');
            } else {
              setProducts((list) => list.map((p) => (p.id === editing.id ? { ...form, id: p.id } : p)));
              showToast('Produk disimpan');
            }
            setEditing(null);
          }}
        />
      )}
      {deleting && (
        <ConfirmModal
          text={`Produk "${deleting.title}" dihapus dan aksesnya dicabut dari semua pembeli. File Akses-nya tetap ada.`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            setProducts((list) => list.filter((p) => p.id !== deleting.id));
            setUsers((list) => list.map((u) => ({ ...u, products: u.products.filter((id) => id !== deleting.id) })));
            showToast('Produk dihapus');
            setDeleting(null);
          }}
        />
      )}
    </>
  );
}

/* =========================================================================
 * File Akses
 * ========================================================================= */

/** Pick a PDF; keeps the File in form state until Simpan. */
function PdfInput({ current, pending, onPick, label = 'File PDF' }) {
  const ref = useRef(null);
  const [error, setError] = useState('');
  const shown = pending ? { name: pending.name, size: pending.size } : current;
  return (
    <div>
      <p className="text-sm font-semibold text-ew-ink">{label}</p>
      <button
        type="button"
        onClick={() => ref.current?.click()}
        className="mt-1.5 flex w-full items-center gap-3 rounded-xl border-2 border-dashed border-ew-line px-4 py-4 text-left hover:border-ew-navy hover:bg-ew-bg"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">{shown ? <FileText className="h-5 w-5" /> : <Upload className="h-5 w-5" />}</span>
        <span className="min-w-0">
          <span className="block truncate font-semibold text-ew-ink">{shown ? shown.name : 'Pilih file PDF'}</span>
          <span className="text-sm text-ew-muted">{shown ? `${formatBytes(shown.size)} · klik untuk ganti` : `Maksimal ${formatBytes(MAX_PDF_BYTES)}`}</span>
        </span>
      </button>
      <input
        ref={ref}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          if (file.type !== 'application/pdf') return setError('File-nya harus PDF.');
          if (file.size > MAX_PDF_BYTES) return setError(`Ukurannya kebesaran (maks ${formatBytes(MAX_PDF_BYTES)}).`);
          setError('');
          onPick(file);
        }}
      />
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
      <p className="mt-1.5 text-xs text-ew-muted">Isinya tampil langsung di dashboard member, tanpa perlu download.</p>
    </div>
  );
}

function LinkStatus({ ok, okText, badText }) {
  return ok
    ? <span className="mt-1 flex items-center gap-1 text-xs font-medium text-emerald-700"><CheckCircle2 className="h-3.5 w-3.5" /> {okText}</span>
    : <span className="mt-1 flex items-center gap-1 text-xs font-medium text-amber-700"><AlertTriangle className="h-3.5 w-3.5" /> {badText}</span>;
}

const TYPE_CHOICES = [
  ['video', PlayCircle, 'Video Course', 'Kumpulan video YouTube (Unlisted) yang ditonton berurutan.'],
  ['pdf', FileText, 'PDF', 'Upload PDF, isinya tampil langsung di dashboard member.'],
  ['template', FileSpreadsheet, 'Template Sheet', 'Link Google Sheets yang otomatis dibuat salinan, plus tutorial PDF atau video.'],
];

const blankAccess = (type) => ({
  type,
  title: '',
  description: '',
  ...(type === 'video' && { videos: [{ id: uid('v'), title: '', url: '' }] }),
  ...(type === 'pdf' && { pdf: null }),
  ...(type === 'template' && { sheetUrl: '', tutorial: { kind: 'none', url: '', pdf: null } }),
});

function AccessModal({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial);
  const [pendingPdf, setPendingPdf] = useState(null);
  const [pendingTutorialPdf, setPendingTutorialPdf] = useState(null);
  const [saving, setSaving] = useState(false);
  const [typeChosen, setTypeChosen] = useState(Boolean(initial?.type));
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setVideo = (i, patch) => setForm({ ...form, videos: form.videos.map((v, j) => (j === i ? { ...v, ...patch } : v)) });
  const moveVideo = (i, d) => {
    const next = [...form.videos];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setForm({ ...form, videos: next });
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const next = { ...form };
      if (next.type === 'pdf' && pendingPdf) {
        if (initial?.pdf?.fileId) await deletePdf(initial.pdf.fileId);
        next.pdf = await savePdf(pendingPdf);
      }
      if (next.type === 'template') {
        if (next.tutorial.kind === 'pdf' && pendingTutorialPdf) {
          if (initial?.tutorial?.pdf?.fileId) await deletePdf(initial.tutorial.pdf.fileId);
          next.tutorial = { ...next.tutorial, pdf: await savePdf(pendingTutorialPdf) };
        }
      }
      if (next.type === 'video') next.videos = next.videos.filter((v) => v.title.trim() || v.url.trim());
      onSave(next);
    } finally {
      setSaving(false);
    }
  };

  if (!typeChosen) {
    return (
      <Modal title="Tambah File Akses" onClose={onClose}>
        <p className="text-ew-muted">Pilih jenisnya dulu:</p>
        <div className="mt-4 space-y-3">
          {TYPE_CHOICES.map(([type, Icon, label, text]) => (
            <button
              key={type}
              type="button"
              onClick={() => { setForm(blankAccess(type)); setTypeChosen(true); }}
              className="flex w-full items-start gap-4 rounded-2xl border border-ew-line p-4 text-left hover:border-ew-navy hover:bg-ew-bg"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ew-navy text-ew-yellow"><Icon className="h-5 w-5" /></span>
              <span>
                <span className="block font-bold text-ew-ink">{label}</span>
                <span className="mt-0.5 block text-[15px] text-ew-muted">{text}</span>
              </span>
            </button>
          ))}
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      wide
      title={`${initial?.id ? 'Edit' : 'Tambah'} ${ACCESS_TYPES[form.type].label}`}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="rounded-xl border border-ew-line px-5 py-2.5 font-semibold">Batal</button>
          <button type="submit" form="access-form" disabled={saving} className="rounded-xl bg-ew-navy px-5 py-2.5 font-semibold text-white disabled:opacity-60">{saving ? 'Menyimpan...' : 'Simpan'}</button>
        </>
      }
    >
      <form id="access-form" onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-semibold text-ew-ink">Judul
          <input required value={form.title} onChange={set('title')} placeholder={form.type === 'video' ? 'Video Excel Rumus dari 0' : form.type === 'pdf' ? 'Modul Excel' : 'Template Rekap Absensi'} className={`${inputCls} mt-1.5`} />
        </label>
        <label className="block text-sm font-semibold text-ew-ink">Deskripsi singkat
          <textarea rows={2} value={form.description} onChange={set('description')} className={`${inputCls} mt-1.5`} />
        </label>

        {form.type === 'video' && (
          <div>
            <p className="text-sm font-semibold text-ew-ink">Daftar video</p>
            <p className="text-xs text-ew-muted">Upload ke YouTube dengan visibilitas <strong>Unlisted</strong> (jangan Public), lalu tempel link share-nya.</p>
            <ol className="mt-3 space-y-3">
              {form.videos.map((v, i) => (
                <li key={v.id} className="rounded-xl border border-ew-line p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ew-muted">Video {i + 1}</span>
                    <span className="flex">
                      <button type="button" disabled={i === 0} onClick={() => moveVideo(i, -1)} aria-label={`Naikkan video ${i + 1}`} className="rounded p-1.5 text-ew-muted hover:text-ew-ink disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                      <button type="button" disabled={i === form.videos.length - 1} onClick={() => moveVideo(i, 1)} aria-label={`Turunkan video ${i + 1}`} className="rounded p-1.5 text-ew-muted hover:text-ew-ink disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                      <button type="button" onClick={() => setForm({ ...form, videos: form.videos.filter((_, j) => j !== i) })} aria-label={`Hapus video ${i + 1}`} className="rounded p-1.5 text-ew-muted hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
                    </span>
                  </div>
                  <input value={v.title} onChange={(e) => setVideo(i, { title: e.target.value })} placeholder="Judul video" aria-label={`Judul video ${i + 1}`} className={`${inputCls} mt-2 py-2.5`} />
                  <input value={v.url} onChange={(e) => setVideo(i, { url: e.target.value })} placeholder="https://youtu.be/..." aria-label={`Link YouTube video ${i + 1}`} className={`${inputCls} mt-2 py-2.5`} />
                  {v.url && <LinkStatus ok={Boolean(youtubeId(v.url))} okText="Link YouTube valid" badText="Bukan link YouTube" />}
                </li>
              ))}
            </ol>
            <button type="button" onClick={() => setForm({ ...form, videos: [...form.videos, { id: uid('v'), title: '', url: '' }] })} className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-ew-line px-4 py-2 text-sm font-semibold hover:bg-ew-bg">
              <Plus className="h-4 w-4" /> Tambah video
            </button>
          </div>
        )}

        {form.type === 'pdf' && <PdfInput current={form.pdf} pending={pendingPdf} onPick={setPendingPdf} />}

        {form.type === 'template' && (
          <>
            <label className="block text-sm font-semibold text-ew-ink">Link Google Sheets
              <input value={form.sheetUrl} onChange={set('sheetUrl')} placeholder="https://docs.google.com/spreadsheets/d/..." className={`${inputCls} mt-1.5`} />
              {form.sheetUrl && (
                <LinkStatus ok={isGoogleFileUrl(form.sheetUrl)} okText={`Member dibuka ke: ${googleCopyUrl(form.sheetUrl)}`} badText="Bukan link Google Sheets/Docs/Slides" />
              )}
              <span className="mt-1 block text-xs font-normal text-ew-muted">Share file-nya: “Siapa saja yang memiliki link”, Viewer. Link otomatis diubah ke /copy supaya member langsung bikin salinan.</span>
            </label>
            <fieldset>
              <legend className="text-sm font-semibold text-ew-ink">Tutorial (opsional)</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {[['none', 'Tidak ada'], ['video', 'Video YouTube'], ['pdf', 'PDF']].map(([kind, label]) => (
                  <label key={kind} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-[15px] ${form.tutorial.kind === kind ? 'border-ew-navy bg-ew-navy-soft font-semibold' : 'border-ew-line'}`}>
                    <input type="radio" name="tutorial" checked={form.tutorial.kind === kind} onChange={() => setForm({ ...form, tutorial: { ...form.tutorial, kind } })} className="accent-ew-navy" />
                    {label}
                  </label>
                ))}
              </div>
              {form.tutorial.kind === 'video' && (
                <div className="mt-3">
                  <input value={form.tutorial.url} onChange={(e) => setForm({ ...form, tutorial: { ...form.tutorial, url: e.target.value } })} placeholder="https://youtu.be/... (Unlisted)" aria-label="Link video tutorial" className={inputCls} />
                  {form.tutorial.url && <LinkStatus ok={Boolean(youtubeId(form.tutorial.url))} okText="Link YouTube valid" badText="Bukan link YouTube" />}
                </div>
              )}
              {form.tutorial.kind === 'pdf' && (
                <div className="mt-3"><PdfInput label="PDF tutorial" current={form.tutorial.pdf} pending={pendingTutorialPdf} onPick={setPendingTutorialPdf} /></div>
              )}
            </fieldset>
          </>
        )}
      </form>
    </Modal>
  );
}

export function AccessPage() {
  const { access, setAccess, products, setProducts, showToast } = useAdmin();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const q = query.trim().toLowerCase();
  const rows = access.filter((a) => (type === 'all' || a.type === type) && (!q || a.title.toLowerCase().includes(q)));
  const usedIn = useMemo(() => {
    const map = {};
    products.forEach((p) => p.accessIds.forEach((id) => { (map[id] ||= []).push(p.short || p.title); }));
    return map;
  }, [products]);
  const incomplete = access.filter((a) => missingParts(a).length > 0).length;

  return (
    <>
      <Title
        title="File Akses"
        subtitle="Isi yang dibuka member: Video Course, PDF, dan Template Sheet. Pasang ke produk lewat menu Produk & Harga."
        action={<YellowBtn onClick={() => setEditing('new')}><Plus className="h-4 w-4" /> Tambah File Akses</YellowBtn>}
      />
      {incomplete > 0 && (
        <p className="mb-5 flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-ew-ink">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" /> {incomplete} file akses belum lengkap. Member akan lihat “lagi disiapin admin” di bagian yang kosong.
        </p>
      )}
      <div className="mb-5 flex flex-col gap-3 md:flex-row">
        <SearchBox value={query} onChange={setQuery} placeholder="Cari file akses..." />
        <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter jenis" className={`${inputCls} md:w-52`}>
          <option value="all">Semua jenis</option>
          {Object.entries(ACCESS_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>
      <Panel className="divide-y divide-ew-line">
        {rows.map((a) => {
          const Icon = TYPE_ICON[a.type];
          const missing = missingParts(a);
          return (
            <div key={a.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3.5">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ew-bg text-ew-ink"><Icon className="h-5 w-5" /></span>
                <div className="min-w-0">
                  <p className="text-lg font-semibold text-ew-ink">{a.title}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <Tag tone={TYPE_TONE[a.type]}>{ACCESS_TYPES[a.type].label}</Tag>
                    {a.type !== 'career' && <Tag>{accessMeta(a)}</Tag>}
                    {missing.length > 0 ? missing.map((m) => <Tag key={m} tone="red">{m}</Tag>) : a.type !== 'career' && <Tag tone="green"><Check className="mr-0.5 inline h-3 w-3" />Lengkap</Tag>}
                  </div>
                  <p className="mt-1.5 text-sm text-ew-muted">
                    {usedIn[a.id] ? `Dipakai di: ${usedIn[a.id].join(', ')}` : 'Belum dipasang ke produk mana pun'}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0">
                {a.builtIn ? (
                  <span className="px-2 text-sm text-ew-muted">Fitur bawaan</span>
                ) : (
                  <>
                    <IconBtn label={`Edit ${a.title}`} onClick={() => setEditing(a)}><Pencil className="h-4 w-4" /></IconBtn>
                    <IconBtn danger label={`Hapus ${a.title}`} onClick={() => setDeleting(a)}><Trash2 className="h-4 w-4" /></IconBtn>
                  </>
                )}
              </div>
            </div>
          );
        })}
        {rows.length === 0 && <p className="px-5 py-10 text-center text-ew-muted">Nggak ada file akses yang cocok.</p>}
      </Panel>

      {editing && (
        <AccessModal
          initial={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(item) => {
            if (editing === 'new') {
              setAccess((list) => [...list, { ...item, id: uid('a') }]);
              showToast('File akses ditambahkan. Pasang ke produk di menu Produk & Harga.');
            } else {
              setAccess((list) => list.map((a) => (a.id === editing.id ? { ...item, id: a.id } : a)));
              showToast('File akses disimpan');
            }
            setEditing(null);
          }}
        />
      )}
      {deleting && (
        <ConfirmModal
          text={`"${deleting.title}" dihapus${usedIn[deleting.id] ? ` dan dilepas dari produk ${usedIn[deleting.id].join(', ')}` : ''}. Member nggak bisa membukanya lagi.`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            [deleting.pdf, deleting.tutorial?.pdf].forEach((f) => f?.fileId && deletePdf(f.fileId));
            setAccess((list) => list.filter((a) => a.id !== deleting.id));
            setProducts((list) => list.map((p) => ({ ...p, accessIds: p.accessIds.filter((id) => id !== deleting.id) })));
            showToast('File akses dihapus');
            setDeleting(null);
          }}
        />
      )}
    </>
  );
}
