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
import { linkProps } from '../../router';
import {
  MAYAR_AFFILIATE_INVITE_URL,
  MAYAR_DASHBOARD_URL,
  RESERVED_REFERRAL_CODES,
  SAMPLE_AFFILIATES,
  generateReferralCode,
} from '../../data/appData';
import { useAffiliateApplication } from '../affiliateStore';
import { useMember } from './memberStore';
import { Card, PageTitle } from './ui';

const TAKEN_CODES = [...SAMPLE_AFFILIATES.map((a) => a.referralCode), ...RESERVED_REFERRAL_CODES];
const field = 'mt-1.5 w-full rounded-xl border border-ew-line bg-white px-4 py-3 text-[15px] text-ew-ink outline-none focus:border-ew-navy';

function ApplyForm({ application, onSubmit }) {
  const [fullName, setFullName] = useState(application.name);
  const [email, setEmail] = useState(application.email);
  const [whatsapp, setWhatsapp] = useState(application.whatsapp);
  const [code, setCode] = useState(application.referralCode || generateReferralCode(application.name));
  const [codeEdited, setCodeEdited] = useState(false);
  const [codeError, setCodeError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const normalized = code.trim().toUpperCase();
    if (normalized.length < 3) {
      setCodeError('Kode referral minimal 3 karakter (huruf atau angka tanpa spasi).');
      return;
    }
    if (TAKEN_CODES.some((c) => c.toUpperCase() === normalized)) {
      setCodeError(`Kode referral "${normalized}" sudah dipakai member lain.`);
      return;
    }
    onSubmit({ name: fullName, email, whatsapp, referralCode: normalized });
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <section className="flex flex-col justify-between rounded-3xl bg-ew-navy p-6 text-white sm:p-7 lg:col-span-5"
        style={{ backgroundImage: 'radial-gradient(ellipse at 100% 0%, rgba(255,211,42,0.16), transparent 50%)' }}>
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ew-yellow px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-ew-ink">
            <UserPlus className="h-3.5 w-3.5" /> Langkah 1
          </span>
          <h2 className="mt-4 text-xl font-bold">Buat Akun Partner Eduwikan</h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-white/80">
            Daftarkan akun partner lewat tautan undangan resmi supaya setiap komisi penjualan dari referralmu langsung masuk ke saldo akunmu.
          </p>
          <div className="mt-5 rounded-2xl bg-white/10 p-4 text-sm text-white/85">
            <p className="font-bold text-ew-yellow">Komisi masuk otomatis</p>
            <p className="mt-1 leading-relaxed">Nggak perlu nunggu transfer manual. Begitu transaksi berhasil, komisi langsung tercatat di saldo partner kamu.</p>
          </div>
        </div>
        <a href={MAYAR_AFFILIATE_INVITE_URL} target="_blank" rel="noopener noreferrer"
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-ew-yellow px-6 py-3 font-bold text-ew-ink hover:bg-ew-yellow-hover">
          Daftar Partner Komisi <ExternalLink className="h-4 w-4" />
        </a>
      </section>

      <Card className="p-6 sm:p-7 lg:col-span-7">
        <span className="inline-flex rounded-full bg-ew-navy-soft px-3 py-1 text-xs font-bold uppercase tracking-wide text-ew-ink">Langkah 2</span>
        <h2 className="mt-3 text-xl font-bold text-ew-ink">Ajukan Aktivasi Link Referral</h2>
        <p className="mt-1 text-[15px] text-ew-muted">Setelah selesai daftar di Langkah 1, lengkapi data ini untuk mengaktifkan link referral Eduwikan milikmu.</p>

        <form onSubmit={submit} className="mt-5 space-y-4">
          <label className="block text-sm font-semibold text-ew-ink">Nama Lengkap
            <input required value={fullName} placeholder="Contoh: Budi Sentosa Jaya" className={field}
              onChange={(e) => {
                setFullName(e.target.value);
                if (!codeEdited) { setCode(generateReferralCode(e.target.value)); setCodeError(''); }
              }} />
          </label>
          <div>
            <label htmlFor="aff-code" className={`block text-sm font-semibold ${codeError ? 'text-rose-600' : 'text-ew-ink'}`}>
              Request Kode Referral Pilihanmu
            </label>
            <input id="aff-code" required value={code} aria-invalid={Boolean(codeError)} placeholder="Contoh: BUDISJ"
              onChange={(e) => { setCodeEdited(true); setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16)); setCodeError(''); }}
              className={`${field} font-mono font-bold uppercase tracking-wide ${codeError ? 'border-rose-500 bg-rose-50 text-rose-700' : ''}`} />
            {codeError ? (
              <p className="mt-2 flex items-start gap-1.5 text-sm font-semibold text-rose-600"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {codeError}</p>
            ) : (
              <p className="mt-2 text-sm text-ew-muted">
                Pratinjau linkmu: <span className="rounded-md bg-ew-yellow/40 px-2 py-0.5 font-mono font-bold text-ew-ink">eduwikan.id?reff={code || 'KODE'}</span>
              </p>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-ew-ink">Email Terdaftar di Partner
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="budi@gmail.com" className={field} />
            </label>
            <label className="block text-sm font-semibold text-ew-ink">Nomor WhatsApp Aktif
              <input type="tel" required value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="0812xxxxxxxx" className={field} />
            </label>
          </div>
          <button type="submit" className="w-full rounded-xl bg-ew-navy py-3 font-bold text-white hover:bg-ew-navy-deep">Ajukan Sekarang</button>
        </form>
      </Card>
    </div>
  );
}

function PendingState({ application }) {
  return (
    <Card className="border-amber-200 p-6 sm:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-700"><Clock className="h-6 w-6" /></span>
          <div>
            <span className="inline-flex rounded-full bg-ew-yellow px-3 py-0.5 text-xs font-extrabold uppercase tracking-wide text-ew-ink">Menunggu Persetujuan</span>
            <h2 className="mt-2 text-xl font-bold text-ew-ink">Pengajuan Affiliator Sedang Ditinjau</h2>
            <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-ew-muted">
              Tim Eduwikan lagi memverifikasi akun partnermu dan menyiapkan link referral aktif untuk semua produk Eduwikan.
            </p>
          </div>
        </div>
        <a {...linkProps('/admin/affiliates')}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-ew-line px-4 py-2.5 text-sm font-semibold text-ew-ink hover:bg-ew-bg">
          Tinjau di Panel Admin (simulasi) <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
      <div className="mt-6 grid gap-4 rounded-2xl bg-ew-bg p-5 sm:grid-cols-3">
        {[['Nama Lengkap', application.name], ['Email Partner', application.email], ['Kode Referral', application.referralCode]].map(([k, v]) => (
          <div key={k}>
            <p className="text-sm text-ew-muted">{k}</p>
            <p className={`mt-0.5 font-bold text-ew-ink ${k === 'Kode Referral' ? 'font-mono' : ''}`}>{v}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

function ApprovedState({ application }) {
  const { products } = useMember();
  const [copied, setCopied] = useState(false);
  const link = `https://eduwikan.id?reff=${application.referralCode}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); } catch { /* clipboard blocked: still show feedback */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="space-y-5">
      <section className="rounded-3xl bg-ew-navy p-6 text-white sm:p-8"
        style={{ backgroundImage: 'radial-gradient(ellipse at 100% 0%, rgba(255,211,42,0.16), transparent 50%)' }}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ew-yellow px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-ew-ink">
              <Sparkles className="h-3.5 w-3.5" /> Affiliator Aktif
            </span>
            <h2 className="mt-3 text-2xl font-bold">Bagikan Link Referral Eduwikanmu</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-white/80">
              Cukup bagikan 1 link ini. Tiap pengunjung yang beli produk apa pun lewat linkmu otomatis tercatat untuk komisi akunmu.
            </p>
          </div>
          <a href={MAYAR_DASHBOARD_URL} target="_blank" rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-ew-yellow px-6 py-3 font-bold text-ew-ink hover:bg-ew-yellow-hover lg:self-center">
            Lihat Komisi &amp; Saldo <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
        <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-white/10 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3 px-2">
            <Link2 className="h-4 w-4 shrink-0 text-ew-yellow" />
            <code className="truncate text-sm font-bold">{link}</code>
          </div>
          <button type="button" onClick={copy} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-ew-ink hover:bg-ew-yellow">
            {copied ? <><Check className="h-4 w-4 text-emerald-600" /> Tersalin!</> : <><Copy className="h-4 w-4" /> Salin Link</>}
          </button>
        </div>
      </section>

      <Card className="p-6 sm:p-7">
        <h3 className="text-lg font-bold text-ew-ink">Produk yang Berlaku untuk Link Referralmu</h3>
        <p className="mt-1 text-[15px] text-ew-muted">
          Pembelian produk berikut dari link <strong className="text-ew-ink">?reff={application.referralCode}</strong> otomatis menghasilkan komisi untuk akunmu.
        </p>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {products.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 rounded-2xl bg-ew-bg px-4 py-3.5">
              <div className="min-w-0">
                <p className="truncate font-semibold text-ew-ink">{p.emoji} {p.title}</p>
                <p className="truncate text-sm text-ew-muted">Komisi masuk saat checkout berhasil</p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" /> Aktif
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function AffiliatePage() {
  const [application, setApplication] = useAffiliateApplication();
  return (
    <>
      <PageTitle
        title="Program Affiliate Eduwikan"
        subtitle="Ajak teman belajar skill praktis bareng Eduwikan dan dapetin komisi dari tiap pembelian."
      />
      {application.status === 'unregistered' && (
        <ApplyForm application={application} onSubmit={(data) => setApplication({ ...data, status: 'pending', productLinks: {} })} />
      )}
      {application.status === 'pending' && <PendingState application={application} />}
      {application.status === 'approved' && <ApprovedState application={application} />}
    </>
  );
}
