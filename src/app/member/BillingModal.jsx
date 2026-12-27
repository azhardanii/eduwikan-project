import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Copy, FlaskConical, Lock, Smartphone, X } from 'lucide-react';
import { formatRupiah } from '../../data/appData';
import { GoogleIcon } from '../shared';
import { useMember } from './memberStore';

// MOCKUP. When the Mayar API key is active, the "pay" step is replaced by the
// Mayar payment page (data.link from POST /hl/v2/payments/create) in an iframe,
// created server-side by a Cloud Function with the member's Google name/email.
// Access is then opened by the payment.received webhook, not by this modal.

const METHODS = [
  { group: 'QRIS', items: [{ id: 'qris', label: 'QRIS', hint: 'Semua e-wallet & m-banking' }] },
  { group: 'Virtual Account', items: ['BCA', 'BNI', 'BRI', 'Mandiri'].map((b) => ({ id: `va-${b.toLowerCase()}`, label: `${b} Virtual Account`, bank: b })) },
  { group: 'E-Wallet', items: ['DANA', 'GoPay', 'ShopeePay'].map((w) => ({ id: `ew-${w.toLowerCase()}`, label: w, wallet: w })) },
];
const ALL_METHODS = METHODS.flatMap((g) => g.items);
const EXPIRY_SECONDS = 30 * 60;

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Decorative QR-looking pattern (not a real QR code). */
function FakeQr({ seed }) {
  const n = 25;
  let h = hash(seed);
  const cells = [];
  const finder = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
  for (let y = 0; y < n; y += 1) {
    for (let x = 0; x < n; x += 1) {
      if (finder(x, y)) continue;
      h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
      if (h % 2) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
    }
  }
  const Finder = ({ x, y }) => (
    <g>
      <rect x={x} y={y} width="7" height="7" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" />
    </g>
  );
  return (
    <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} className="h-48 w-48 rounded-lg bg-white" fill="#091F42" role="img" aria-label="Kode QRIS (simulasi)">
      {cells}
      <Finder x={0} y={0} /><Finder x={n - 7} y={0} /><Finder x={0} y={n - 7} />
    </svg>
  );
}

function useCountdown(active) {
  const [left, setLeft] = useState(EXPIRY_SECONDS);
  useEffect(() => {
    if (!active) return undefined;
    setLeft(EXPIRY_SECONDS);
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [active]);
  return `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
}

export function BillingModal({ product, onClose }) {
  const { member, orders, setOrders, grantProduct, navigate, showToast } = useMember();
  const [step, setStep] = useState('summary');
  const [methodId, setMethodId] = useState('qris');
  const [orderId, setOrderId] = useState(null);
  const [checking, setChecking] = useState(false);
  const countdown = useCountdown(step === 'pay');
  const method = ALL_METHODS.find((m) => m.id === methodId);
  const order = orders.find((o) => o.id === orderId);
  const vaNumber = useMemo(() => `8808${String(hash(`${orderId}`)).padStart(10, '0').slice(0, 10)}`, [orderId]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const startPayment = () => {
    // Reuse an unpaid order for the same product instead of piling up duplicates.
    const existing = orders.find((o) => o.status === 'pending' && o.productId === product.id && o.buyerEmail === member.email);
    const now = new Date();
    const date = `${now.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][now.getMonth()]} ${now.getFullYear()}, ${String(now.getHours()).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')}`;
    if (existing) {
      setOrders((list) => list.map((o) => (o.id === existing.id ? { ...o, method: method.bank || method.wallet || 'QRIS', amount: product.price } : o)));
      setOrderId(existing.id);
    } else {
      const id = `ord-${Date.now()}`;
      setOrders((list) => [{
        id, date, buyer: member.name, buyerEmail: member.email, ref: Math.random().toString(16).slice(2, 10),
        productId: product.id, amount: product.price, method: method.bank || method.wallet || 'QRIS', status: 'pending',
      }, ...list]);
      setOrderId(id);
    }
    setStep('pay');
  };

  const simulatePaid = () => {
    setOrders((list) => list.map((o) => (o.id === orderId ? { ...o, status: 'paid' } : o)));
    grantProduct(product.id);
    setStep('success');
  };

  const checkStatus = () => {
    setChecking(true);
    setTimeout(() => {
      setChecking(false);
      showToast('Pembayaran belum masuk. Selesaikan dulu pembayarannya ya.');
    }, 900);
  };

  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); } catch { /* clipboard blocked */ }
    showToast('Disalin');
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={`Pembayaran ${product.title}`} className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-ew-ink/60 backdrop-blur-sm" onClick={onClose} />
      <div className="animate-fade-slide relative flex max-h-[94vh] w-full max-w-[460px] flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between gap-3 border-b border-ew-line px-5 py-4">
          <div className="flex items-center gap-2">
            {step === 'pay' && (
              <button type="button" onClick={() => setStep('summary')} aria-label="Ganti metode" className="rounded-lg p-1 hover:bg-ew-bg"><ArrowLeft className="h-5 w-5" /></button>
            )}
            <p className="font-bold text-ew-ink">{step === 'success' ? 'Pembayaran berhasil' : 'Checkout'}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup" className="rounded-lg p-1.5 hover:bg-ew-bg"><X className="h-5 w-5" /></button>
        </div>

        <div className="overflow-y-auto px-5 py-5">
          {step !== 'success' && (
            <div className="flex items-center justify-between gap-4 rounded-2xl bg-ew-bg p-4">
              <div className="min-w-0">
                <p className="truncate font-semibold text-ew-ink">{product.emoji} {product.title}</p>
                <p className="text-sm text-ew-muted">Sekali bayar, akses selamanya</p>
              </div>
              <p className="shrink-0 text-lg font-extrabold text-ew-ink">{formatRupiah(product.price)}</p>
            </div>
          )}

          {step === 'summary' && (
            <>
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-ew-line p-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ew-bg"><GoogleIcon className="h-5 w-5" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-semibold text-ew-ink">{member.name}</p>
                  <p className="truncate text-sm text-ew-muted">{member.email}</p>
                </div>
                <Lock className="h-4 w-4 shrink-0 text-ew-muted" aria-label="Diambil dari akun Google" />
              </div>
              <p className="mt-1.5 text-xs text-ew-muted">Data pembeli diambil dari akun Google kamu, nggak perlu isi lagi.</p>

              <p className="mt-5 text-sm font-semibold text-ew-ink">Pilih metode pembayaran</p>
              <div className="mt-2 space-y-4">
                {METHODS.map((g) => (
                  <fieldset key={g.group}>
                    <legend className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ew-muted">{g.group}</legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {g.items.map((m) => (
                        <label key={m.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-[15px] ${methodId === m.id ? 'border-ew-navy bg-ew-navy-soft font-semibold' : 'border-ew-line hover:bg-ew-bg'}`}>
                          <input type="radio" name="method" value={m.id} checked={methodId === m.id} onChange={() => setMethodId(m.id)} className="accent-ew-navy" />
                          <span className="min-w-0">
                            <span className="block text-ew-ink">{m.label}</span>
                            {m.hint && <span className="block text-xs font-normal text-ew-muted">{m.hint}</span>}
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}
              </div>
            </>
          )}

          {step === 'pay' && order && (
            <div className="mt-5 text-center">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
                <Clock className="h-4 w-4" /> Bayar dalam {countdown}
              </p>
              {method.id === 'qris' && (
                <div className="mt-4 flex flex-col items-center">
                  <div className="rounded-2xl border border-ew-line p-3"><FakeQr seed={order.ref} /></div>
                  <p className="mt-3 text-[15px] text-ew-muted">Scan pakai aplikasi m-banking atau e-wallet apa pun.</p>
                </div>
              )}
              {method.bank && (
                <div className="mt-4 rounded-2xl border border-ew-line p-5">
                  <p className="text-sm text-ew-muted">Nomor {method.label}</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold tracking-wider text-ew-ink">{vaNumber}</p>
                  <button type="button" onClick={() => copy(vaNumber)} className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-ew-line px-3 py-1.5 text-sm font-semibold hover:bg-ew-bg"><Copy className="h-4 w-4" /> Salin nomor</button>
                  <p className="mt-3 text-sm text-ew-muted">Transfer tepat {formatRupiah(product.price)} lewat m-banking, ATM, atau internet banking {method.bank}.</p>
                </div>
              )}
              {method.wallet && (
                <div className="mt-4 rounded-2xl border border-ew-line p-5">
                  <Smartphone className="mx-auto h-10 w-10 text-ew-navy" />
                  <p className="mt-3 text-[15px] text-ew-ink">Lanjutkan pembayaran di aplikasi {method.wallet}.</p>
                  <button type="button" onClick={() => showToast(`Simulasi: membuka aplikasi ${method.wallet}`)} className="mt-4 w-full rounded-xl bg-ew-navy py-3 font-semibold text-white hover:bg-ew-navy-deep">Buka {method.wallet}</button>
                </div>
              )}
              <p className="mt-4 text-sm text-ew-muted">Begitu pembayaran masuk, produknya otomatis kebuka di akun ini.</p>
              <div className="mt-5 rounded-2xl border border-dashed border-violet-300 bg-violet-50/60 p-4 text-left">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-violet-800"><FlaskConical className="h-4 w-4" /> Mode simulasi</p>
                <p className="mt-1 text-sm text-violet-900/80">Belum terhubung ke Mayar. Setelah API Mayar aktif, langkah ini diganti halaman pembayaran Mayar.</p>
                <button type="button" onClick={simulatePaid} className="mt-3 w-full rounded-xl bg-violet-700 py-2.5 text-sm font-semibold text-white hover:bg-violet-800">Simulasikan pembayaran berhasil</button>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="py-6 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 className="h-9 w-9" /></span>
              <p className="mt-4 text-xl font-extrabold text-ew-ink">{product.title} udah kebuka!</p>
              <p className="mt-2 text-ew-muted">Bukti pembayaran dikirim ke {member.email}. Semua isinya bisa kamu buka sekarang.</p>
            </div>
          )}
        </div>

        <div className="border-t border-ew-line px-5 py-4">
          {step === 'summary' && (
            <button type="button" onClick={startPayment} className="w-full rounded-xl bg-ew-yellow py-3.5 text-base font-bold text-ew-ink hover:bg-ew-yellow-hover">
              Bayar {formatRupiah(product.price)}
            </button>
          )}
          {step === 'pay' && (
            <button type="button" onClick={checkStatus} disabled={checking} className="w-full rounded-xl border border-ew-line py-3 font-semibold text-ew-ink hover:bg-ew-bg disabled:opacity-60">
              {checking ? 'Ngecek pembayaran...' : 'Saya sudah bayar'}
            </button>
          )}
          {step === 'success' && (
            <button
              type="button"
              onClick={() => { onClose(); navigate(`/dashboard/p/${product.id}`); }}
              className="w-full rounded-xl bg-ew-navy py-3.5 font-semibold text-white hover:bg-ew-navy-deep"
            >
              Buka {product.short}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
