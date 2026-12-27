import { useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  CircleCheck,
  Eye,
  FileText,
  MessageSquareText,
  Pencil,
  Plus,
  Receipt,
  RotateCcw,
  Save,
  Search,
  Ban,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import {
  ACTIVITY_TYPES,
  ADMIN_ACTIVITY,
  ADMIN_ORDERS,
  APP_PRODUCTS,
  INTERVIEW_QUESTIONS,
  MODULES,
  PAYMENT_STATUS,
  QUESTION_CATEGORIES,
  formatRupiah,
  productById,
} from '../../data/appData';
import { CONTENT_FORMATS, FORMAT_LABEL } from '../../data/productContent';
import { resolveUrl, sectionLabel, sectionOptions } from '../contentStore';
import { Tag } from '../shared';
import { useAdmin } from './adminStore';

/* ---------------------------- shared bits ---------------------------- */

function Title({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-[28px] font-extrabold tracking-tight text-ew-ink">{title}</h1>
        <p className="mt-1 text-ew-muted">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

const Panel = ({ className = '', children }) => (
  <div className={`rounded-2xl border border-ew-line bg-white ${className}`}>{children}</div>
);

const inputCls = 'w-full rounded-xl border border-ew-line bg-white px-4 py-3 text-[15px] outline-none focus:border-ew-navy';

function SearchBox({ value, onChange, placeholder }) {
  return (
    <label className="relative flex-1">
      <span className="sr-only">{placeholder}</span>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ew-muted" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${inputCls} pl-10`} />
    </label>
  );
}

function YellowBtn({ children, ...props }) {
  return (
    <button type="button" className="inline-flex items-center justify-center gap-2 rounded-xl bg-ew-yellow px-5 py-3 text-[15px] font-bold text-ew-ink hover:bg-ew-yellow-hover" {...props}>
      {children}
    </button>
  );
}

function IconBtn({ label, onClick, danger, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`rounded-lg p-2 text-ew-muted transition-colors ${danger ? 'hover:bg-rose-50 hover:text-rose-600' : 'hover:bg-ew-bg hover:text-ew-ink'}`}
    >
      {children}
    </button>
  );
}

function Modal({ title, onClose, children, footer }) {
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ew-ink/60" onClick={onClose} />
      <div className="animate-fade-slide relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-ew-ink">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Tutup" className="rounded-lg p-1.5 hover:bg-ew-bg"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-5">{children}</div>
        {footer && <div className="mt-6 flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

function ConfirmModal({ text, onCancel, onConfirm, label = 'Hapus' }) {
  return (
    <Modal
      title="Yakin?"
      onClose={onCancel}
      footer={
        <>
          <button type="button" onClick={onCancel} className="rounded-xl border border-ew-line px-4 py-2.5 font-semibold">Batal</button>
          <button type="button" onClick={onConfirm} className="rounded-xl bg-rose-600 px-4 py-2.5 font-semibold text-white hover:bg-rose-700">{label}</button>
        </>
      }
    >
      <p className="text-ew-muted">{text}</p>
    </Modal>
  );
}

/* ------------------------------ Overview ----------------------------- */

export function OverviewPage() {
  const { users, navigate, content } = useAdmin();
  const paid = ADMIN_ORDERS.filter((o) => o.status === 'paid');
  const owners = (id) => users.filter((u) => u.products.includes(id)).length;
  const stats = [
    [Users, users.length, 'Total Pengguna'],
    [UserCheck, users.filter((u) => u.products.length > 0).length, 'Punya Minimal 1 Produk'],
    [Receipt, paid.length, 'Pembayaran Lunas'],
    [Wallet, formatRupiah(paid.reduce((n, o) => n + o.amount, 0)), 'Total Pemasukan'],
    ...APP_PRODUCTS.map((p) => [UserCheck, owners(p.id), `Pemilik ${p.short}`]),
    [Zap, users.filter((u) => /menit|jam/.test(u.lastActive) || /^[1-7] hari/.test(u.lastActive)).length, 'Aktif 7 Hari Terakhir'],
    [UserX, users.filter((u) => !u.active).length, 'Akun Dinonaktifkan'],
    [FileText, content.length, 'Isi Produk (video & file)'],
    [BookOpen, Object.keys(MODULES).length, 'Materi'],
    [MessageSquareText, INTERVIEW_QUESTIONS.length, 'Pertanyaan Interview'],
  ];
  return (
    <>
      <Title title="Admin Overview" subtitle="Ringkasan pengguna, penjualan produk, dan konten Eduwikan." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([Icon, value, label]) => (
          <Panel key={label} className="p-5">
            <Icon className="h-5 w-5 text-ew-ink" />
            <p className="mt-3 text-2xl font-extrabold text-ew-ink sm:text-[26px]">{value}</p>
            <p className="text-[15px] text-ew-muted">{label}</p>
          </Panel>
        ))}
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_1.2fr]">
        <Panel className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ew-ink">Pengguna Terbaru</h2>
            <button type="button" onClick={() => navigate('/admin/users')} className="font-semibold text-ew-ink hover:underline">Kelola</button>
          </div>
          <ul className="mt-3 divide-y divide-ew-line">
            {users.map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-3 py-3">
                <span className="min-w-0">
                  <span className="block font-semibold text-ew-ink">{u.name}</span>
                  <span className="block truncate text-sm text-ew-muted">{u.email}</span>
                </span>
                <span className="shrink-0 text-sm text-ew-muted">{u.joinedAt}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-ew-ink"><Activity className="h-5 w-5" /> Aktivitas Terbaru</h2>
            <button type="button" onClick={() => navigate('/admin/activity')} className="font-semibold text-ew-ink hover:underline">Semua</button>
          </div>
          <ul className="mt-4 space-y-3">
            {ADMIN_ACTIVITY.map((a, i) => (
              <li key={i}>
                <p className="text-[15px] text-ew-ink">
                  <span className="font-semibold">{a.user}</span> {a.action.charAt(0).toLowerCase() + a.action.slice(1)}{a.detail && `: ${a.detail}`}
                </p>
                <p className="text-xs text-ew-muted">{a.ago}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}

/* ------------------------------- Users ------------------------------- */

function UserModal({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || { name: '', email: '', role: 'member', products: [] });
  const toggle = (id) => setForm((f) => ({ ...f, products: f.products.includes(id) ? f.products.filter((x) => x !== id) : [...f.products, id] }));
  return (
    <Modal
      title={initial ? 'Edit Pengguna' : 'Tambah Pengguna'}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="rounded-xl border border-ew-line px-5 py-2.5 font-semibold">Batal</button>
          <button type="submit" form="user-form" className="rounded-xl bg-ew-navy px-5 py-2.5 font-semibold text-white">Simpan</button>
        </>
      }
    >
      <form id="user-form" onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="space-y-4">
        <label className="block text-sm font-semibold text-ew-ink">Nama
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`${inputCls} mt-1.5`} />
        </label>
        <label className="block text-sm font-semibold text-ew-ink">Gmail
          <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={`${inputCls} mt-1.5`} disabled={!!initial} />
        </label>
        {!initial?.isSelf && (
          <label className="block text-sm font-semibold text-ew-ink">Role
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={`${inputCls} mt-1.5`}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </label>
        )}
        <fieldset>
          <legend className="text-sm font-semibold text-ew-ink">Akses produk</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {APP_PRODUCTS.map((p) => (
              <label key={p.id} className="flex items-center gap-2 rounded-xl border border-ew-line px-3 py-2 text-[15px]">
                <input type="checkbox" checked={form.products.includes(p.id)} onChange={() => toggle(p.id)} className="accent-ew-navy" />
                {p.emoji} {p.short}
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-ew-muted">Pengguna login pakai Google dengan Gmail ini. Normalnya akun dibuat otomatis saat pembelian lunas.</p>
        </fieldset>
      </form>
    </Modal>
  );
}

export function UsersPage() {
  const { users, setUsers, showToast } = useAdmin();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const q = query.trim().toLowerCase();
  const rows = users
    .filter((u) => !q || `${u.name} ${u.email}`.toLowerCase().includes(q))
    .filter((u) => ({
      all: true,
      buyers: u.products.length > 0,
      free: u.products.length === 0,
      inactive: !u.active,
      admin: u.role === 'admin',
    })[filter]);

  const update = (id, patch) => setUsers((list) => list.map((u) => (u.id === id ? { ...u, ...patch } : u)));
  const toggleProduct = (u, pid) => {
    const has = u.products.includes(pid);
    update(u.id, { products: has ? u.products.filter((x) => x !== pid) : [...u.products, pid] });
    showToast(`Akses ${productById(pid).short} ${has ? 'dicabut dari' : 'dibuka untuk'} ${u.name}`);
  };

  return (
    <>
      <Title
        title="Kelola Pengguna"
        subtitle="Tambah, edit, nonaktifkan pengguna, dan buka akses produk secara manual. Akses yang dibuka atau dicabut di sini langsung berlaku di dashboard member (akun demo: Nadia Putri)."
        action={<YellowBtn onClick={() => setEditing('new')}><UserPlus className="h-4 w-4" /> Tambah Pengguna</YellowBtn>}
      />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <SearchBox value={query} onChange={setQuery} placeholder="Cari nama atau email..." />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter pengguna" className={`${inputCls} sm:w-56`}>
          <option value="all">Semua pengguna</option>
          <option value="buyers">Punya produk</option>
          <option value="free">Belum punya produk</option>
          <option value="inactive">Nonaktif</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <Panel className="overflow-x-auto">
        <table className="w-full min-w-[960px] text-left text-[15px]">
          <thead className="bg-ew-bg text-xs font-semibold uppercase tracking-wide text-ew-muted">
            <tr>
              <th className="px-4 py-3.5">Pengguna</th>
              <th className="px-4 py-3.5">Role</th>
              <th className="px-4 py-3.5">Produk <span className="font-normal normal-case">(klik untuk buka/cabut)</span></th>
              <th className="px-4 py-3.5">Terakhir aktif</th>
              <th className="px-4 py-3.5">Akun</th>
              <th className="px-4 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ew-line">
            {rows.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-ew-ink">{u.name}{u.isSelf && <span className="font-normal text-ew-muted"> (kamu)</span>}</p>
                  <p className="text-sm text-ew-muted">{u.email}</p>
                </td>
                <td className="px-4 py-3">{u.role === 'admin' ? <Tag tone="purple">Admin</Tag> : <Tag>Member</Tag>}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    {APP_PRODUCTS.map((p) => {
                      const has = u.products.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          disabled={u.role === 'admin'}
                          onClick={() => toggleProduct(u, p.id)}
                          aria-pressed={has}
                          className={`rounded-md px-2 py-0.5 text-xs font-semibold ${has ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-50 text-slate-400 line-through'} ${u.role === 'admin' ? 'cursor-default' : 'hover:ring-1 hover:ring-ew-line'}`}
                        >
                          {p.short}
                        </button>
                      );
                    })}
                  </div>
                </td>
                <td className="px-4 py-3 text-ew-ink">{u.lastActive}</td>
                <td className="px-4 py-3">{u.active ? <Tag tone="green">Aktif</Tag> : <Tag tone="red">Nonaktif</Tag>}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <IconBtn label={`Edit ${u.name}`} onClick={() => setEditing(u)}><Pencil className="h-4 w-4" /></IconBtn>
                  {!u.isSelf && (
                    <>
                      <IconBtn
                        label={u.active ? `Nonaktifkan ${u.name}` : `Aktifkan ${u.name}`}
                        onClick={() => { update(u.id, { active: !u.active }); showToast(`${u.name} ${u.active ? 'dinonaktifkan' : 'diaktifkan lagi'}`); }}
                      >
                        {u.active ? <Ban className="h-4 w-4" /> : <CircleCheck className="h-4 w-4" />}
                      </IconBtn>
                      <IconBtn danger label={`Hapus ${u.name}`} onClick={() => setDeleting(u)}><Trash2 className="h-4 w-4" /></IconBtn>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-ew-muted">Nggak ada pengguna yang cocok.</td></tr>}
          </tbody>
        </table>
      </Panel>

      {editing && (
        <UserModal
          initial={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(form) => {
            if (editing === 'new') {
              if (users.some((u) => u.email.toLowerCase() === form.email.toLowerCase())) {
                showToast('Email itu udah terdaftar');
                return;
              }
              setUsers((list) => [{ ...form, id: `u${Date.now()}`, lastActive: 'Belum login', active: true, joinedAt: 'Hari ini' }, ...list]);
              showToast('Pengguna ditambahkan');
            } else {
              update(editing.id, form);
              showToast('Perubahan disimpan');
            }
            setEditing(null);
          }}
        />
      )}
      {deleting && (
        <ConfirmModal
          text={`Akun ${deleting.name} (${deleting.email}) dan semua aksesnya bakal dihapus.`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => { setUsers((list) => list.filter((u) => u.id !== deleting.id)); showToast('Pengguna dihapus'); setDeleting(null); }}
        />
      )}
    </>
  );
}

/* ----------------------------- Products ------------------------------ */

function ProductForm({ product, onSave }) {
  const [form, setForm] = useState(product);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="flex flex-col rounded-2xl border border-ew-line bg-white p-6">
      <p className="font-semibold text-ew-muted">{form.emoji} {form.short}</p>
      <label className="mt-4 text-[15px] font-semibold text-ew-ink">Nama produk
        <input required value={form.title} onChange={set('title')} className={`${inputCls} mt-2 font-normal`} />
      </label>
      <label className="mt-4 text-[15px] font-semibold text-ew-ink">Tagline
        <input value={form.tagline} onChange={set('tagline')} className={`${inputCls} mt-2 font-normal`} />
      </label>
      <label className="mt-4 text-[15px] font-semibold text-ew-ink">Deskripsi
        <textarea rows={4} value={form.description} onChange={set('description')} className={`${inputCls} mt-2 font-normal`} />
      </label>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="text-[15px] font-semibold text-ew-ink">Harga (Rp)
          <input type="number" min="0" value={form.price} onChange={set('price')} className={`${inputCls} mt-2 font-normal`} />
          <span className="mt-1 block text-xs font-normal text-ew-muted">{form.price ? formatRupiah(Number(form.price)) : '-'}</span>
        </label>
        <label className="text-[15px] font-semibold text-ew-ink">Masa aktif (hari)
          <input type="number" min="0" value={form.validDays ?? ''} onChange={set('validDays')} className={`${inputCls} mt-2 font-normal`} />
          <span className="mt-1 block text-xs font-normal text-ew-muted">Kosong = selamanya</span>
        </label>
      </div>
      <label className="mt-4 text-[15px] font-semibold text-ew-ink">Link checkout (Mayar)
        <input type="url" value={form.href} onChange={set('href')} className={`${inputCls} mt-2 font-normal`} />
      </label>
      <label className="mt-4 flex items-center gap-2.5 text-[15px] text-ew-ink">
        <input type="checkbox" checked={form.sellOnline} onChange={set('sellOnline')} className="h-4 w-4 accent-ew-navy" />
        Jual online (tampilkan tombol Beli)
      </label>
      <button type="submit" className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-ew-navy py-3 font-semibold text-white hover:bg-ew-navy-deep">
        <Save className="h-4 w-4" /> Simpan
      </button>
    </form>
  );
}

export function ProductsPage() {
  const { products, setProducts, showToast } = useAdmin();
  return (
    <>
      <Title title="Produk & Harga" subtitle="Atur nama, harga, dan masa aktif tiap produk. Tombol Beli baru muncul kalau 'Jual online' dicentang dan harganya diisi." />
      <div className="grid gap-5 lg:grid-cols-3">
        {products.map((p) => (
          <ProductForm
            key={p.id}
            product={p}
            onSave={(form) => {
              setProducts((list) => list.map((x) => (x.id === p.id ? { ...form, price: Number(form.price) || 0 } : x)));
              showToast(`${form.short} disimpan`);
            }}
          />
        ))}
      </div>
    </>
  );
}

/* ----------------------------- Payments ------------------------------ */

export function PaymentsPage() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const q = query.trim().toLowerCase();
  const rows = ADMIN_ORDERS.filter((o) => (status === 'all' || o.status === status) && (!q || `${o.buyer} ${o.ref}`.toLowerCase().includes(q)));
  const total = rows.filter((o) => o.status === 'paid').reduce((n, o) => n + o.amount, 0);
  return (
    <>
      <Title title="Pembayaran" subtitle="Semua tagihan checkout Mayar. Order lunas otomatis membuka akses produk, dan membuat akun baru kalau Gmail pembelinya belum terdaftar." />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <SearchBox value={query} onChange={setQuery} placeholder="Cari nama pembeli atau ID order..." />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter status" className={`${inputCls} sm:w-52`}>
          <option value="all">Semua status</option>
          {Object.entries(PAYMENT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>
      <Panel className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-[15px]">
          <thead className="bg-ew-bg text-xs font-semibold uppercase tracking-wide text-ew-muted">
            <tr>
              {['Tanggal', 'Pembeli', 'Produk', 'Nominal', 'Metode', 'Status'].map((h) => <th key={h} className="px-4 py-3.5">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-ew-line">
            {rows.map((o) => {
              const p = productById(o.productId);
              const s = PAYMENT_STATUS[o.status];
              return (
                <tr key={o.id}>
                  <td className="whitespace-nowrap px-4 py-3 text-ew-ink">{o.date}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ew-ink">{o.buyer}</p>
                    <p className="font-mono text-xs text-ew-muted">{o.ref}</p>
                  </td>
                  <td className="px-4 py-3 text-ew-ink">{p.emoji} {p.short}</td>
                  <td className="px-4 py-3 font-bold text-ew-ink">{formatRupiah(o.amount)}</td>
                  <td className="px-4 py-3 text-ew-ink">{o.method}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${s.className}`}>{s.label}</span></td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-ew-muted">Nggak ada pembayaran yang cocok.</td></tr>}
          </tbody>
        </table>
        <p className="border-t border-ew-line px-4 py-3.5 text-right text-[15px] text-ew-muted">
          Total lunas (sesuai filter): <span className="font-bold text-ew-ink">{formatRupiah(total)}</span>
        </p>
      </Panel>
    </>
  );
}

/* ----------------------------- Materials ----------------------------- */

const URL_HINT = {
  Video: ['Link YouTube (status Unlisted)', 'https://youtu.be/...', 'Upload ke YouTube dengan visibilitas Unlisted (jangan Public), lalu tempel link share-nya.'],
  PDF: ['File PDF', '/files/excel/modul.pdf atau https://drive.google.com/file/d/...', 'Taruh PDF di folder public/files/ lalu tulis path-nya, atau tempel link Google Drive (akses: siapa saja yang punya link).'],
  Sheet: ['Link Google Sheets', 'https://docs.google.com/spreadsheets/d/...', 'Share: siapa saja yang punya link, Viewer. Member dapat tombol Buat Salinan.'],
  Doc: ['Link Google Docs', 'https://docs.google.com/document/d/...', 'Share: siapa saja yang punya link, Viewer. Member dapat tombol Buat Salinan.'],
  Slide: ['Link Google Slides', 'https://docs.google.com/presentation/d/...', 'Share: siapa saja yang punya link, Viewer. Member dapat tombol Buat Salinan.'],
  Link: ['Link', 'https://', 'Link biasa, misalnya Google Form tes sertifikat.'],
};

function MaterialModal({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || { title: '', description: '', product: 'excel', section: '', format: 'Video', language: 'Indonesia', url: '' });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const sections = sectionOptions(form.product);
  const [urlLabel, urlPlaceholder, urlHelp] = URL_HINT[form.format];
  return (
    <Modal
      title={initial ? 'Edit Materi' : 'Tambah Materi'}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="rounded-xl border border-ew-line px-5 py-2.5 font-semibold">Batal</button>
          <button type="submit" form="material-form" className="rounded-xl bg-ew-navy px-5 py-2.5 font-semibold text-white">Simpan</button>
        </>
      }
    >
      <form id="material-form" onSubmit={(e) => { e.preventDefault(); onSave({ ...form, section: form.section || sections[0].id }); }} className="space-y-4">
        <label className="block text-sm font-semibold text-ew-ink">Judul<input required value={form.title} onChange={set('title')} className={`${inputCls} mt-1.5`} /></label>
        <label className="block text-sm font-semibold text-ew-ink">Deskripsi singkat<textarea rows={2} value={form.description} onChange={set('description')} className={`${inputCls} mt-1.5`} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm font-semibold text-ew-ink">Produk
            <select value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value, section: '' })} className={`${inputCls} mt-1.5`}>
              {APP_PRODUCTS.map((p) => <option key={p.id} value={p.id}>{p.short}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold text-ew-ink">Bagian
            <select value={form.section || sections[0].id} onChange={set('section')} className={`${inputCls} mt-1.5`}>
              {sections.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold text-ew-ink">Jenis
            <select value={form.format} onChange={set('format')} className={`${inputCls} mt-1.5`}>
              {CONTENT_FORMATS.map((f) => <option key={f} value={f}>{FORMAT_LABEL[f]}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold text-ew-ink">Bahasa
            <select value={form.language} onChange={set('language')} className={`${inputCls} mt-1.5`}>
              {['Indonesia', 'English', 'ID + EN'].map((f) => <option key={f}>{f}</option>)}
            </select>
          </label>
        </div>
        <label className="block text-sm font-semibold text-ew-ink">
          {urlLabel}
          <input value={form.url} onChange={set('url')} placeholder={urlPlaceholder} className={`${inputCls} mt-1.5`} />
          <span className="mt-1 block text-xs font-normal text-ew-muted">{urlHelp} Kosongin kalau belum siap, member bakal lihat “lagi disiapin admin”.</span>
        </label>
      </form>
    </Modal>
  );
}

function FileStatus({ row }) {
  return row.url ? <Tag tone="green">Link terisi</Tag> : <Tag tone="red">Belum ada link</Tag>;
}

export function MaterialsPage() {
  const { content, saveItem, removeItem, resetContent, editedCount, showToast } = useAdmin();
  const [tab, setTab] = useState('files');
  const [query, setQuery] = useState('');
  const [product, setProduct] = useState('all');
  const [format, setFormat] = useState('all');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const q = query.trim().toLowerCase();

  const tabs = [
    ['files', 'Isi Produk'],
    ['guides', 'Materi Bacaan'],
    ['questions', 'Pertanyaan Interview'],
    ['categories', 'Bagian'],
  ];

  const fileRows = content.filter((m) => (product === 'all' || m.product === product) && (format === 'all' || m.format === format) && (!q || m.title.toLowerCase().includes(q)));
  const missing = content.filter((m) => !m.url).length;
  const guideRows = Object.entries(MODULES).filter(([, m]) => (product === 'all' || m.productId === product) && (!q || m.title.toLowerCase().includes(q)));
  const questionRows = INTERVIEW_QUESTIONS.filter((x) => !q || x.question.toLowerCase().includes(q));

  return (
    <>
      <Title title="Materi & File" subtitle="Isi tiap produk: video YouTube (unlisted), file PDF, dan template Google Sheets/Docs/Slides. Member yang punya aksesnya langsung bisa buka dari dashboard." />
      <div className="mb-5 flex gap-1 overflow-x-auto rounded-2xl border border-ew-line bg-white p-1.5">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            aria-pressed={tab === id}
            className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-[15px] font-semibold ${tab === id ? 'bg-ew-navy text-white' : 'text-ew-ink hover:bg-ew-bg'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'files' && (
        <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-ew-ink">
          <p>
            <strong>{content.length - missing} dari {content.length}</strong> materi sudah ada link-nya.
            Mode simulasi: perubahan di sini cuma tersimpan di browser ini. Link permanen untuk semua member ditulis di <code className="rounded bg-white px-1.5 py-0.5">src/data/productContent.js</code>.
          </p>
          {editedCount > 0 && (
            <button type="button" onClick={() => { resetContent(); showToast('Isi produk kembali ke data bawaan'); }} className="mt-2 inline-flex items-center gap-1.5 font-semibold text-ew-ink underline">
              <RotateCcw className="h-3.5 w-3.5" /> Buang {editedCount} perubahan lokal
            </button>
          )}
        </div>
      )}

      {tab !== 'categories' && (
        <div className="mb-5 flex flex-col gap-3 md:flex-row">
          <SearchBox value={query} onChange={setQuery} placeholder="Cari..." />
          {tab !== 'questions' && (
            <select value={product} onChange={(e) => setProduct(e.target.value)} aria-label="Filter produk" className={`${inputCls} md:w-48`}>
              <option value="all">Semua produk</option>
              {APP_PRODUCTS.map((p) => <option key={p.id} value={p.id}>{p.short}</option>)}
            </select>
          )}
          {tab === 'files' && (
            <>
              <select value={format} onChange={(e) => setFormat(e.target.value)} aria-label="Filter jenis" className={`${inputCls} md:w-48`}>
                <option value="all">Semua jenis</option>
                {CONTENT_FORMATS.map((f) => <option key={f} value={f}>{FORMAT_LABEL[f]}</option>)}
              </select>
              <YellowBtn onClick={() => setEditing('new')}><Plus className="h-4 w-4" /> Tambah Materi</YellowBtn>
            </>
          )}
        </div>
      )}

      {tab === 'files' && (
        <Panel className="divide-y divide-ew-line">
          {fileRows.map((m) => (
            <div key={m.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-lg font-semibold text-ew-ink">{m.title}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <Tag tone="gray">{productById(m.product).short} · {sectionLabel(m.product, m.section)}</Tag>
                  <Tag>{FORMAT_LABEL[m.format]}</Tag>
                  <FileStatus row={m} />
                </div>
                {m.url && <p className="mt-1.5 truncate text-sm text-ew-muted">{m.url}</p>}
              </div>
              <div className="flex shrink-0">
                <IconBtn label={`Lihat ${m.title}`} onClick={() => (m.url ? window.open(resolveUrl(m.url), '_blank', 'noopener') : showToast('Belum ada link'))}><Eye className="h-4 w-4" /></IconBtn>
                <IconBtn label={`Edit ${m.title}`} onClick={() => setEditing(m)}><Pencil className="h-4 w-4" /></IconBtn>
                <IconBtn danger label={`Hapus ${m.title}`} onClick={() => setDeleting(m)}><Trash2 className="h-4 w-4" /></IconBtn>
              </div>
            </div>
          ))}
          {fileRows.length === 0 && <p className="px-5 py-10 text-center text-ew-muted">Nggak ada materi yang cocok.</p>}
        </Panel>
      )}

      {tab === 'guides' && (
        <Panel className="divide-y divide-ew-line">
          {guideRows.map(([id, m]) => (
            <div key={id} className="flex items-center justify-between gap-3 px-5 py-4">
              <div>
                <p className="text-lg font-semibold text-ew-ink">{m.title}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <Tag tone="gray">{productById(m.productId).short}{m.sectionId && ` · ${sectionLabel(m.productId, m.sectionId)}`}</Tag>
                  <Tag>{m.minutes} menit baca</Tag>
                </div>
              </div>
              <IconBtn label={`Edit ${m.title}`} onClick={() => showToast('Editor materi tersambung setelah backend aktif')}><Pencil className="h-4 w-4" /></IconBtn>
            </div>
          ))}
        </Panel>
      )}

      {tab === 'questions' && (
        <Panel className="divide-y divide-ew-line">
          {questionRows.map((x) => (
            <div key={x.id} className="flex items-center justify-between gap-3 px-5 py-4">
              <div>
                <p className="text-sm text-ew-muted">#{x.id} · {QUESTION_CATEGORIES.find((c) => c.id === x.category).label}</p>
                <p className="font-semibold text-ew-ink">{x.question}</p>
              </div>
              <IconBtn label="Edit pertanyaan" onClick={() => showToast('Editor pertanyaan tersambung setelah backend aktif')}><Pencil className="h-4 w-4" /></IconBtn>
            </div>
          ))}
        </Panel>
      )}

      {tab === 'categories' && (
        <div className="grid gap-5 lg:grid-cols-3">
          {APP_PRODUCTS.map((p) => (
            <Panel key={p.id} className="p-5">
              <p className="font-bold text-ew-ink">{p.emoji} {p.short}</p>
              <ul className="mt-3 space-y-2">
                {sectionOptions(p.id).map((s) => (
                  <li key={s.id} className="flex items-center justify-between rounded-xl bg-ew-bg px-3.5 py-2.5 text-[15px] text-ew-ink">
                    {s.label}
                    <span className="text-xs text-ew-muted">{content.filter((m) => m.product === p.id && m.section === s.id).length || ''}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          ))}
        </div>
      )}

      {editing && (
        <MaterialModal
          initial={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(form) => {
            saveItem(form);
            showToast(editing === 'new' ? 'Materi ditambahkan' : 'Perubahan disimpan');
            setEditing(null);
          }}
        />
      )}
      {deleting && (
        <ConfirmModal
          text={`"${deleting.title}" bakal dihapus dan nggak muncul lagi di dashboard member.`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => { removeItem(deleting); showToast('Materi dihapus'); setDeleting(null); }}
        />
      )}
    </>
  );
}

/* ----------------------------- Activity ------------------------------ */

export function ActivityPage() {
  const [type, setType] = useState('all');
  const rows = useMemo(() => ADMIN_ACTIVITY.filter((a) => type === 'all' || a.type === type), [type]);
  return (
    <>
      <Title
        title="Aktivitas Pengguna"
        subtitle="Log login, download, pembelian, dan perubahan data oleh pengguna maupun admin."
        action={
          <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter aktivitas" className={`${inputCls} sm:w-60`}>
            <option value="all">Semua aktivitas</option>
            {ACTIVITY_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        }
      />
      <Panel className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-[15px]">
          <thead className="bg-ew-bg text-xs font-semibold uppercase tracking-wide text-ew-muted">
            <tr>{['Waktu', 'Pengguna', 'Aktivitas', 'Detail'].map((h) => <th key={h} className="px-4 py-3.5">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-ew-line">
            {rows.map((a, i) => (
              <tr key={i}>
                <td className="whitespace-nowrap px-4 py-3 text-ew-muted">{a.time}</td>
                <td className="px-4 py-3 font-semibold text-ew-ink">{a.user}</td>
                <td className="px-4 py-3 text-ew-ink">{a.action}</td>
                <td className="px-4 py-3 text-ew-muted">{a.detail}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center text-ew-muted">Belum ada aktivitas jenis ini.</td></tr>}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
