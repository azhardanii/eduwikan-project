import { siteOrigin } from '../../domains';
import { useState } from 'react';
import { Check, Clock, Copy, ExternalLink } from 'lucide-react';
import { MAYAR_AFFILIATE_INVITE_URL, MAYAR_DASHBOARD_URL, generateReferralCode } from '../../data/appData';
import { api } from '../session';
import { useMember } from './memberStore';
import { Card, PageTitle } from './ui';

const field =
  'mt-1.5 w-full rounded-xl border border-[#7F8DA3] bg-white px-4 py-3 text-base text-ew-ink focus:border-ew-navy';
const external = { target: '_blank', rel: 'noopener noreferrer' };

function LinkField({ id, value, onChange, required }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-ew-ink">
        Link affiliate Mayar
      </label>
      <p id={id + '-help'} className="mt-1 text-sm leading-relaxed text-ew-muted">
        Salin <strong className="text-ew-ink">satu</strong> link affiliate dari dashboard Mayar, produk mana
        saja. Eduwikan memakainya untuk semua produk.
        {!required && ' Belum punya? Kosongkan dulu dan lengkapi nanti di halaman ini.'}
      </p>
      <input
        id={id}
        type="text"
        inputMode="url"
        required={required}
        maxLength={20000}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        aria-describedby={id + '-help'}
        placeholder="https://nama.myr.id/pl/produk?ma=KODE"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={field}
      />
    </div>
  );
}

function LinkPanel({ affiliate, products }) {
  const { refresh, showToast } = useMember();
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const covered = products.filter((p) => affiliate.products.includes(p.id));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/affiliate/link', 'PUT', { link });
      await refresh();
      setLink('');
      showToast('Link tersimpan');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const form = (
    <form onSubmit={submit} className="mt-4 space-y-3">
      <LinkField id="mayar-link" required value={link} onChange={setLink} />
      {error && (
        <p role="alert" className="text-sm font-semibold text-rose-700">
          {error}
        </p>
      )}
      <button
        disabled={busy}
        className="min-h-11 w-full rounded-xl bg-ew-navy px-6 py-3 font-bold text-white hover:bg-ew-navy-deep disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {busy ? 'Menyimpan link…' : 'Simpan link'}
      </button>
    </form>
  );

  if (!affiliate.mayarCode)
    return (
      <Card className="p-6 sm:p-7">
        <h2 className="text-lg font-bold text-ew-ink">Sambungkan link Mayar</h2>
        <p className="mt-1 text-[15px] text-ew-muted">Tanpa link ini, komisi belum bisa tercatat untukmu.</p>
        {form}
      </Card>
    );

  return (
    <Card className="p-6 sm:p-7">
      <h2 className="text-lg font-bold text-ew-ink">Link Mayar tersambung</h2>
      <p className="mt-1 text-[15px] text-ew-muted">
        Kode Mayar <strong className="break-all text-ew-ink">{affiliate.mayarCode}</strong> dipakai untuk
        semua produk di bawah. Produk baru ikut otomatis.
      </p>
      <ul className="mt-4 divide-y divide-ew-line">
        {covered.map((p) => (
          <li key={p.id} className="break-words py-3.5 font-semibold text-ew-ink">
            {p.title}
          </li>
        ))}
      </ul>
      <details className="mt-3">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-ew-navy underline underline-offset-4">
          Ganti link
        </summary>
        {form}
      </details>
    </Card>
  );
}

function ApplyForm({ previous }) {
  const { member, refresh, showToast } = useMember();
  const [form, setForm] = useState({
    name: previous?.name || member.name,
    code: previous?.code || generateReferralCode(member.name),
    email: previous?.email || member.email,
    whatsapp: previous?.whatsapp || member.mobile || '',
    link: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/affiliate', 'POST', form);
      await refresh();
      showToast('Pengajuan terkirim');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-12">
      <section className="rounded-3xl bg-ew-navy p-6 text-white sm:p-7 lg:col-span-5">
        <h2 className="text-xl font-bold">1. Daftar akun affiliate di Mayar</h2>
        <p className="mt-2.5 text-[15px] leading-relaxed text-white/85">
          Mayar menghitung komisi dan mengirimnya ke saldo akun Mayar kamu. Karena itu, kamu perlu punya akun
          di sana sebelum mengajukan.
        </p>
        <a
          href={MAYAR_AFFILIATE_INVITE_URL}
          {...external}
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-ew-yellow px-6 py-3 font-bold text-ew-ink hover:bg-ew-yellow-hover"
        >
          Daftar di Mayar <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
        <p className="mt-5 border-t border-white/20 pt-4 text-sm leading-relaxed text-white/85">
          Mayar memotong biaya layanan dari komisi. Untuk menarik saldo, Mayar meminta verifikasi akun dan
          rekening.
        </p>
      </section>

      <Card className="p-6 sm:p-7 lg:col-span-7">
        <h2 className="text-xl font-bold text-ew-ink">2. Ajukan link referral</h2>
        {previous && (
          <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-ew-ink">
            Link referralmu sedang tidak aktif. Periksa data di bawah, lalu kirim ulang pengajuan.
          </p>
        )}
        <form onSubmit={submit} className="mt-5 space-y-4">
          <label className="block text-sm font-semibold text-ew-ink">
            Nama lengkap
            <input
              required
              maxLength={240}
              autoComplete="name"
              value={form.name}
              onChange={set('name')}
              className={field}
            />
          </label>
          <label className="block text-sm font-semibold text-ew-ink">
            Kode referral
            <input
              required
              minLength={3}
              maxLength={24}
              autoComplete="off"
              aria-describedby="code-help"
              value={form.code}
              onChange={(e) =>
                setForm({ ...form, code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') })
              }
              className={`${field} font-bold`}
            />
          </label>
          <p id="code-help" className="!mt-2 break-all text-sm text-ew-muted">
            Linkmu nanti: {siteOrigin().replace(/^https?:\/\//, '')}/?reff={form.code || 'KODE'}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-ew-ink">
              Email akun Mayar
              <input
                required
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={set('email')}
                className={field}
              />
            </label>
            <label className="block text-sm font-semibold text-ew-ink">
              Nomor WhatsApp
              <input
                required
                type="tel"
                autoComplete="tel"
                pattern="[+]?[0-9]{9,15}"
                title="9 sampai 15 angka tanpa spasi"
                placeholder="081234567890"
                value={form.whatsapp}
                onChange={set('whatsapp')}
                className={field}
              />
            </label>
          </div>
          <LinkField id="apply-link" value={form.link} onChange={(link) => setForm({ ...form, link })} />
          {error && (
            <p role="alert" className="text-sm font-semibold text-rose-700">
              {error}
            </p>
          )}
          <button
            disabled={busy}
            className="w-full rounded-xl bg-ew-navy py-3 font-bold text-white hover:bg-ew-navy-deep disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? 'Mengirim pengajuan…' : 'Kirim pengajuan'}
          </button>
          <p className="text-sm text-ew-muted">
            Dengan mengirim, kamu menyetujui{' '}
            <a
              href="/terms-of-service"
              {...external}
              className="font-semibold text-ew-navy underline underline-offset-4"
            >
              syarat affiliate Eduwikan
            </a>
            .
          </p>
        </form>
      </Card>
    </div>
  );
}

function Pending({ affiliate, products }) {
  return (
    <div className="space-y-5">
      <Card className="p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <Clock className="mt-1 h-6 w-6 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <h2 className="text-xl font-bold text-ew-ink">Pengajuan sedang ditinjau</h2>
            <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-ew-muted">
              {affiliate.mayarCode
                ? 'Data dan linkmu sudah lengkap. Link referral muncul di halaman ini setelah admin menyetujui.'
                : 'Admin bisa menyetujui setelah link Mayar kamu tersambung. Tempel linknya di bawah.'}
            </p>
          </div>
        </div>
        <dl className="mt-6 grid gap-4 border-t border-ew-line pt-5 sm:grid-cols-3">
          {[
            ['Nama', affiliate.name],
            ['Email akun Mayar', affiliate.email],
            ['Kode referral', affiliate.code],
          ].map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-sm text-ew-muted">{label}</dt>
              <dd className="mt-0.5 break-words font-bold text-ew-ink">{value || 'Belum diisi'}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <LinkPanel affiliate={affiliate} products={products} />
    </div>
  );
}

function Approved({ affiliate, referrals, products }) {
  const { showToast } = useMember();
  const [copied, setCopied] = useState(false);
  const [page, setPage] = useState('');
  const pages = products.filter((p) => p.sellOnline && p.mayarActive);
  const link = siteOrigin() + '/' + page + '?reff=' + affiliate.code;
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Browser menolak penyalinan. Pilih link lalu salin manual.');
    }
  }
  return (
    <div className="space-y-5">
      <section className="rounded-3xl bg-ew-navy p-6 text-white sm:p-8">
        <h2 className="text-2xl font-bold">Link referralmu aktif</h2>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-white/85">
          Bagikan link semua produk, atau pilih satu produk agar orang langsung sampai di halamannya. Pembelian dalam 30 hari setelah link dibuka tercatat atas
          namamu, selama pembeli memakai browser yang sama dan tidak membuka link affiliate lain.
        </p>
        <label className="mt-6 block max-w-md text-[15px] font-semibold">
          Link untuk
          <select
            value={page}
            onChange={(e) => {
              setPage(e.target.value);
              setCopied(false);
            }}
            className="mt-1.5 min-h-11 w-full rounded-xl border border-ew-line bg-white px-3 py-2.5 text-base text-ew-ink"
          >
            <option value="">Semua produk</option>
            {pages.map((p) => (
              <option key={p.id} value={p.slug}>
                {p.title}
              </option>
            ))}
          </select>
        </label>
        <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-white/10 p-3 sm:flex-row sm:items-center">
          <code className="min-w-0 flex-1 select-all break-all px-2 font-sans text-[15px] font-bold">
            {link}
          </code>
          <button
            type="button"
            onClick={copy}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-ew-yellow px-5 py-2.5 font-bold text-ew-ink hover:bg-ew-yellow-hover"
          >
            {copied ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            <span aria-live="polite">{copied ? 'Link tersalin' : 'Salin link'}</span>
          </button>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-5">
          <p className="text-[15px]">
            <strong className="text-lg">{referrals}</strong> pembelian lunas dari linkmu
          </p>
          <a
            href={MAYAR_DASHBOARD_URL}
            {...external}
            className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4"
          >
            Lihat komisi di Mayar <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      <LinkPanel affiliate={affiliate} products={products} />
    </div>
  );
}

export function AffiliatePage() {
  const { affiliate, referrals, products } = useMember();
  return (
    <>
      <PageTitle
        title="Program Affiliate"
        subtitle="Bagikan Eduwikan ke temanmu dan dapatkan komisi dari pembelian lewat linkmu."
      />
      {affiliate?.status === 'APPROVED' ? (
        <Approved affiliate={affiliate} referrals={referrals} products={products} />
      ) : affiliate?.status === 'PENDING' ? (
        <Pending affiliate={affiliate} products={products} />
      ) : (
        <ApplyForm previous={affiliate} />
      )}
    </>
  );
}
