import { useState } from 'react';
import { Check, CircleAlert, Copy, ExternalLink, Pencil, Trash2, Upload } from 'lucide-react';
import { siteOrigin } from '../../domains';
import { ask } from '../popup';
import { MAX_PDF_BYTES, saveFile } from '../pdfStore';
import { useAdmin } from './adminStore';
import { Modal, inputCls } from './AdminPages';
import { checkLanding } from './landingCheck';

const action =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-ew-line px-3.5 py-2 text-[15px] font-semibold text-ew-ink hover:bg-ew-bg disabled:cursor-not-allowed disabled:opacity-60';
const pick = `${action} cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-ew-navy`;
const shortSite = () => siteOrigin().replace(/^https?:\/\//, '');

function CopyLink({ slug, title }) {
  const { showToast } = useAdmin();
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(siteOrigin() + '/' + slug);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Browser menolak penyalinan. Pilih link lalu salin manual.');
    }
  }
  return (
    <button type="button" onClick={copy} aria-label={'Salin link ' + title} className={`${action} border-transparent bg-ew-navy text-white hover:bg-ew-navy-deep`}>
      {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
      <span aria-live="polite">{copied ? 'Link tersalin' : 'Salin link'}</span>
    </button>
  );
}

const PageLink = ({ slug }) => (
  <p className="mt-1 select-all break-all text-[15px] text-ew-muted">
    {shortSite()}/{slug}
  </p>
);

const OpenPage = ({ slug, title }) => (
  <a href={siteOrigin() + '/' + slug} target="_blank" rel="noopener noreferrer" aria-label={'Buka ' + title} className={action}>
    <ExternalLink className="h-4 w-4" aria-hidden="true" /> Buka
  </a>
);

function EditForm({ page, onSave, onCancel }) {
  const [title, setTitle] = useState(page.title);
  const [slug, setSlug] = useState(page.slug);
  return (
    <form
      className="mt-4 space-y-3 border-t border-ew-line pt-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({ title, slug });
      }}
    >
      <label className="block text-sm font-semibold text-ew-ink">
        Nama landing page
        <input required maxLength={240} value={title} onChange={(e) => setTitle(e.target.value)} className={`${inputCls} mt-1.5`} />
      </label>
      <label className="block text-sm font-semibold text-ew-ink">
        Alamat link
        <span className="mt-1.5 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
          <span className="shrink-0 text-[15px] font-normal text-ew-muted">{shortSite()}/</span>
          <input
            required
            maxLength={60}
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, ''))}
            className={inputCls}
          />
        </span>
      </label>
      {slug !== page.slug && <p className="text-sm text-ew-muted">Link lama berhenti berfungsi setelah disimpan. Bagikan ulang link yang baru.</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={`${action} border-transparent bg-ew-navy text-white hover:bg-ew-navy-deep`}>Simpan</button>
        <button type="button" onClick={onCancel} className={action}>Batal</button>
      </div>
    </form>
  );
}

export function LandingPages({ product, onClose }) {
  const { mutate } = useAdmin();
  const [busy, setBusy] = useState('');
  const [errors, setErrors] = useState([]);
  const [notes, setNotes] = useState({});
  const [editing, setEditing] = useState(null);
  const live = product.sellOnline && product.mayarActive;

  async function read(file) {
    if (!/\.html?$/i.test(file.name) || file.size > MAX_PDF_BYTES) throw Error('Pilih file .html hingga 25 MB.');
    const source = await file.text();
    if (!/<html[\s>]/i.test(source)) throw Error('Isinya bukan halaman HTML lengkap.');
    const { fileId } = await saveFile(new File([source], file.name, { type: 'text/html' }));
    return { fileId, ...checkLanding(source, file.name, product.mayarUrl) };
  }

  async function upload(files, page) {
    const failed = [];
    setErrors([]);
    for (const file of files) {
      setBusy(`Mengunggah ${file.name}…`);
      try {
        const { fileId, title, notes: found } = await read(file);
        const id = page?.id || 'lp-' + crypto.randomUUID();
        const saved = await mutate('landings', id, {
          productId: product.id,
          fileId,
          title: page?.title || title,
          ...(page && { slug: page.slug }),
        });
        if (!saved) throw Error('Belum tersimpan. Coba unggah lagi.');
        setNotes((all) => ({ ...all, [id]: found }));
      } catch (err) {
        failed.push(`${file.name}: ${err.message}`);
      }
    }
    setErrors(failed);
    setBusy('');
  }
  const choose = (page) => (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    if (files.length) upload(files, page);
  };

  async function remove(page) {
    const yes = await ask({
      danger: true,
      title: 'Hapus landing page ini?',
      text: `Link ${shortSite()}/${page.slug} tidak bisa dibuka lagi. Produknya tetap ada.`,
      confirm: 'Hapus',
    });
    if (yes) mutate('landings', page.id);
  }

  return (
    <Modal wide title={'Landing page ' + product.short} onClose={onClose}>
      {!live && (
        <p className="mb-4 rounded-xl bg-amber-100 p-4 text-[15px]">
          Produk ini sedang tidak dijual, jadi semua link di bawah belum bisa dibuka pengunjung.
        </p>
      )}
      <label className={`${pick} w-full flex-col border-dashed px-5 py-6 text-center ${busy ? 'pointer-events-none opacity-60' : ''}`}>
        <Upload className="h-5 w-5" aria-hidden="true" />
        <span>Unggah landing page (.html)</span>
        <span className="text-sm font-normal text-ew-muted">Bisa pilih beberapa file. Tiap file langsung mendapat link sendiri.</span>
        <input className="sr-only" type="file" multiple accept=".html,.htm,text/html" disabled={!!busy} onChange={choose()} />
      </label>
      <p role="status" className={busy ? 'mt-3 text-[15px] font-semibold' : 'sr-only'}>{busy}</p>
      {errors.length > 0 && (
        <ul role="alert" className="mt-3 space-y-1 text-[15px] font-semibold text-rose-700">
          {errors.map((text) => <li key={text} className="break-words">{text}</li>)}
        </ul>
      )}

      <ul className="mt-5 divide-y divide-ew-line border-y border-ew-line">
        {product.landings.map((page) => (
          <li key={page.id} className="py-5">
            <h3 className="break-words font-bold text-ew-ink">{page.title}</h3>
            <PageLink slug={page.slug} />
            {notes[page.id]?.map((text) => (
              <p key={text} className="mt-2 flex gap-2 text-[15px] text-amber-800">
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 break-words">{text}</span>
              </p>
            ))}
            {editing === page.id ? (
              <EditForm
                page={page}
                onCancel={() => setEditing(null)}
                onSave={async (form) => {
                  if (await mutate('landings', page.id, { productId: product.id, fileId: page.fileId, ...form })) setEditing(null);
                }}
              />
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                <CopyLink slug={page.slug} title={page.title} />
                <OpenPage slug={page.slug} title={page.title} />
                <button type="button" onClick={() => setEditing(page.id)} aria-label={'Ubah link ' + page.title} className={action}>
                  <Pencil className="h-4 w-4" aria-hidden="true" /> Ubah link
                </button>
                <label className={pick}>
                  <Upload className="h-4 w-4" aria-hidden="true" /> Ganti file
                  <input className="sr-only" type="file" accept=".html,.htm,text/html" aria-label={'Ganti file ' + page.title} disabled={!!busy} onChange={choose(page)} />
                </label>
                <button type="button" onClick={() => remove(page)} aria-label={'Hapus ' + page.title} className={`${action} text-rose-700 hover:bg-rose-50`}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" /> Hapus
                </button>
              </div>
            )}
          </li>
        ))}
        <li className="py-5">
          <h3 className="font-bold text-ew-ink">Halaman bawaan Eduwikan</h3>
          <PageLink slug={product.slug} />
          <p className="mt-1 text-sm text-ew-muted">Dibuat otomatis dari data produk. Alamatnya diganti lewat Edit Produk.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <CopyLink slug={product.slug} title="halaman bawaan" />
            <OpenPage slug={product.slug} title="halaman bawaan" />
          </div>
        </li>
      </ul>
      <p className="mt-4 text-[15px] leading-relaxed text-ew-muted">
        Agar tombol di file HTML membuka pembayaran produk ini, isi linknya dengan <strong className="text-ew-ink">#beli</strong>. Link Mayar produk ini juga otomatis dialihkan ke pembayaran Eduwikan.
      </p>
    </Modal>
  );
}
