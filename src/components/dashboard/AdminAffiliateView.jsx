import { useState } from 'react';
import { Check, CheckCircle2, Clock, Link as LinkIcon, ShieldCheck, X } from 'lucide-react';
import { PRODUCTS } from '../../data/eduwikanData';

const AFFILIATE_PRODUCTS = PRODUCTS.slice(0, 4);

export function AdminAffiliateView({
  memberApplication,
  otherAffiliates,
  onApproveApplication,
  onResetToUnregistered,
}) {
  const [reviewing, setReviewing] = useState(false);
  const [customCode, setCustomCode] = useState(memberApplication.referralCode || 'RANIK');
  const [productLinks, setProductLinks] = useState(() => {
    const initial = {};
    AFFILIATE_PRODUCTS.forEach((p) => {
      initial[p.id] = memberApplication.productLinks?.[p.id] || '';
    });
    return initial;
  });

  const openReview = () => {
    setCustomCode(memberApplication.referralCode || 'RANIK');
    const nextLinks = {};
    AFFILIATE_PRODUCTS.forEach((p) => {
      nextLinks[p.id] =
        memberApplication.productLinks?.[p.id] ||
        `https://dewimalini.myr.id/pl/${p.id}?aff=${memberApplication.referralCode || 'RANIK'}`;
    });
    setProductLinks(nextLinks);
    setReviewing(true);
  };

  const handleApproveSubmit = (e) => {
    e.preventDefault();
    onApproveApplication({
      referralCode: customCode.trim().toUpperCase(),
      productLinks,
    });
    setReviewing(false);
  };

  const allEntries =
    memberApplication.status !== 'unregistered'
      ? [
          {
            id: 'member-current',
            ...memberApplication,
            isCurrentMember: true,
          },
          ...otherAffiliates,
        ]
      : otherAffiliates;

  const pendingCount = allEntries.filter((a) => a.status === 'pending').length;
  const approvedCount = allEntries.filter((a) => a.status === 'approved').length;

  return (
    <div className="space-y-6 animate-fade-slide">
      {/* Admin Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-edu-ocean/10 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-edu-slate">Total Affiliator</p>
          <p className="mt-1 text-2xl font-extrabold text-edu-ink">{allEntries.length}</p>
        </div>
        <div className="rounded-2xl border border-edu-sun/50 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-edu-slate">Menunggu Persetujuan</p>
          <p className="mt-1 text-2xl font-extrabold text-edu-ocean">{pendingCount}</p>
        </div>
        <div className="rounded-2xl border border-edu-ocean/10 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-edu-slate">Affiliator Aktif</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">{approvedCount}</p>
        </div>
      </div>

      {/* Applications Table */}
      <div className="rounded-3xl border border-edu-ocean/10 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-edu-ink">
              Daftar Pengajuan &amp; Affiliator Aktif
            </h2>
            <p className="mt-0.5 text-xs text-edu-slate">
              Admin memverifikasi anggota yang sudah terdaftar, mengatur kode referral, dan mengisi
              tautan referral per produk sebelum menyetujui.
            </p>
          </div>
          {memberApplication.status !== 'unregistered' && (
            <button
              type="button"
              onClick={() => {
                setReviewing(false);
                onResetToUnregistered();
              }}
              className="rounded-full border border-edu-ocean/20 px-3.5 py-1.5 text-[11px] font-bold text-edu-slate hover:bg-edu-ocean-soft hover:text-edu-ink"
            >
              Reset Pengajuan Member
            </button>
          )}
        </div>

        <div className="mt-5 space-y-3">
          {allEntries.map((entry) => {
            const isPending = entry.status === 'pending';
            return (
              <div
                key={entry.id}
                className="flex flex-col gap-4 rounded-2xl border border-edu-ocean/10 bg-edu-ivory p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-edu-ink">{entry.name}</p>
                    {entry.isCurrentMember && (
                      <span className="rounded-full bg-edu-ocean-soft px-2.5 py-0.5 text-[10px] font-bold text-edu-ocean">
                        Akun Member Ini
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        isPending
                          ? 'bg-edu-sun text-edu-ink'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {isPending ? (
                        <>
                          <Clock className="h-3 w-3" />
                          <span>Pending</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Approved</span>
                        </>
                      )}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-edu-slate">
                    {entry.email} &bull; WA: {entry.whatsapp || '-'} &bull; Kode:{' '}
                    <strong className="font-mono text-edu-ink">{entry.referralCode}</strong>
                  </p>
                </div>

                {isPending && entry.isCurrentMember ? (
                  <button
                    type="button"
                    onClick={openReview}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-edu-ocean px-5 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-edu-sun hover:text-edu-ink"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Tinjau &amp; Approve</span>
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-edu-slate">
                    Link: <code className="text-edu-ocean">?reff={entry.referralCode}</code>
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Inline Approval Form Panel */}
      {reviewing && (
        <form
          onSubmit={handleApproveSubmit}
          className="animate-fade-slide rounded-3xl border-2 border-edu-ocean/25 bg-white p-6 shadow-float sm:p-7"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-edu-ink">
                Setujui Pengajuan: {memberApplication.name}
              </h3>
              <p className="mt-1 text-xs text-edu-slate">
                Sesuaikan kode referral jika perlu, lalu isikan tautan affiliate masing-masing
                produk untuk member ini.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setReviewing(false)}
              aria-label="Tutup form approval"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-edu-ocean-soft text-edu-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5">
            <label className="block text-xs font-bold text-edu-ink">
              Kode Referral (Otomatis / Bisa Custom Admin)
            </label>
            <input
              type="text"
              required
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value.toUpperCase())}
              className="mt-1.5 w-full max-w-xs rounded-xl border border-edu-ocean/25 bg-edu-ivory px-4 py-2.5 font-mono text-sm font-bold text-edu-ink focus:border-edu-ocean focus:bg-white focus:outline-none"
            />
          </div>

          <div className="mt-5 space-y-3">
            <p className="text-xs font-bold text-edu-ink">
              Tautan Affiliate Per Produk
            </p>
            {AFFILIATE_PRODUCTS.map((product) => (
              <div key={product.id}>
                <label className="block text-[11px] font-semibold text-edu-slate">
                  {product.title}
                </label>
                <div className="relative mt-1">
                  <LinkIcon className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-edu-slate" />
                  <input
                    type="url"
                    required
                    value={productLinks[product.id] || ''}
                    onChange={(e) =>
                      setProductLinks((prev) => ({
                        ...prev,
                        [product.id]: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-edu-ocean/20 bg-edu-ivory py-2 pl-9 pr-3 text-xs text-edu-ink focus:border-edu-ocean focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setReviewing(false)}
              className="rounded-full border border-edu-ocean/20 px-5 py-2.5 text-xs font-semibold text-edu-ink"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-edu-sun px-6 py-2.5 text-xs font-bold text-edu-ink shadow-sun transition-all hover:bg-edu-sun-hover"
            >
              <Check className="h-4 w-4" />
              <span>Approve &amp; Aktifkan</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
