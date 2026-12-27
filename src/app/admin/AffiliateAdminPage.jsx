import { useState } from 'react';
import { Check, CheckCircle2, Clock, Link as LinkIcon, RotateCcw, ShieldCheck, X } from 'lucide-react';
import { APP_PRODUCTS, SAMPLE_AFFILIATES } from '../../data/appData';
import { emptyApplication, useAffiliateApplication } from '../affiliateStore';
import { useAdmin } from './adminStore';

const defaultLink = (product, code) => `${product.href}?aff=${code}`;

export function AffiliateAdminPage() {
  const { showToast } = useAdmin();
  const [application, setApplication] = useAffiliateApplication();
  const [reviewing, setReviewing] = useState(false);
  const [code, setCode] = useState('');
  const [links, setLinks] = useState({});

  const entries = application.status !== 'unregistered'
    ? [{ id: 'member-current', ...application, isCurrentMember: true }, ...SAMPLE_AFFILIATES]
    : SAMPLE_AFFILIATES;
  const pending = entries.filter((a) => a.status === 'pending').length;
  const approved = entries.filter((a) => a.status === 'approved').length;

  const openReview = () => {
    setCode(application.referralCode);
    setLinks(Object.fromEntries(APP_PRODUCTS.map((p) => [p.id, application.productLinks?.[p.id] || defaultLink(p, application.referralCode)])));
    setReviewing(true);
  };

  const approve = (e) => {
    e.preventDefault();
    setApplication((a) => ({ ...a, status: 'approved', referralCode: code.trim().toUpperCase(), productLinks: links }));
    setReviewing(false);
    showToast(`Affiliate ${application.name} disetujui`);
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-[28px] font-extrabold tracking-tight text-ew-ink">Affiliate</h1>
        <p className="mt-1 text-ew-muted">Kelola pengajuan affiliator, atur kode referral, dan aktifkan link referral per produk.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[['Total Affiliator', entries.length, 'text-ew-ink'], ['Menunggu Persetujuan', pending, 'text-amber-600'], ['Affiliator Aktif', approved, 'text-emerald-600']].map(([label, v, tone]) => (
          <div key={label} className="rounded-2xl border border-ew-line bg-white p-5">
            <p className="text-[15px] text-ew-muted">{label}</p>
            <p className={`mt-1 text-2xl font-extrabold ${tone}`}>{v}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-2xl border border-ew-line bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-ew-ink">Daftar Pengajuan &amp; Affiliator Aktif</h2>
            <p className="mt-0.5 text-[15px] text-ew-muted">Verifikasi member yang sudah daftar partner, atur kode referral, lalu isi link referral tiap produk sebelum approve.</p>
          </div>
          {application.status !== 'unregistered' && (
            <button
              type="button"
              onClick={() => { setReviewing(false); setApplication(emptyApplication()); showToast('Pengajuan member direset'); }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-ew-line px-3.5 py-2 text-sm font-semibold text-ew-muted hover:bg-ew-bg hover:text-ew-ink"
            >
              <RotateCcw className="h-4 w-4" /> Reset Pengajuan Member (simulasi)
            </button>
          )}
        </div>

        <div className="mt-5 space-y-3">
          {entries.map((a) => {
            const isPending = a.status === 'pending';
            return (
              <div key={a.id} className="flex flex-col gap-4 rounded-2xl bg-ew-bg p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-ew-ink">{a.name}</p>
                    {a.isCurrentMember && <span className="rounded-full bg-ew-navy-soft px-2.5 py-0.5 text-xs font-bold text-ew-ink">Member demo</span>}
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${isPending ? 'bg-ew-yellow text-ew-ink' : 'bg-emerald-50 text-emerald-700'}`}>
                      {isPending ? <><Clock className="h-3 w-3" /> Pending</> : <><CheckCircle2 className="h-3 w-3" /> Approved</>}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-ew-muted">
                    {a.email} · WA: {a.whatsapp || '-'} · Kode: <strong className="font-mono text-ew-ink">{a.referralCode}</strong>
                  </p>
                </div>
                {isPending && a.isCurrentMember ? (
                  <button type="button" onClick={openReview}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-ew-navy px-5 py-2.5 text-sm font-bold text-white hover:bg-ew-navy-deep">
                    <ShieldCheck className="h-4 w-4" /> Tinjau &amp; Approve
                  </button>
                ) : (
                  <span className="text-sm font-semibold text-ew-muted">Link: <code className="text-ew-ink">?reff={a.referralCode}</code></span>
                )}
              </div>
            );
          })}
          {application.status === 'unregistered' && (
            <p className="rounded-2xl border border-dashed border-ew-line p-4 text-sm text-ew-muted">
              Simulasi: ajukan affiliate dari Dashboard Member → menu Affiliate, lalu pengajuannya muncul di sini untuk di-approve.
            </p>
          )}
        </div>
      </div>

      {reviewing && (
        <form onSubmit={approve} className="animate-fade-slide mt-5 rounded-2xl border-2 border-ew-navy/25 bg-white p-6 shadow-lg sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-ew-ink">Setujui Pengajuan: {application.name}</h3>
              <p className="mt-1 text-[15px] text-ew-muted">Sesuaikan kode referral kalau perlu, lalu isi link affiliate tiap produk untuk member ini.</p>
            </div>
            <button type="button" onClick={() => setReviewing(false)} aria-label="Tutup form approval" className="rounded-lg p-1.5 hover:bg-ew-bg"><X className="h-5 w-5" /></button>
          </div>
          <label className="mt-5 block text-sm font-semibold text-ew-ink">Kode Referral (otomatis / bisa custom)
            <input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="mt-1.5 w-full max-w-xs rounded-xl border border-ew-line px-4 py-2.5 font-mono font-bold outline-none focus:border-ew-navy" />
          </label>
          <p className="mt-5 text-sm font-semibold text-ew-ink">Link Affiliate per Produk</p>
          <div className="mt-2 space-y-3">
            {APP_PRODUCTS.map((p) => (
              <label key={p.id} className="block text-sm text-ew-muted">{p.emoji} {p.title}
                <span className="relative mt-1 block">
                  <LinkIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ew-muted" />
                  <input type="url" required value={links[p.id] || ''} onChange={(e) => setLinks((l) => ({ ...l, [p.id]: e.target.value }))}
                    className="w-full rounded-xl border border-ew-line py-2.5 pl-10 pr-3 text-sm text-ew-ink outline-none focus:border-ew-navy" />
                </span>
              </label>
            ))}
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => setReviewing(false)} className="rounded-xl border border-ew-line px-5 py-2.5 font-semibold">Batal</button>
            <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-ew-yellow px-6 py-2.5 font-bold text-ew-ink hover:bg-ew-yellow-hover">
              <Check className="h-4 w-4" /> Approve &amp; Aktifkan
            </button>
          </div>
        </form>
      )}
    </>
  );
}
