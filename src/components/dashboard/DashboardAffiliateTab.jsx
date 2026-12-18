import { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Link2,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { PRODUCTS } from '../../data/eduwikanData';
import {
  MAYAR_AFFILIATE_INVITE_URL,
  MAYAR_DASHBOARD_URL,
  generateReferralCode,
} from '../../data/memberDummyData';

const AFFILIATE_PRODUCTS = PRODUCTS.slice(0, 4);

export function DashboardAffiliateTab({
  application,
  takenCodes = [],
  onSubmitApplication,
  onSwitchToAdmin,
}) {
  const [fullName, setFullName] = useState(application.name);
  const [email, setEmail] = useState(application.email);
  const [whatsapp, setWhatsapp] = useState(application.whatsapp);
  const [requestedCode, setRequestedCode] = useState(
    application.referralCode || generateReferralCode(application.name)
  );
  const [codeManuallyEdited, setCodeManuallyEdited] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [copied, setCopied] = useState(false);

  const universalLink = `https://eduwikan.id?reff=${application.referralCode}`;

  const handleNameChange = (value) => {
    setFullName(value);
    if (!codeManuallyEdited) {
      setRequestedCode(generateReferralCode(value));
      setCodeError('');
    }
  };

  const handleCodeChange = (value) => {
    const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
    setCodeManuallyEdited(true);
    setRequestedCode(cleaned);
    if (codeError) setCodeError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const normalized = requestedCode.trim().toUpperCase();

    if (normalized.length < 3) {
      setCodeError('Kode referral minimal 3 karakter (huruf atau angka tanpa spasi).');
      return;
    }

    const isTaken = takenCodes.some((c) => c.toUpperCase() === normalized);
    if (isTaken) {
      setCodeError(
        `Kode referral "${normalized}" sudah dipakai member lain.`
      );
      return;
    }

    setCodeError('');
    onSubmitApplication({
      name: fullName,
      email,
      whatsapp,
      referralCode: normalized,
    });
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(universalLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (application.status === 'unregistered') {
    return (
      <div className="grid gap-6 lg:grid-cols-12 animate-fade-slide">
        {/* Step 1: Akun Partner Komisi */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl bg-gradient-to-br from-edu-ocean-deep via-edu-ocean to-[#1F4B9B] p-6 text-white shadow-glow sm:p-7">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-edu-sun px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-edu-ink">
              <UserPlus className="h-3.5 w-3.5" />
              <span>Langkah 1</span>
            </span>
            <h2 className="mt-4 text-xl font-bold tracking-tight">
              Buat Akun Partner Eduwikan
            </h2>
            <p className="mt-2.5 text-xs leading-relaxed text-white/80 sm:text-sm">
              Daftarkan akun partner melalui tautan undangan resmi agar setiap komisi penjualan
              dari referralmu langsung masuk otomatis ke saldo akunmu.
            </p>

            <div className="mt-5 rounded-2xl border border-white/15 bg-white/10 p-4 text-xs text-white/85">
              <p className="font-bold text-edu-sun">Komisi Masuk Otomatis</p>
              <p className="mt-1 leading-relaxed">
                Tidak perlu menunggu transfer manual. Begitu transaksi berhasil, komisi langsung
                tercatat di saldo akun partner kamu.
              </p>
            </div>
          </div>

          <a
            href={MAYAR_AFFILIATE_INVITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-edu-sun px-6 py-3 text-xs font-bold text-edu-ink shadow-sun transition-all hover:bg-edu-sun-hover hover:-translate-y-0.5 sm:text-sm"
          >
            <span>Daftar Partner Komisi</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>

        {/* Step 2: Form Pengajuan Affiliator */}
        <div className="lg:col-span-7 rounded-3xl border border-edu-ocean/10 bg-white p-6 shadow-sm sm:p-7">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-edu-ocean-soft px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-edu-ocean">
            <span>Langkah 2</span>
          </span>
          <h2 className="mt-3 text-xl font-bold text-edu-ink">
            Ajukan Aktivasi Link Referral
          </h2>
          <p className="mt-1 text-xs text-edu-slate">
            Setelah selesai mendaftar di Langkah 1, lengkapi data di bawah untuk mengaktifkan link
            referral Eduwikan milikmu.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-edu-ink">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Contoh: Budi Sentosa Jaya"
                className="mt-1.5 w-full rounded-xl border border-edu-ocean/20 bg-edu-ivory px-4 py-2.5 text-sm text-edu-ink focus:border-edu-ocean focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="affiliate-requested-code"
                className={`block text-xs font-bold ${codeError ? 'text-red-600' : 'text-edu-ink'
                  }`}
              >
                Request Kode Referral Pilihanmu
              </label>
              <div className="relative mt-1.5">
                <input
                  id="affiliate-requested-code"
                  type="text"
                  required
                  value={requestedCode}
                  onChange={(e) => handleCodeChange(e.target.value)}
                  placeholder="Contoh: BUDISJ"
                  aria-invalid={Boolean(codeError)}
                  className={`w-full rounded-xl border px-4 py-2.5 font-mono text-sm font-bold tracking-wide uppercase transition-colors focus:outline-none ${codeError
                      ? 'border-red-500 bg-red-50/70 text-red-700 focus:border-red-600 focus:bg-red-50'
                      : 'border-edu-ocean/20 bg-edu-ivory text-edu-ink focus:border-edu-ocean focus:bg-white'
                    }`}
                />
              </div>

              {codeError ? (
                <p className="mt-2 flex items-start gap-1.5 text-xs font-semibold text-red-600">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{codeError}</span>
                </p>
              ) : (
                <p className="mt-2 text-[11px] text-edu-slate">
                  Pratinjau linkmu nantinya:{' '}
                  <span className="rounded-lg bg-edu-sun/35 px-2 py-0.5 font-mono font-bold text-edu-ink">
                    eduwikan.id?reff={requestedCode || 'KODE'}
                  </span>
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-edu-ink">
                  Email Terdaftar di Partner
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="budi@gmail.com"
                  className="mt-1.5 w-full rounded-xl border border-edu-ocean/20 bg-edu-ivory px-4 py-2.5 text-sm text-edu-ink focus:border-edu-ocean focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-edu-ink">
                  Nomor WhatsApp Aktif
                </label>
                <input
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="mt-1.5 w-full rounded-xl border border-edu-ocean/20 bg-edu-ivory px-4 py-2.5 text-sm text-edu-ink focus:border-edu-ocean focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-edu-ocean py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-edu-sun hover:text-edu-ink"
            >
              Ajukan Sekarang
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (application.status === 'pending') {
    return (
      <div className="rounded-3xl border border-edu-sun/60 bg-white p-6 shadow-sm sm:p-8 animate-fade-slide">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-edu-sun/25 text-edu-ocean">
              <Clock className="h-6 w-6" />
            </span>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-edu-sun px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-edu-ink">
                Menunggu Persetujuan
              </span>
              <h2 className="mt-2 text-xl font-bold text-edu-ink">
                Pengajuan Affiliator Sedang Ditinjau
              </h2>
              <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-edu-slate sm:text-sm">
                Tim Eduwikan sedang memverifikasi pendaftaran akun partnermu dan menyiapkan tautan
                referral aktif untuk seluruh produk Eduwikan.id.
              </p>
            </div>
          </div>

          {onSwitchToAdmin && (
            <button
              type="button"
              onClick={onSwitchToAdmin}
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-edu-ocean/20 bg-edu-ocean-soft px-4 py-2 text-xs font-bold text-edu-ocean transition-colors hover:bg-edu-ocean hover:text-white"
            >
              <span>Tinjau di Tampilan Admin</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="mt-6 grid gap-4 rounded-2xl border border-edu-ocean/10 bg-edu-ivory p-5 sm:grid-cols-3">
          <div>
            <p className="text-[11px] text-edu-slate">Nama Lengkap</p>
            <p className="mt-0.5 text-sm font-bold text-edu-ink">{application.name}</p>
          </div>
          <div>
            <p className="text-[11px] text-edu-slate">Email Partner</p>
            <p className="mt-0.5 text-sm font-bold text-edu-ink">{application.email}</p>
          </div>
          <div>
            <p className="text-[11px] text-edu-slate">Kode Referral</p>
            <p className="mt-0.5 font-mono text-sm font-extrabold text-edu-ocean">
              {application.referralCode}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-slide">
      {/* Universal Referral Link Box */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-edu-ocean-deep via-edu-ocean to-[#2250A4] p-6 text-white shadow-glow sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-edu-sun px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-edu-ink">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Affiliator Aktif</span>
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight">
              Bagikan Link Referral Eduwikanmu
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-white/80 sm:text-sm">
              Cukup bagikan 1 link di bawah ini. Setiap pengunjung yang membeli produk apa pun di
              Eduwikan.id melalui linkmu otomatis tercatat untuk komisi akunmu.
            </p>
          </div>

          <a
            href={MAYAR_DASHBOARD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-edu-sun px-6 py-3 text-xs font-bold text-edu-ink shadow-sun transition-all hover:bg-edu-sun-hover hover:-translate-y-0.5 lg:self-center"
          >
            <span>Lihat Komisi &amp; Saldo</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-white/20 bg-white/10 p-3 sm:flex-row sm:items-center sm:justify-between backdrop-blur-md">
          <div className="flex items-center gap-3 px-2 min-w-0">
            <Link2 className="h-4 w-4 shrink-0 text-edu-sun" />
            <code className="truncate text-xs sm:text-sm font-bold text-white">
              {universalLink}
            </code>
          </div>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-edu-ink transition-colors hover:bg-edu-sun"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span>Tersalin!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Salin Link</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Active Products Included in Referral Link */}
      <div className="rounded-3xl border border-edu-ocean/10 bg-white p-6 shadow-sm sm:p-7">
        <div>
          <h3 className="text-base font-bold text-edu-ink">
            Produk yang Berlaku untuk Link Referralmu
          </h3>
          <p className="mt-0.5 text-xs text-edu-slate">
            Pembelian salah satu produk berikut dari link <strong className="text-edu-ink">?reff={application.referralCode}</strong>{' '}
            otomatis menghasilkan komisi untuk akunmu.
          </p>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {AFFILIATE_PRODUCTS.map((product) => (
            <div
              key={product.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-edu-ocean/10 bg-edu-ivory px-4 py-3.5"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-edu-ink truncate">{product.title}</p>
                <p className="mt-0.5 text-[11px] text-edu-slate truncate">
                  Komisi otomatis masuk saat checkout berhasil
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" />
                <span>Aktif</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
