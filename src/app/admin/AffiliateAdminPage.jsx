import { ask } from '../popup';
import { useState } from 'react';
import { formatRupiah } from '../../data/appData';
import { Tag } from '../shared';
import { useAdmin } from './adminStore';
import { ConfirmModal, Panel, Title, inputCls } from './AdminPages';

const STATUS = {
  PENDING: ['Menunggu persetujuan', 'yellow'],
  APPROVED: ['Aktif', 'green'],
  REJECTED: ['Tidak aktif', 'gray'],
};
const ORDER = ['PENDING', 'APPROVED', 'REJECTED'];

export function AffiliateAdminPage() {
  const { affiliates, products, mutate } = useAdmin();
  const [stopping, setStopping] = useState(null);
  const linked = products.some((p) => p.mayarUrl && p.sellOnline && p.mayarActive);
  const rows = [...affiliates].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));
  const waiting = rows.filter((a) => a.status === 'PENDING').length;
  return (
    <>
      <Title
        title="Affiliate"
        subtitle={
          waiting
            ? waiting + ' pengajuan menunggu. Pastikan akunnya sudah diterima di Mayar sebelum menyetujui.'
            : 'Tidak ada pengajuan yang menunggu.'
        }
      />
      <Panel className="px-5 sm:px-6">
        {!rows.length && (
          <p className="py-10 text-center text-ew-muted">
            Belum ada pengajuan. Member mengajukan lewat menu Affiliate di dashboard mereka.
          </p>
        )}
        <ul className="divide-y divide-ew-line">
          {rows.map((a) => {
            const [label, tone] = STATUS[a.status];
            return (
              <li
                key={a.userId}
                className="flex flex-col gap-4 py-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="break-words text-ew-ink">{a.name || a.user.name}</strong>
                    <Tag tone={tone}>{label}</Tag>
                  </div>
                  <p className="mt-1 break-words text-sm text-ew-muted">
                    Mayar: {a.email || 'belum diisi'} · Akun: {a.user.email} · WhatsApp: {a.whatsapp}
                  </p>
                  <p className="mt-1 text-sm text-ew-ink">
                    Kode <strong>{a.code}</strong> · {a._count.orders} pembelian lunas
                  </p>
                  {a.mayarCode ? (
                    <p className="mt-1 break-all text-sm text-ew-ink">
                      Kode Mayar <strong>{a.mayarCode}</strong>
                    </p>
                  ) : (
                    <p className="mt-1 text-sm font-semibold text-rose-700">
                      Menunggu link Mayar dari affiliate
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  {a.status !== 'REJECTED' && (
                    <button
                      type="button"
                      onClick={() => setStopping(a)}
                      className="min-h-11 rounded-xl border border-ew-line px-4 py-2 font-semibold hover:bg-ew-bg"
                    >
                      {a.status === 'PENDING' ? 'Tolak' : 'Nonaktifkan'}
                    </button>
                  )}
                  {a.status !== 'APPROVED' && (
                    <button
                      type="button"
                      disabled={!a.mayarCode || !linked}
                      onClick={() => mutate('affiliates', a.userId, { status: 'APPROVED' })}
                      className="min-h-11 rounded-xl bg-ew-yellow px-4 py-2 font-bold hover:bg-ew-yellow-hover disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {a.status === 'PENDING' ? 'Setujui' : 'Aktifkan lagi'}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </Panel>
      {stopping && (
        <ConfirmModal
          label={stopping.status === 'PENDING' ? 'Tolak' : 'Nonaktifkan'}
          text={
            'Kode ' +
            stopping.code +
            ' berhenti mencatat rujukan baru di Eduwikan. Cabut juga aksesnya di Mayar supaya link Mayar miliknya tidak menghasilkan komisi.'
          }
          onCancel={() => setStopping(null)}
          onConfirm={async () => {
            if (await mutate('affiliates', stopping.userId, { status: 'REJECTED' })) setStopping(null);
          }}
        />
      )}
    </>
  );
}

function ClaimRow({ purchase, product, users }) {
  const { mutate } = useAdmin();
  const [userId, setUserId] = useState('');
  const buyer = users.find((u) => u.id === userId);
  async function submit(e) {
    e.preventDefault();
    const sure = await ask({
      title: 'Buka akses produk ini?',
      text: product?.title + ' akan terbuka untuk ' + buyer.name + ' (' + buyer.email + ').',
      confirm: 'Ya, buka akses',
    });
    if (sure) mutate('purchases', purchase.id, { userId });
  }
  return (
    <li className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0 text-sm">
        <p className="break-words font-semibold text-ew-ink">
          {purchase.name} · {purchase.email}
        </p>
        <p className="mt-1 text-ew-muted">
          {product?.title} · {formatRupiah(purchase.amount)} ·{' '}
          {new Date(purchase.createdAt).toLocaleDateString('id-ID', { dateStyle: 'medium' })}
        </p>
      </div>
      <form onSubmit={submit} className="flex min-w-0 flex-col gap-2 sm:flex-row">
        <select
          required
          aria-label={'Akun untuk pembelian ' + purchase.email}
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          className={`${inputCls} min-w-0 sm:w-72`}
        >
          <option value="">Pilih akun pembeli</option>
          {users
            .filter((u) => u.active)
            .map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.email})
              </option>
            ))}
        </select>
        <button className="min-h-11 shrink-0 rounded-xl bg-ew-navy px-4 py-2 font-semibold text-white">
          Buka akses
        </button>
      </form>
    </li>
  );
}

/** Paid on Mayar with an email that has no Eduwikan account yet. */
export function UnclaimedPurchases() {
  const { purchases, products, users } = useAdmin();
  if (!purchases.length) return null;
  return (
    <Panel className="mb-5 px-5 pt-5 sm:px-6">
      <h2 className="text-lg font-bold text-ew-ink">Pembelian belum diklaim</h2>
      <p className="mt-1 text-sm text-ew-muted">
        Email pembayarannya belum cocok dengan akun Eduwikan. Akses terbuka sendiri jika pembeli masuk dengan
        email itu. Jika pembeli memakai email lain, pilih akunnya di sini.
      </p>
      <ul className="mt-2 divide-y divide-ew-line">
        {purchases.map((p) => (
          <ClaimRow
            key={p.id}
            purchase={p}
            product={products.find((x) => x.id === p.productId)}
            users={users}
          />
        ))}
      </ul>
    </Panel>
  );
}
