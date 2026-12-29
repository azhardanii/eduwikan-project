import { useMember } from './memberStore';
import { api } from '../session';
import { Card, PageTitle } from './ui';
export function AffiliatePage() {
  const { affiliate: a, referrals, refresh, showToast } = useMember();
  const link = a && location.origin + '/?ref=' + a.code;
  async function submit(e) {
    e.preventDefault();
    try {
      await api('/affiliate', 'POST', Object.fromEntries(new FormData(e.currentTarget)));
      await refresh();
    } catch (err) {
      showToast(err.message);
    }
  }
  return (
    <>
      <PageTitle title="Affiliate" subtitle="Bagikan tautan Eduwikan dan pantau pembelian dari tautanmu." />
      <Card className="p-6">
        {!a ? (
          <form onSubmit={submit} className="grid max-w-md gap-4">
            <label>
              Nomor WhatsApp
              <input
                required
                className="block rounded border p-3"
                type="tel"
                pattern="[+]?[0-9]{9,15}"
                name="whatsapp"
              />
            </label>
            <label>
              Kode referral (5–24 huruf atau angka)
              <input className="block rounded border p-3" name="code" pattern="[a-zA-Z0-9]{5,24}" required />
            </label>
            <button className="rounded-xl bg-ew-yellow p-3 font-bold">Ajukan affiliate</button>
          </form>
        ) : a.status === 'APPROVED' ? (
          <>
            <p className="break-all">{link}</p>
            <button
              className="my-4 underline"
              onClick={() =>
                navigator.clipboard
                  .writeText(link)
                  .then(() => showToast('Tautan disalin'))
                  .catch(() => showToast('Salin tautan secara manual'))
              }
            >
              Salin tautan
            </button>
            <p>{referrals} pesanan lunas</p>
          </>
        ) : (
          <p>
            {a.status === 'PENDING'
              ? 'Menunggu persetujuan admin.'
              : 'Pengajuan ditolak. Hubungi admin untuk peninjauan.'}
          </p>
        )}
      </Card>
    </>
  );
}
