import { useState } from 'react';
import { api } from '../session';
import { formatRupiah } from '../../data/appData';
import { useMember } from './memberStore';
export function BillingModal({ product, onClose }) {
  const { member, owned, orders, canPay, refresh } = useMember();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = orders.find((o) => o.productId === product.id && o.status === 'pending');
  const paid = owned.includes(product.id);
  async function pay(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const mobile = new FormData(e.currentTarget).get('mobile');
      const { link } = await api('/checkout', 'POST', {
        mobile,
        productId: product.id,
        referral: sessionStorage.getItem('ref'),
      });
      window.location.assign(link);
    } catch (err) {
      setError(err.message);
      setBusy(false);
      await refresh().catch(() => {});
    }
  }
  async function checkPayment() {
    setBusy(true);
    try {
      await api('/orders/' + pending.id + '/check', 'POST');
      await refresh();
      setError('Status pembayaran diperbarui.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/50 p-5">
      <form
        role="dialog"
        aria-label="Checkout"
        onSubmit={pay}
        className="w-full max-w-md space-y-5 rounded-3xl bg-white p-7 text-ew-ink"
      >
        <button type="button" onClick={onClose} className="float-right">
          Tutup
        </button>
        <h2 className="font-bold text-xl">{product.title}</h2>
        <p>{member.email}</p>
        <strong className="block text-2xl">{formatRupiah(product.price)}</strong>
        {paid ? (
          <p>Akses produk sudah aktif.</p>
        ) : (
          <>
            {pending && (
              <button disabled={busy} type="button" className="underline" onClick={checkPayment}>
                Periksa pembayaran terakhir
              </button>
            )}
            {canPay && product.ready ? (
              <>
                <label className="block">
                  Nomor HP untuk tagihan Mayar
                  <input
                    name="mobile"
                    required
                    type="tel"
                    autoComplete="tel"
                    pattern="[+]?[0-9]{9,15}"
                    placeholder="081234567890"
                    className="mt-2 w-full rounded-xl border p-3"
                  />
                </label>
                <p className="text-sm">
                  Nama, email, nomor HP, dan rincian pesanan diteruskan ke Mayar. Periksa total akhir di
                  halaman pembayaran. Setelah membayar, kembali ke Produk & Pembelian untuk melihat status.
                </p>
                <button className="w-full rounded-xl bg-ew-yellow p-3 font-bold" disabled={busy}>
                  {busy ? 'Memeriksa…' : 'Lanjut ke Mayar'}
                </button>
              </>
            ) : (
              <p>{product.ready ? 'Pembayaran sedang tidak tersedia.' : 'Produk belum siap dijual.'}</p>
            )}
          </>
        )}
        {error && <p role="status">{error}</p>}
      </form>
    </div>
  );
}
