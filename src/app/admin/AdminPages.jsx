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
  INTERVIEW_QUESTIONS,
  PAYMENT_STATUS,
  formatRupiah,
} from '../../data/appData';
import { Tag } from '../shared';
import { useAdmin } from './adminStore';

/* ---------------------------- shared bits ---------------------------- */

export function Title({ title, subtitle, action }) {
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

export const Panel = ({ className = '', children }) => (
  <div className={`rounded-2xl border border-ew-line bg-white ${className}`}>{children}</div>
);

export const inputCls = 'w-full rounded-xl border border-ew-line bg-white px-4 py-3 text-[15px] outline-none focus:border-ew-navy';

export function SearchBox({ value, onChange, placeholder }) {
  return (
    <label className="relative flex-1">
      <span className="sr-only">{placeholder}</span>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ew-muted" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${inputCls} pl-10`} />
    </label>
  );
}

export function YellowBtn({ children, ...props }) {
  return (
    <button type="button" className="inline-flex items-center justify-center gap-2 rounded-xl bg-ew-yellow px-5 py-3 text-[15px] font-bold text-ew-ink hover:bg-ew-yellow-hover" {...props}>
      {children}
    </button>
  );
}

export function IconBtn({ label, onClick, danger, children }) {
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

export function Modal({ title, onClose, children, footer, wide = false }) {
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ew-ink/60" onClick={onClose} />
      <div className={`animate-fade-slide relative max-h-[90vh] w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl`}>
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

export function ConfirmModal({ text, onCancel, onConfirm, label = 'Hapus' }) {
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
  const { users, navigate, access, products, orders } = useAdmin();
  const paid = orders.filter((o) => o.status === 'paid');
  const owners = (id) => users.filter((u) => u.products.includes(id)).length;
  const stats = [
    [Users, users.length, 'Total Pengguna'],
    [UserCheck, users.filter((u) => u.products.length > 0).length, 'Punya Minimal 1 Produk'],
    [Receipt, paid.length, 'Pembayaran Lunas'],
    [Wallet, formatRupiah(paid.reduce((n, o) => n + o.amount, 0)), 'Total Pemasukan'],
    ...products.slice(0, 3).map((p) => [UserCheck, owners(p.id), `Pemilik ${p.short}`]),
    [Zap, users.filter((u) => /menit|jam/.test(u.lastActive) || /^[1-7] hari/.test(u.lastActive)).length, 'Aktif 7 Hari Terakhir'],
    [UserX, users.filter((u) => !u.active).length, 'Akun Dinonaktifkan'],
    [FileText, access.length, 'File Akses'],
    [BookOpen, products.length, 'Produk'],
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
  const { products } = useAdmin();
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
            {products.map((p) => (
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
  const { users, setUsers, products, showToast } = useAdmin();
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
    showToast(`Akses ${products.find((p) => p.id === pid)?.short} ${has ? 'dicabut dari' : 'dibuka untuk'} ${u.name}`);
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
                    {products.map((p) => {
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

/* ----------------------------- Payments ------------------------------ */

export function PaymentsPage() {
  const { orders, products } = useAdmin();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const q = query.trim().toLowerCase();
  const rows = orders.filter((o) => (status === 'all' || o.status === status) && (!q || `${o.buyer} ${o.ref}`.toLowerCase().includes(q)));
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
              const p = products.find((x) => x.id === o.productId) || { emoji: '📦', short: 'Produk dihapus' };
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
