import { useState } from 'react';
import { CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import { DUMMY_TRANSACTIONS, formatIDR } from '../../data/memberDummyData';

export function DashboardTransactionsTab() {
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  const handleSync = () => {
    setSyncing(true);
    setSyncMessage('');
    setTimeout(() => {
      setSyncing(false);
      setSyncMessage('Data riwayat transaksi sudah diperbarui.');
    }, 550);
  };

  return (
    <div className="space-y-6 animate-fade-slide">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-edu-ink">
            Riwayat Transaksi
          </h1>
          <p className="mt-1 text-xs text-edu-slate sm:text-sm">
            Daftar seluruh pembelian produkmu di Eduwikan.id beserta status pembayarannya.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSync}
          disabled={syncing}
          className="inline-flex items-center justify-center gap-2 self-start rounded-full border border-edu-ocean/20 bg-white px-4 py-2 text-xs font-bold text-edu-ocean shadow-sm transition-all hover:bg-edu-ocean-soft disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
          <span>{syncing ? 'Memperbarui...' : 'Perbarui Data'}</span>
        </button>
      </div>

      {syncMessage && (
        <div className="animate-fade-slide rounded-2xl border border-edu-ocean/15 bg-edu-ocean-soft/70 px-4 py-3 text-xs font-medium text-edu-ink">
          {syncMessage}
        </div>
      )}

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-3xl border border-edu-ocean/10 bg-white shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-edu-ocean/10 bg-edu-ivory text-[11px] font-bold uppercase tracking-wider text-edu-slate">
                <th className="px-6 py-4">ID Transaksi</th>
                <th className="px-6 py-4">Produk</th>
                <th className="px-6 py-4">Tanggal Pembelian</th>
                <th className="px-6 py-4">Metode</th>
                <th className="px-6 py-4">Nominal</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-edu-ocean/10 text-sm">
              {DUMMY_TRANSACTIONS.map((trx) => {
                const isPaid = trx.status === 'LUNAS';
                return (
                  <tr key={trx.id} className="transition-colors hover:bg-edu-ocean-soft/25">
                    <td className="px-6 py-4 font-mono text-xs font-semibold text-edu-ink">
                      {trx.id}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-edu-ink">{trx.productTitle}</p>
                      <p className="text-[11px] text-edu-slate">{trx.email}</p>
                    </td>
                    <td className="px-6 py-4 text-xs text-edu-slate">{trx.date}</td>
                    <td className="px-6 py-4 text-xs font-medium text-edu-ink">
                      {trx.method}
                    </td>
                    <td className="px-6 py-4 font-bold text-edu-ink">
                      {formatIDR(trx.amount)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold ${
                          isPaid
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {isPaid ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <Clock className="h-3.5 w-3.5" />
                        )}
                        <span>{trx.status}</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {DUMMY_TRANSACTIONS.map((trx) => {
          const isPaid = trx.status === 'LUNAS';
          return (
            <div
              key={trx.id}
              className="rounded-2xl border border-edu-ocean/10 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-edu-ink">{trx.productTitle}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-edu-slate">{trx.id}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                    isPaid
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {trx.status}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-edu-ocean/10 pt-3 text-xs">
                <span className="text-edu-slate">
                  {trx.date} &bull; {trx.method}
                </span>
                <span className="font-extrabold text-edu-ink">
                  {formatIDR(trx.amount)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
