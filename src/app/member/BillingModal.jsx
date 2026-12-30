import { Busy, Loading } from '../Loading';
import { ask } from '../popup';
import { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Store,
  Landmark,
  LockKeyhole,
  QrCode,
  RefreshCw,
  ShoppingBag,
  Wallet,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { currentReferral } from '../../referral';
import { api } from '../session';
import { formatRupiah } from '../../data/appData';
import { useMember } from './memberStore';

function Channel({ method, selected, select }) {
  const { id, label } = method;
  const Icon =
    id === 'qris' ? QrCode : id.startsWith('va/') ? Landmark : id.startsWith('retail/') ? Store : Wallet;
  return (
    <label
      className={`flex cursor-pointer items-center gap-2 rounded-xl border p-2.5 text-[13px] font-bold transition-colors focus-within:ring-2 focus-within:ring-ew-navy ${id === 'qris' ? 'col-span-2' : ''} ${selected ? 'border-ew-navy bg-ew-navy-soft ring-1 ring-ew-navy' : 'border-ew-line bg-white hover:border-ew-navy/50'}`}
    >
      <input
        className="sr-only"
        type="radio"
        name="method"
        value={id}
        checked={selected}
        onChange={() => select(id)}
      />
      <Icon className="h-[18px] w-[18px] shrink-0 text-ew-navy" />
      <span className="flex-1">
        {label}
        {id.startsWith('va/') && ' VA'}
      </span>
      {id === 'qris' && (
        <span className="hidden text-xs font-medium text-ew-muted sm:inline">
          Scan dari bank atau e-wallet
        </span>
      )}
      <span
        className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${selected ? 'border-ew-navy bg-ew-navy text-white' : 'border-slate-300'}`}
      >
        {selected && <Check size={11} strokeWidth={3} />}
      </span>
    </label>
  );
}

/** Mayar's own checkout inside the dialog. The ?ma= code in src is what credits the affiliate. */
function PartnerCheckout({ order, email, busy, cancel }) {
  const frame = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState('');
  useEffect(() => {
    const { origin } = new URL(order.action);
    // Same message Mayar's embed script sends, without running their script on this page.
    const simplify = () =>
      frame.current?.contentWindow?.postMessage(
        { target: 'mayar-checkout-embed', data: { layoutMode: 'SIMPLE' } },
        origin,
      );
    const ready = (e) => {
      if (e.origin === origin && e.data?.type === 'mayar-iframe-react-ready') simplify();
    };
    window.addEventListener('message', ready);
    const timers = loaded ? [0, 800, 2500].map((ms) => setTimeout(simplify, ms)) : [];
    return () => {
      window.removeEventListener('message', ready);
      timers.forEach(clearTimeout);
    };
  }, [order.action, loaded]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied('Tersalin');
    } catch {
      setCopied('Salin manual');
    }
  }
  return (
    <div className="space-y-3 text-left text-sm leading-relaxed">
      <div className="flex items-center justify-between gap-3 rounded-xl bg-amber-50 px-4 py-2">
        <p className="min-w-0">
          Isi dengan email ini supaya materi terbuka otomatis:
          <strong className="block select-all break-all">{email}</strong>
        </p>
        <button
          type="button"
          onClick={copy}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 font-bold text-ew-navy"
        >
          <Copy size={15} aria-hidden="true" /> <span aria-live="polite">{copied || 'Salin email'}</span>
        </button>
      </div>
      <div className="relative h-[max(360px,54dvh)] overflow-hidden rounded-xl border border-ew-line bg-[#f8f9fa] px-3">
        {!loaded && (
          <Loading fill>Memuat halaman pembayaran…</Loading>
        )}
        <iframe
          ref={frame}
          src={order.action}
          title="Pembayaran Mayar"
          allow="clipboard-write; payment"
          onLoad={() => setLoaded(true)}
          className="relative h-full w-full"
        />
      </div>
      <p className="text-ew-muted">
        Membayar dengan e-wallet atau halaman di atas tidak tampil?{' '}
        <a
          href={order.action}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-ew-navy underline underline-offset-4"
        >
          Buka di tab baru
        </a>
        . Setelah lunas, materi terbuka sendiri di sini.
      </p>
      <button
        type="button"
        disabled={busy}
        onClick={cancel}
        className="min-h-11 font-semibold underline underline-offset-4"
      >
        Batalkan pesanan yang belum dibayar
      </button>
    </div>
  );
}

function Payment({ order, email, busy, check, cancel }) {
  const [copied, setCopied] = useState('');
  const [expired, setExpired] = useState(Date.parse(order.expiresAt) <= Date.now());
  const outlet = order.method?.startsWith('retail/');
  const qr = order.method === 'qris';
  const partner = order.method === 'partner';
  useEffect(() => {
    const timer = setTimeout(() => setExpired(true), Math.max(0, Date.parse(order.expiresAt) - Date.now()));
    return () => clearTimeout(timer);
  }, [order.expiresAt]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(order.code);
      setCopied('Berhasil disalin');
    } catch {
      setCopied('Pilih dan salin kode secara manual.');
    }
  };
  return (
    <div className="space-y-4 text-center">
      {expired ? (
        <p>Waktu pembayaran habis. Periksa status sebelum membuat tagihan baru.</p>
      ) : order.awaitingCode ? (
        <Loading>Menyiapkan kode pembayaran…</Loading>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-left text-sm">
            <strong>{order.label}</strong>
            <span className="text-xs text-ew-muted">
              Bayar sebelum{' '}
              {new Date(order.expiresAt).toLocaleString('id-ID', {
                timeZone: 'Asia/Jakarta',
                ...(partner && { day: 'numeric', month: 'short' }),
                hour: '2-digit',
                minute: '2-digit',
              })}{' '}
              WIB
            </span>
          </div>
          {partner ? (
            <PartnerCheckout order={order} email={email} busy={busy} cancel={cancel} />
          ) : qr && order.code ? (
            <>
              <QRCodeSVG
                className="mx-auto max-w-full"
                value={order.code}
                size={252}
                marginSize={4}
                title="Kode QRIS pembayaran"
              />
              <p className="text-sm leading-relaxed">
                Pindai QRIS dengan aplikasi bank atau dompet digital. Periksa nama penerima dan nominal
                sebelum konfirmasi.
              </p>
            </>
          ) : order.code ? (
            <>
              <div className="rounded-2xl border border-ew-line bg-ew-bg px-3 py-4">
                <p className="text-xs font-semibold text-ew-muted">
                  {outlet ? 'Kode pembayaran' : 'Nomor virtual account'}
                </p>
                <p className="mt-1 select-all break-all text-xl font-extrabold tracking-wide tabular-nums sm:text-2xl">
                  {order.code}
                </p>
                <button
                  type="button"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-ew-navy"
                  onClick={copy}
                >
                  <Copy size={15} /> {outlet ? 'Salin kode bayar' : 'Salin nomor VA'}
                </button>
                <p className="text-xs" role="status">
                  {copied}
                </p>
              </div>
              <div className="text-left text-sm">
                <h3 className="font-bold">
                  Cara bayar {outlet ? 'di' : 'melalui'} {order.label}
                </h3>
                <ol className="mt-2 list-decimal space-y-2 pl-5 leading-relaxed text-ew-muted">
                  {outlet ? (
                    <>
                      <li>Datangi kasir {order.label} sebelum batas waktu pembayaran.</li>
                      <li>
                        Sampaikan bahwa kamu ingin membayar belanja online. Tunjukkan kode pembayaran di atas
                        kepada kasir.
                      </li>
                      <li>
                        Pastikan tagihan sebesar {formatRupiah(order.amount)}. Periksa biaya tambahan yang
                        disampaikan kasir sebelum membayar.
                      </li>
                      <li>Simpan struk dan periksa status pembayaran di sini.</li>
                    </>
                  ) : (
                    <>
                      <li>Buka menu pembayaran Virtual Account di aplikasi bank atau ATM.</li>
                      <li>Masukkan nomor VA di atas dan pastikan nominalnya {formatRupiah(order.amount)}.</li>
                      <li>Konfirmasi pembayaran di bank, lalu periksa status di sini.</li>
                    </>
                  )}
                </ol>
              </div>
            </>
          ) : order.action ? (
            <a
              href={order.action}
              rel="noopener noreferrer"
              target="_blank"
              className="block rounded-xl bg-ew-navy p-3 font-semibold text-white"
            >
              Konfirmasi di {order.label}
            </a>
          ) : (
            <div className="space-y-3 rounded-xl bg-ew-bg p-4 text-left text-sm leading-relaxed">
              <p>
                Kode pembayaran belum tersedia untuk tagihan ini. Jika sudah membayar, periksa status dan
                jangan bayar ulang.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={cancel}
                className="font-semibold underline underline-offset-4"
              >
                Tutup tagihan yang belum dibayar
              </button>
            </div>
          )}
        </>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={check}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-ew-yellow p-3.5 text-sm font-bold"
      >
        <RefreshCw size={16} className={busy ? 'animate-spin' : ''} />
        Periksa status pembayaran
      </button>
    </div>
  );
}

export function BillingModal({ product, onClose }) {
  const { member, owned, orders, canPay, refresh, navigate } = useMember();
  const dialog = useRef(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [methods, setMethods] = useState(null);
  const [method, select] = useState('');
  const [created, setCreated] = useState(null);
  const pending = orders.find((o) => o.productId === product.id && o.status === 'pending');
  const order = pending?.checkout ?? (created && !orders.some((o) => o.id === created.id) ? created : null);
  const paid = owned.includes(product.id);
  const choose = !paid && !order && canPay && product.ready;
  const partner = choose && methods?.find((m) => m.id === 'partner');
  const price = order?.amount ?? partner?.amount ?? product.price;
  useEffect(() => {
    const el = dialog.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    el.showModal();
    return () => {
      el.close();
      document.body.style.overflow = overflow;
    };
  }, []);
  useEffect(() => {
    if (!choose) return;
    setMethods(null);
    select('');
    let active = true;
    const query = new URLSearchParams({ product: product.id, ref: currentReferral() || '' });
    api('/payment-methods?' + query)
      .then((list) => {
        if (active) {
          setMethods(list);
          select(list[0]?.id || '');
        }
      })
      .catch(() => {
        if (active) setMethods([]);
      });
    return () => {
      active = false;
    };
  }, [choose, product.id]);
  async function pay(e) {
    e.preventDefault();
    if (busy || !choose || !method) return;
    setBusy(true);
    setMessage('');
    try {
      const result = await api('/checkout', 'POST', {
        mobile: new FormData(e.currentTarget).get('mobile'),
        productId: product.id,
        expectedPrice: product.price,
        paymentMethod: method,
        referral: currentReferral(),
      });
      setCreated(result);
      dialog.current?.querySelector('section')?.scrollTo(0, 0);
    } catch (err) {
      setMessage(err.message);
    } finally {
      await refresh().catch(() => {});
      setBusy(false);
    }
  }
  async function cancel() {
    const sure = await ask({
      title: 'Tutup tagihan ini?',
      text: 'Lanjutkan hanya jika kamu belum membayar.',
      confirm: 'Tutup tagihan',
      cancel: 'Kembali',
    });
    if (!sure) return;
    setBusy(true);
    try {
      await api('/orders/' + order.id + '/close-incomplete', 'POST');
      setCreated(null);
      setMessage('Tagihan sebelumnya sudah ditutup.');
    } catch (err) {
      setMessage(err.message);
    } finally {
      await refresh().catch(() => {});
      setBusy(false);
    }
  }
  const waiting = order?.method === 'partner' ? order.id : null;
  useEffect(() => {
    if (!waiting) return;
    // Mayar's page cannot tell this dialog that the payment went through.
    const timer = setInterval(() => {
      if (document.hidden) return;
      api('/orders/' + waiting + '/check', 'POST')
        .then(refresh)
        .catch(() => {});
    }, 12000);
    return () => clearInterval(timer);
  }, [waiting]);
  async function check() {
    setBusy(true);
    setMessage('');
    try {
      await api('/orders/' + order.id + '/check', 'POST');
      await refresh();
      setMessage('Status diperbarui. Jika sudah membayar, jangan bayar ulang.');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="billing-title"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
      className={`m-auto w-[calc(100%-1.25rem)] max-w-[550px] overflow-hidden rounded-[24px] bg-white p-0 text-ew-ink shadow-2xl backdrop:bg-ew-ink/50 backdrop:backdrop-blur-sm ${order?.method === 'partner' ? 'sm:max-w-[760px]' : order ? 'sm:max-w-[620px]' : ''}`}
    >
      <form onSubmit={pay} className="flex max-h-[92dvh] flex-col">
        <header className="flex items-center gap-3 px-5 pb-4 pt-5 sm:px-6">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-ew-navy text-ew-yellow">
            <ShoppingBag size={21} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="billing-title" className="text-xl font-extrabold tracking-tight">
              {paid ? 'Pembayaran berhasil' : order ? 'Selesaikan pembayaran' : 'Pembayaran Eduwikan'}
            </h2>
            <p className="truncate text-xs text-ew-muted">{member.email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pembayaran"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ew-line hover:bg-ew-bg"
          >
            <X size={18} />
          </button>
        </header>
        <section className="min-h-0 space-y-4 overflow-y-auto overscroll-contain px-5 pb-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ew-bg p-4 text-sm [overflow-wrap:anywhere]">
            <div>
              <h3 className="font-bold">{product.title}</h3>
              <p className="mt-1 text-xs text-ew-muted">{product.accessIds.length} materi · Sekali bayar</p>
            </div>
            <strong className="text-lg tracking-tight">{formatRupiah(price)}</strong>
          </div>
          {paid ? (
            <div className="space-y-4 text-center">
              <CheckCircle2 className="mx-auto text-emerald-600" size={38} />
              <p>Akses produk sudah aktif di akun ini.</p>
              <button
                type="button"
                className="w-full rounded-xl bg-ew-yellow p-3 font-bold"
                onClick={() => {
                  onClose();
                  navigate('/dashboard/p/' + product.id);
                }}
              >
                Buka materi
              </button>
            </div>
          ) : order ? (
            <Payment key={order.id} order={order} email={member.email} busy={busy} check={check} cancel={cancel} />
          ) : partner ? (
            <div className="space-y-3 text-[15px] leading-relaxed">
              <p>Kamu akan membayar lewat Mayar, penyedia pembayaran Eduwikan, langsung di jendela ini.</p>
              <p className="rounded-xl bg-ew-bg p-4">
                Saat diminta email, isi <strong className="break-all">{member.email}</strong> supaya materi terbuka
                otomatis di akun ini.
              </p>
            </div>
          ) : choose ? (
            <>
              <label className="block text-sm font-bold">
                Nomor HP
                <input
                  name="mobile"
                  defaultValue={member.mobile || ''}
                  required
                  type="tel"
                  autoComplete="tel"
                  pattern="[+]?[0-9]{9,15}"
                  placeholder="081234567890"
                  className="mt-1.5 w-full rounded-xl border border-ew-line px-3.5 py-3 text-base font-medium focus:border-ew-navy"
                />
              </label>
              <p className="text-xs leading-relaxed text-ew-muted">
                Nomor HP disimpan di profil saat membuat tagihan. Nama, email, nomor HP, dan rincian pesanan
                diteruskan ke penyedia pembayaran.
              </p>
              <fieldset disabled={busy}>
                <legend className="mb-2 text-sm font-bold">Metode pembayaran</legend>
                {methods?.length ? (
                  <div className="grid grid-cols-2 gap-2">
                    {methods.map((m) => (
                      <Channel key={m.id} method={m} selected={method === m.id} select={select} />
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-ew-muted">
                    {methods
                      ? 'Metode pembayaran belum tersedia. Tutup dan buka kembali untuk mencoba lagi.'
                      : <Loading>Memuat metode pembayaran…</Loading>}
                  </div>
                )}
              </fieldset>
            </>
          ) : (
            <p>{product.ready ? 'Pembayaran sedang tidak tersedia.' : 'Produk belum siap dijual.'}</p>
          )}
          {!paid && !choose && message && (
            <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm">
              {message}
            </p>
          )}
        </section>
        {choose && (
          <footer className="shrink-0 border-t border-ew-line bg-white px-5 py-4 sm:px-6">
            {message && (
              <p role="alert" className="mb-2 text-sm text-rose-700">
                {message}
              </p>
            )}
            <button
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-ew-yellow p-3.5 font-extrabold hover:bg-ew-yellow-hover disabled:opacity-60"
              disabled={busy || !method}
            >
              <LockKeyhole size={17} />
              {busy ? <Busy>Menyiapkan tagihan…</Busy> : partner ? 'Lanjut ke pembayaran' : 'Bayar ' + formatRupiah(price)}
            </button>
          </footer>
        )}
      </form>
    </dialog>
  );
}
