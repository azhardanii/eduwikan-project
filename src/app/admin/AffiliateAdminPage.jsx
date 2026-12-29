import { useAdmin } from './adminStore';
import { Title } from './AdminPages';
export function AffiliateAdminPage() {
  const { affiliates, mutate } = useAdmin();
  return (
    <>
      <Title title="Affiliate" subtitle="Kelola pengajuan dan cek pembelian dari kode referral." />
      {!affiliates.length && <p>Belum ada pengajuan.</p>}
      {affiliates.map((a) => (
        <div
          key={a.userId}
          className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white p-5"
        >
          <div>
            <strong>
              {a.user.name} · {a.code}
            </strong>
            <p>
              {a.user.email} · {a.whatsapp}
            </p>
            <p>
              {a.status} · {a._count.orders} pesanan lunas
            </p>
          </div>
          <button
            className="rounded-xl bg-ew-yellow px-4 py-2"
            onClick={() =>
              mutate('affiliates', a.userId, { status: a.status === 'APPROVED' ? 'REJECTED' : 'APPROVED' })
            }
          >
            {a.status === 'APPROVED' ? 'Nonaktifkan' : 'Setujui'}
          </button>
          {a.status === 'PENDING' && (
            <button onClick={() => mutate('affiliates', a.userId, { status: 'REJECTED' })}>Tolak</button>
          )}
        </div>
      ))}
    </>
  );
}
