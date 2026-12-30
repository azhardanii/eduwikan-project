import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Landmark,
  LockKeyhole,
  QrCode,
  RefreshCw,
  ShoppingBag,
  Wallet,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '../session';
import { formatRupiah } from '../../data/appData';
import { useMember } from './memberStore';

const hosted = { id: '', label: 'Pilihan lain di Mayar' };

function Channel({ method, selected, select }) {
  const { id, label } = method;
  const Icon = id === 'qris' ? QrCode : id.startsWith('va/') ? Landmark : id ? Wallet : CreditCard;
  return (
    <label
      className={`flex cursor-pointer items-center gap-2 rounded-xl border p-2.5 text-[13px] font-bold transition-colors focus-within:ring-2 focus-within:ring-ew-navy ${id === 'qris' || !id ? 'col-span-2' : ''} ${selected ? 'border-ew-navy bg-ew-navy-soft ring-1 ring-ew-navy' : 'border-ew-line bg-white hover:border-ew-navy/50'}`}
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

function Payment({ order, busy, check }) {
  const [copied, setCopied] = useState('');
  const [expired, setExpired] = useState(Date.parse(order.expiresAt) <= Date.now());
  useEffect(() => {
    const timer = setTimeout(() => setExpired(true), Math.max(0, Date.parse(order.expiresAt) - Date.now()));
    return () => clearTimeout(timer);
  }, [order.expiresAt]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(order.code);
      setCopied('Nomor disalin');
    } catch {
      setCopied('Pilih dan salin nomor secara manual.');
    }
  };
  return (
    <div className="space-y-3 text-center">
      {expired ? (
        <p>Waktu pembayaran habis. Periksa status sebelum membuat tagihan baru.</p>
      ) : !order.link ? (
        <p>Mayar sedang menyiapkan tagihan.</p>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3 text-left text-sm">
            <strong>
              {order.label}
              {order.method?.startsWith('va/') && ' Virtual Account'}
            </strong>
            <span className="text-xs text-ew-muted">
              Bayar sebelum{' '}
              {new Date(order.expiresAt).toLocaleTimeString('id-ID', {
                timeZone: 'Asia/Jakarta',
                hour: '2-digit',
                minute: '2-digit',
              })}{' '}
              WIB
            </span>
          </div>
          {order.code && order.method === 'qris' ? (
            <>
              <QRCodeSVG
                className="mx-auto max-w-full"
                value={order.code}
                size={248}
                marginSize={4}
                title="Kode QRIS pembayaran"
              />
              <p className="text-sm">
                Pindai QRIS lewat aplikasi bank atau e-wallet. Periksa nama penerima dan nominal sebelum
                konfirmasi.
              </p>
            </>
          ) : order.code ? (
            <div className="rounded-xl bg-ew-bg p-5">
              <p className="select-all break-all text-xl font-bold tabular-nums">{order.code}</p>
              <button
                type="button"
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold"
                onClick={copy}
              >
                <Copy size={15} /> Salin nomor VA
              </button>
              <p className="text-xs" role="status">
                {copied}
              </p>
            </div>
          ) : (
            <>
              <p className="text-left text-xs text-ew-muted">
                Pilih metode di halaman Mayar jika diminta. Selesaikan konfirmasi di aplikasi pembayaranmu.
              </p>
              <iframe
                title="Pembayaran Mayar"
                src={order.link}
                className="h-[48dvh] min-h-[300px] w-full rounded-xl border border-ew-line bg-white"
                referrerPolicy="no-referrer"
                sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation-to-custom-protocols"
              />
            </>
          )}
          <a
            href={order.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-bold text-ew-navy"
          >
            Buka Mayar di tab baru <ArrowUpRight size={15} />
          </a>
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
    let active = true;
    api('/payment-methods')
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
  }, [choose]);
  async function pay(e) {
    e.preventDefault();
    if (busy || !choose || !methods) return;
    setBusy(true);
    setMessage('');
    try {
      const result = await api('/checkout', 'POST', {
        mobile: new FormData(e.currentTarget).get('mobile'),
        productId: product.id,
        paymentMethod: method || undefined,
        embedded: true,
        referral: sessionStorage.getItem('ref'),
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
      className={`m-auto w-[calc(100%-1.25rem)] max-w-[550px] overflow-hidden rounded-[24px] bg-white p-0 text-ew-ink shadow-2xl backdrop:bg-ew-ink/50 backdrop:backdrop-blur-sm ${order ? 'sm:max-w-[620px]' : ''}`}
    >
      <form onSubmit={pay} className="flex max-h-[92dvh] flex-col">
        <header className="flex items-center gap-3 px-5 pb-4 pt-5 sm:px-6">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-ew-navy text-ew-yellow">
            <ShoppingBag size={21} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="billing-title" className="text-xl font-extrabold tracking-tight">
              {paid ? 'Pembayaran berhasil' : order ? 'Selesaikan pembayaran' : 'Pembayaran'}
            </h2>
            <p className="truncate text-xs text-ew-muted">{member.email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pembayaran"
            className="rounded-full border border-ew-line p-2 hover:bg-ew-bg"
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
            <strong className="text-lg tracking-tight">{formatRupiah(order?.amount ?? product.price)}</strong>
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
            <Payment key={order.id} order={order} busy={busy} check={check} />
          ) : choose ? (
            <>
              <label className="block text-sm font-bold">
                Nomor HP
                <input
                  name="mobile"
                  required
                  type="tel"
                  autoComplete="tel"
                  pattern="[+]?[0-9]{9,15}"
                  placeholder="081234567890"
                  className="mt-1.5 w-full rounded-xl border border-ew-line px-3.5 py-3 text-base font-medium focus:border-ew-navy"
                />
              </label>
              <p className="text-xs leading-relaxed text-ew-muted">
                Nama, email, nomor HP, dan rincian pesanan dikirim ke Mayar. Periksa nominal akhir sebelum membayar.
              </p>
              <fieldset disabled={busy}>
                <legend className="mb-2 text-sm font-bold">Metode pembayaran</legend>
                {methods ? (
                  <div className="grid grid-cols-2 gap-2">
                    {[...methods, hosted].map((m) => (
                      <Channel key={m.id} method={m} selected={method === m.id} select={select} />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-ew-muted" role="status">
                    Memuat metode dari Mayar…
                  </p>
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
            {message && <p role="alert" className="mb-2 text-sm text-rose-700">{message}</p>}
            <button
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-ew-yellow p-3.5 font-extrabold hover:bg-ew-yellow-hover disabled:opacity-60"
              disabled={busy || !methods}
            >
              <LockKeyhole size={17} />
              {busy ? 'Menyiapkan tagihan…' : 'Bayar ' + formatRupiah(product.price)}
            </button>
          </footer>
        )}
      </form>
    </dialog>
  );
}
