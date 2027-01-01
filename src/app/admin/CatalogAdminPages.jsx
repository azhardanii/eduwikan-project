import { siteOrigin } from '../../domains';
import { api } from '../session';
import { LandingPages } from './LandingPages';
import {LessonEditor,lessonSource} from './LessonEditor'
import {lessonError} from './lessonDocument'
import { ask } from '../popup';
import { checkLesson } from '../../../server/lessonContract';
import { Busy } from '../Loading';
import { questionError,newQuestion, QuizEditor } from './QuizEditor';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Briefcase,
  PanelTop,
  Check,
  CheckCircle2,
  ChevronDown,
  FileSpreadsheet,
  FileText,
  Pencil,
  PlayCircle,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { formatRupiah } from '../../data/appData';
import { ACCESS_TYPES, accessMeta } from '../../data/catalog';
import { googleCopyUrl, isGoogleFileUrl, youtubeId } from '../catalogStore';
import { MAX_PDF_BYTES, formatBytes, saveFile } from '../pdfStore';
import { Tag } from '../shared';
import { useAdmin } from './adminStore';
import { ConfirmModal, IconBtn, Modal, Panel, SearchBox, Title, YellowBtn, inputCls } from './AdminPages';

const TYPE_ICON = { quiz: Award, interactive: FileText, video: PlayCircle, pdf: FileText, template: FileSpreadsheet, career: Briefcase };
const TYPE_TONE = { quiz: 'green', interactive: 'blue', video: 'red', pdf: 'blue', template: 'green', career: 'purple' };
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

const EMPTY_PRODUCT = { slug: '', customFields: [], mayarUrl: '', title: '', short: '', emoji: '📦', brand: '', tagline: '', description: '', price: '', sellOnline: true, features: [], accessIds: [] };

function ProductModal({ initial, onSave, onClose }) {
  const [form, setForm] = useState(() => ({ ...EMPTY_PRODUCT, ...initial, featuresText: (initial?.features || []).join('\n') }));
  const linked = Boolean(form.mayarUrl.trim());
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    setPreview(null);
    if (!linked) return;
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const data = await api('/admin/mayar-preview', 'POST', { mayarUrl: form.mayarUrl });
        if (active) setPreview(data);
      } catch (err) {
        if (active) setPreview({ error: err.message });
      }
    }, 500);
    return () => { active = false; clearTimeout(timer); };
  }, [linked, form.mayarUrl]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const toggleCustom = (key) => {
    const custom = form.customFields.includes(key);
    setForm({
      ...form,
      [key]: custom ? form[key] : preview[key],
      customFields: custom ? form.customFields.filter(k => k !== key) : [...form.customFields, key],
    });
  };

  const submit = (e) => {
    e.preventDefault();
    if (linked) {
      if (preview?.title) onSave({ ...form, price: Number(form.price) });
      return;
    }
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
          <button type="submit" form="product-form" disabled={linked && !preview?.title} className="disabled:opacity-50 rounded-xl bg-ew-navy px-5 py-2.5 font-semibold text-white">Simpan</button>
        </>
      }
    >
      <form id="product-form" onSubmit={submit} className="space-y-5">
        <fieldset className="rounded-2xl border border-ew-line p-4">
          <legend className="px-1 text-sm font-bold text-ew-ink">1. Sumber produk</legend>
          <label className="block text-sm font-semibold">Link produk Mayar
            <input type="url" value={form.mayarUrl} onChange={set('mayarUrl')} placeholder="https://dewimalini.myr.id/pl/..." className={`${inputCls} mt-1.5`} />
          </label>
          <p className="mt-2 text-sm text-ew-muted">Kolom yang mengikuti Mayar diperbarui tiap 5 menit. Pilih “Edit sendiri” untuk menyimpan nilai khusus di Eduwikan.</p>
          {linked ? <div aria-live="polite" className="mt-3 text-sm">
            {!preview ? 'Membaca produk Mayar…' : preview.error ? <span className="text-red-700">{preview.error}</span> : <>
              {!preview.mayarActive && <p>Produk tidak aktif di Mayar dan disembunyikan dari katalog.</p>}
              {Object.entries({ title: 'Nama produk', price: 'Harga (Rp)', description: 'Deskripsi' }).map(([key, label]) => {
                const custom = form.customFields.includes(key);
                const props = {
                  id: 'product-' + key,
                  value: custom ? form[key] : preview[key],
                  readOnly: !custom,
                  onChange: set(key),
                  className: inputCls + ' mt-1.5 read-only:bg-slate-50',
                };
                return (
                  <div key={key} className="mt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label htmlFor={props.id} className="font-semibold">{label}</label>
                      <button type="button" onClick={() => toggleCustom(key)}
                        aria-label={(custom ? 'Ikuti Mayar untuk ' : 'Edit sendiri ') + label}
                        className="font-semibold text-ew-navy underline underline-offset-4">
                        {custom ? 'Ikuti Mayar' : 'Edit sendiri'}
                      </button>
                    </div>
                    {key === 'description' ? <textarea {...props} rows={5} maxLength={8000} />
                      : key === 'price' ? <input {...props} required type="number" min="1" max="2000000000" />
                      : <input {...props} required maxLength={240} />}
                    <p className="mt-1 text-xs text-ew-muted">
                      {custom ? 'Khusus Eduwikan' : 'Mengikuti Mayar'}
                      {key === 'price' && ' · Harga checkout ' + formatRupiah(Number(props.value))}
                    </p>
                  </div>
                );
              })}
            </>}
          </div> : (
          <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_180px]">
            <label className="block text-sm font-semibold text-ew-ink">Nama produk
              <input required value={form.title} onChange={set('title')} className={`${inputCls} mt-1.5`} />
            </label>
            <label className="block text-sm font-semibold text-ew-ink">Harga (Rp)
              <input required type="number" min="1" value={form.price} onChange={set('price')} className={`${inputCls} mt-1.5`} />
              <span className="mt-1 block text-xs font-normal text-ew-muted">{form.price ? formatRupiah(Number(form.price)) : '-'}</span>
            </label>
          </div>)}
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
            {!linked && <label className="block text-sm font-semibold text-ew-ink">Tagline
              <input value={form.tagline} onChange={set('tagline')} className={`${inputCls} mt-1.5`} />
            </label>}
          </div>
          {!linked && <>
          <label className="mt-3 block text-sm font-semibold text-ew-ink">Deskripsi
            <textarea rows={2} value={form.description} onChange={set('description')} className={`${inputCls} mt-1.5`} />
          </label>
          <label className="mt-3 block text-sm font-semibold text-ew-ink">Poin fitur (satu per baris)
            <textarea rows={4} value={form.featuresText} onChange={set('featuresText')} placeholder={'Modul Excel\nVideo rumus dari 0'} className={`${inputCls} mt-1.5`} />
          </label>
          </>}
          <label htmlFor="product-slug" className="mt-3 block text-sm font-semibold text-ew-ink">Alamat halaman produk</label>
          <div className="mt-1.5 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
            <span className="shrink-0 text-[15px] text-ew-muted">{siteOrigin().replace(/^https?:\/\//, '')}/</span>
            <input
              id="product-slug"
              aria-describedby="product-slug-help"
              value={form.slug}
              maxLength={60}
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              placeholder="belajar-excel"
              onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, '') })}
              className={inputCls}
            />
          </div>
          <p id="product-slug-help" className="mt-1 text-xs text-ew-muted">
            {initial ? 'Kalau alamat ini diganti, link affiliate yang memakai alamat lama tidak membuka produk ini lagi.' : 'Kosongkan untuk memakai nama singkat.'}
          </p>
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
  const { products, access, users, mutate, canPay, paymentIssues } = useAdmin();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [landing, setLanding] = useState(null);
  const landingProduct = products.find((p) => p.id === landing);

  return (
    <>
      <Title
        title="Produk & Harga"
        subtitle="Produk yang dijual. Tiap produk memilih File Akses mana saja yang didapat pembelinya."
        action={<YellowBtn onClick={() => setEditing('new')}><Plus className="h-4 w-4" /> Tambah Produk</YellowBtn>}
      />
      {!canPay && paymentIssues?.length > 0 && (
        <div className="mb-4 rounded-xl bg-amber-100 p-4 text-sm">
          <strong>Pembayaran belum aktif. Periksa variabel Runtime aplikasi di Coolify.</strong>
          <ul className="mt-2 list-disc pl-5">
            {paymentIssues.map((issue) => <li key={issue}>{issue}</li>)}
          </ul>
        </div>
      )}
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
                {p.mayarUrl && <Tag tone="gray">{p.mayarActive ? "Mayar" : "Mayar nonaktif"}</Tag>}
                {p.sellOnline && p.mayarActive ? <Tag tone="green">Tampil di katalog</Tag> : <Tag tone="gray">Tidak dijual</Tag>}
                <Tag>{buyers} pemilik</Tag>
                {p.sellOnline && p.mayarActive && <Tag tone={p.ready && canPay?'green':'red'}>{!p.ready?'Lengkapi materi':canPay?'Checkout aktif':'Pembayaran nonaktif'}</Tag>}
              </div>
              {p.sellOnline && p.mayarActive && (
                <a href={siteOrigin() + '/' + p.slug} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center self-start break-all text-[15px] font-semibold text-ew-navy underline underline-offset-4">
                  {siteOrigin().replace(/^https?:\/\//, '')}/{p.slug}
                </a>
              )}
              <button
                type="button"
                onClick={() => setLanding(p.id)}
                aria-label={'Landing page ' + p.title}
                className="mt-2 inline-flex min-h-11 items-center gap-2 self-start rounded-xl border border-ew-line px-4 py-2 text-[15px] font-semibold text-ew-ink hover:bg-ew-bg"
              >
                <PanelTop className="h-4 w-4" aria-hidden="true" />
                {p.landings.length ? `Landing page (${p.landings.length})` : 'Tambah landing page'}
              </button>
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
          onSave={async form=>{if(await mutate('products',editing==='new'?uid('p'):editing.id,form))setEditing(null)}}
        />
      )}
      {landingProduct && <LandingPages product={landingProduct} onClose={() => setLanding(null)} />}
      {deleting && (
        <ConfirmModal
          text={`Produk "${deleting.title}" akan dihapus. Produk dengan riwayat pesanan atau pemilik hanya bisa disembunyikan.`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            mutate('products',deleting.id)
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

/** Pick a document; keeps the File in form state until Simpan. */
function DocumentInput({ current, pending, onPick, label = 'File PDF' }) {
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
  ['quiz', Award, 'Kuis Bersertifikat', 'Tambahkan soal dan kunci jawaban. Skor dan sertifikat dibuat otomatis.'],
  ['interactive', FileText, 'Materi Interaktif', 'Gunakan template berisi video, penjelasan dan unduhan, atau unggah HTML sendiri.'],
  ['pdf', FileText, 'PDF', 'Upload PDF, isinya tampil langsung di dashboard member.'],
  ['template', FileSpreadsheet, 'Template Sheet', 'Link Google Sheets yang otomatis dibuat salinan, plus tutorial PDF atau video.'],
];

const blankAccess = (type) => ({
  type,
  title: '',
  description: '',
  ...(type === 'quiz' && { questions: [newQuestion()], minutes: 0, count: 0, subject: '' }),
  ...(type === 'video' && { videos: [{ id: uid('v'), title: '', url: '' }] }),
  ...(type === 'pdf' && { pdf: null }),
  ...(type === 'template' && { sheetUrl: '', tutorial: { kind: 'none', url: '', pdf: null } }),
});

function AccessModal({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial);
  const [pendingFile, setPendingFile] = useState(null);
  const [pendingTutorialPdf, setPendingTutorialPdf] = useState(null);
  const [draft,setDraft]=useState(null);
  const [locate,setLocate]=useState(null);
  const [failure,setFailure]=useState('');
  const [dirty,setDirty]=useState(false);
  const studio=['quiz','interactive'].includes(form?.type);
  useEffect(()=>{
    if(!studio || !(dirty||draft?.dirty))return;
    const protect=e=>{e.preventDefault(); e.returnValue=''};
    window.addEventListener('beforeunload',protect);
    return ()=>window.removeEventListener('beforeunload',protect)
  },[studio,dirty,draft?.dirty]);
  async function close() {
    if (saving) return;
    const unsaved = studio && (dirty || draft?.dirty);
    const sure =
      !unsaved ||
      (await ask({
        title: 'Buang perubahan?',
        text: 'Perubahan di editor ini belum disimpan dan akan hilang.',
        confirm: 'Buang perubahan',
        cancel: 'Lanjut mengedit',
        danger: true,
      }));
    if (sure) onClose();
  }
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
    if(saving)return;
    setFailure('');
    setSaving(true);
    try {
      const next = { ...form };
      if (studio) {
        const rows=next.questions||draft?.topic?.items||[];
        const issue=next.type==='quiz'?questionError:lessonError;
        const index=rows.findIndex(issue);
        if(index>=0){
          setLocate({index});
          throw Error((next.type==='quiz'?'Soal ':'Materi ')+(index+1)+' · '+issue(rows[index]));
        }
      }
      if (next.type === 'interactive') {
        if(draft?.dirty || (draft?.topic&&dirty)){
          const source=lessonSource(draft,next);
          if(!/<html[\s>]/i.test(source))throw Error('Dokumen HTML belum lengkap.');
          const problems = draft.topic ? [] : checkLesson(source).problems;
          if (problems.length) {
            const sure = await ask({
              title: 'Ada fitur yang belum terbaca',
              text:
                problems[0] +
                (problems.length > 1 ? ' Ada ' + (problems.length - 1) + ' masalah lain.' : '') +
                ' Member mungkin tidak bisa memakai sidebar, progres, video, atau link dengan lengkap.',
              confirm: 'Tetap simpan',
              cancel: 'Perbaiki dulu',
            });
            if (!sure) return;
          }
          const file=new File([source],draft.name,{type:'text/html'});
          if(file.size>MAX_PDF_BYTES)throw Error('Materi melebihi batas 25 MB.');
          next.page=await saveFile(file);
        }
        if(!next.page)throw Error('Pakai template atau unggah file materi terlebih dahulu.');
      }
      if (next.type === 'pdf' && pendingFile) {
        next.pdf = await saveFile(pendingFile);
      }
      if (next.type === 'template') {
        if (next.tutorial.kind === 'pdf' && pendingTutorialPdf) {
          next.tutorial = { ...next.tutorial, pdf: await saveFile(pendingTutorialPdf) };
        }
      }
      if (next.type === 'video') next.videos = next.videos.filter((v) => v.title.trim() || v.url.trim());
      await onSave(next);
    }catch(error){setFailure(error.message)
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
      wide studio={studio}
      title={`${initial?.id ? 'Edit' : 'Tambah'} ${ACCESS_TYPES[form.type].label}`}
      onClose={close}
      footer={
        <>
          {failure&&<span role="alert" className="mr-auto self-center text-sm text-rose-700">{failure}</span>}
          <button type="button" onClick={close} className="rounded-xl border border-ew-line px-5 py-2.5 font-semibold">Batal</button>
          <button type="submit" form="access-form" disabled={saving || (form.type==='interactive' && !draft)} className="rounded-xl bg-ew-navy px-5 py-2.5 font-semibold text-white disabled:opacity-60">{saving ? <Busy>Menyimpan…</Busy> : 'Simpan'}</button>
        </>
      }
    >
      <form aria-busy={saving} inert={saving?'':undefined} id="access-form" onChange={e=>{setFailure('');if(e.target.type!=='search'&&e.target.type!=='file')setDirty(true)}} onSubmit={submit} className="space-y-4">
        <div className={studio?"studio-meta":"space-y-4"}>
        <label className="block text-sm font-semibold text-ew-ink">Judul
          <input required value={form.title} onChange={set('title')} placeholder={form.type === 'quiz' ? 'Kuis Akuntansi' : form.type === 'interactive' ? 'Ratusan Rumus Excel' : form.type === 'video' ? 'Video Excel Rumus dari 0' : form.type === 'pdf' ? 'Modul Excel' : 'Template Rekap Absensi'} className={`${inputCls} mt-1.5`} />
        </label>
        <label className="block text-sm font-semibold text-ew-ink">Deskripsi singkat
          <textarea rows={studio?1:2} value={form.description} onChange={set('description')} className={`${inputCls} mt-1.5`} />
        </label>

        </div>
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

        {form.type === 'quiz' && <QuizEditor form={form} setForm={next=>{setDirty(true);setForm(next)}} locate={locate} />}
        {form.type === 'interactive' && <LessonEditor draft={draft} setDraft={setDraft} form={form} locate={locate} />}
        {form.type === 'pdf' && <DocumentInput current={form.pdf} pending={pendingFile} onPick={setPendingFile} />}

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
                <div className="mt-3"><DocumentInput label="PDF tutorial" current={form.tutorial.pdf} pending={pendingTutorialPdf} onPick={setPendingTutorialPdf} /></div>
              )}
            </fieldset>
          </>
        )}
      </form>
    </Modal>
  );
}

export function AccessPage() {
  const { access,products, mutate } = useAdmin();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const q = query.trim().toLowerCase();
  const usedIn = useMemo(() => {
    const map = Object.create(null);
    products.forEach((p) => p.accessIds.forEach((id) => { (map[id] ||= []).push(p.short || p.title); }));
    return map;
  }, [products]);
  const [scope, setScope] = useState('all');
  const groups = [
    ['all', 'Semua', () => true],
    ['linked', 'Di produk', (a) => !!usedIn[a.id]],
    ['free', 'Belum ditautkan', (a) => !usedIn[a.id]],
    ['draft', 'Belum lengkap', (a) => missingParts(a).length > 0],
  ];
  const filtered = access.filter((a) => (type === 'all' || a.type === type) &&
    (!q || [a.title, ACCESS_TYPES[a.type].label, ...(usedIn[a.id] || [])].join(' ').toLowerCase().includes(q)));
  const rows = filtered.filter(groups.find(([key]) => key === scope)[2]);
  return (
    <>
      <Title
        title="File Akses"
        subtitle="Kelola materi dan kuis di sini. Tautkan ke produk lewat Produk & Harga."
        action={<YellowBtn onClick={() => setEditing('new')}><Plus size={18}/>Tambah File Akses</YellowBtn>}
      />
      <Panel className="access-library">
        <div className="library-tools">
          <SearchBox value={query} onChange={setQuery} placeholder="Cari judul, jenis, atau produk" />
          <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter jenis" className={`${inputCls} md:w-56`}>
            <option value="all">Semua jenis</option>
            {Object.entries(ACCESS_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
        <div className="scope-switch" aria-label="Status file akses">
          {groups.map(([key,label,match])=><button key={key} aria-pressed={scope===key} onClick={()=>setScope(key)}>
            {label} <span>{filtered.filter(match).length}</span>
          </button>)}
        </div>
        {rows.map((a) => {
          const Icon = TYPE_ICON[a.type];
          const missing = missingParts(a);
          return (
            <article className="access-line" key={a.id}>
              <div className={'access-symbol '+a.type}><Icon size={21}/></div>
              <div className="min-w-0">
                <h2 className="font-bold break-words">{a.title}</h2>
                <p>{ACCESS_TYPES[a.type].label}{a.type === 'quiz' ? ' · '+a.questions.length+' soal' : a.type==='video'?' · '+a.videos.length+' video':''}</p>
                {missing.length>0&&<p className="text-amber-800">{missing.join(' · ')}</p>}
              </div>
              <div className="access-owner">{usedIn[a.id]?.join(', ') || 'Belum ditautkan'}</div>
              <div className="access-actions">
                {a.builtIn ? <span className="text-sm text-ew-muted">Fitur bawaan</span> : <>
                  <button className="manage-access" aria-label={'Edit '+a.title} onClick={()=>setEditing(a)}>
                    <Pencil size={15}/>{a.type==='quiz'?'Kelola soal':a.type==='interactive'?'Kelola materi':'Edit'}
                  </button>
                  <IconBtn danger label={`Hapus ${a.title}`} onClick={() => setDeleting(a)}><Trash2 size={17}/></IconBtn>
                </>}
              </div>
            </article>
          );
        })}
        {!rows.length && <div className="p-8 text-center text-ew-muted">File akses tidak ditemukan. <button className="font-bold text-ew-navy" onClick={()=>{setQuery('');setScope('all');setType('all')}}>Tampilkan semua</button></div>}
      </Panel>

      {editing && (
        <AccessModal
          initial={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSave={async item=>{if(await mutate('access',editing==='new'?uid('a'):editing.id,item))setEditing(null)}}
        />
      )}
      {deleting && (
        <ConfirmModal
          text={`"${deleting.title}" dihapus${usedIn[deleting.id] ? ` masih dipakai. Lepaskan dahulu dari produk ${usedIn[deleting.id].join(', ')}` : ''}. Member nggak bisa membukanya lagi.`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            mutate('access',deleting.id)
            setDeleting(null);
          }}
        />
      )}
    </>
  );
}
