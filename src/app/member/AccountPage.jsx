import { useRef, useState } from 'react';
import { Camera, CheckCircle2, Lock, ShieldCheck, UserCircle2 } from 'lucide-react';
import { linkProps } from '../../router';
import { GoogleIcon, Tag } from '../shared';
import { useMember } from './memberStore';
import { Card, PageTitle } from './ui';

export function Avatar({ member, className = 'h-10 w-10 text-sm' }) {
  return member.photo ? (
    <img src={member.photo} alt="" className={`${className} rounded-full object-cover`} />
  ) : (
    <span className={`${className} flex items-center justify-center rounded-full bg-ew-navy font-bold text-ew-yellow`}>
      {member.initials}
    </span>
  );
}

export function AccountPage() {
  const { member, owned, products, updateMember, showToast } = useMember();
  const [name, setName] = useState(member.name);
  const fileRef = useRef(null);

  const onPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran foto maksimal 2 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      updateMember({ photo: reader.result });

    };
    reader.readAsDataURL(file);
  };

  return (
    <>
      <PageTitle title="My Account" subtitle="Atur profil, keamanan akun, dan cek status aksesmu di sini." />
      <div className="grid gap-5 max-lg:grid-cols-[minmax(0,1fr)] lg:grid-cols-[1fr_2fr]">
        <Card className="p-6 text-center">
          <div className="relative mx-auto h-24 w-24">
            <Avatar member={member} className="h-24 w-24 text-3xl" />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label="Ganti foto profil"
              className="absolute -bottom-1 -right-1 flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-ew-yellow text-ew-ink"
            >
              <Camera className="h-4 w-4" />
            </button>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={onPhoto} className="hidden" />
          </div>
          <p className="mt-4 text-lg font-bold text-ew-ink">{member.name}</p>
          <p className="break-words text-ew-muted">{member.email}</p>
          <div className="mt-3 flex justify-center gap-2">
            <Tag>Member</Tag>
            <Tag tone="green">{owned.length} produk</Tag>
          </div>
          <p className="mt-5 text-sm text-ew-muted">Bergabung {member.joinedAt}</p>
        </Card>

        <div className="space-y-5">
          <Card className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <h2 className="text-lg font-bold text-ew-ink">Produk Kamu</h2>
              <a {...linkProps('/dashboard/produk')} className="inline-flex items-center text-[15px] font-semibold text-ew-ink hover:underline">Riwayat pembayaran</a>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {products.map((p) => {
                const has = owned.includes(p.id);
                return (
                  <div key={p.id} className={`rounded-xl p-4 ${has ? 'bg-emerald-50/70' : 'bg-ew-bg'}`}>
                    <p className="flex items-center gap-1.5 text-sm text-ew-muted">
                      {has ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Lock className="h-4 w-4" />}
                      {p.emoji} {p.short}
                    </p>
                    <p className="mt-1 font-bold leading-snug text-ew-ink">{p.title}</p>
                    <p className="mt-1 text-sm text-ew-muted">{has ? 'Aktif selamanya' : 'Belum dibeli'}</p>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="flex items-center gap-2.5 text-lg font-bold text-ew-ink"><UserCircle2 className="h-5 w-5" /> Profil</h2>
            <form
              className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
              onSubmit={(e) => {
                e.preventDefault();
                const clean = name.trim();
                if (!clean) return;
                updateMember({ name: clean });

              }}
            >
              <label className="flex-1 text-[15px] font-semibold text-ew-ink">
                Nama Lengkap
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-ew-line px-4 py-3 font-normal outline-none focus:border-ew-navy"
                />
              </label>
              <button type="submit" className="rounded-xl bg-ew-navy px-5 py-3 font-semibold text-white hover:bg-ew-navy-deep">
                Simpan Nama
              </button>
            </form>
            <form
              className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end"
              onSubmit={(e) => {
                e.preventDefault();
                const value = new FormData(e.currentTarget).get('mobile').trim();
                updateMember({ mobile: value || null });
              }}
            >
              <label className="flex-1 text-[15px] font-semibold text-ew-ink">
                Nomor HP pembayaran
                <input
                  name="mobile"
                  type="tel"
                  autoComplete="tel"
                  pattern="[+]?[0-9]{9,15}"
                  key={member.mobile || 'empty'}
                  defaultValue={member.mobile || ''}
                  placeholder="081234567890"
                  className="mt-2 w-full rounded-xl border border-ew-line px-4 py-3 font-normal outline-none focus:border-ew-navy"
                />
              </label>
              <button className="rounded-xl bg-ew-navy px-5 py-3 font-semibold text-white hover:bg-ew-navy-deep">
                Simpan nomor
              </button>
            </form>
            <p className="mt-2 text-xs text-ew-muted">
              Nomor ini terisi otomatis saat checkout. Kosongkan lalu simpan untuk menghapusnya.
            </p>
          </Card>

          <Card className="p-6">
            <h2 className="flex items-center gap-2.5 text-lg font-bold text-ew-ink"><ShieldCheck className="h-5 w-5" /> Keamanan Akun</h2>
            <div className="mt-4 flex items-center gap-4 rounded-xl bg-ew-bg p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
                <GoogleIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="break-words font-semibold text-ew-ink">Login pakai Google · {member.email}</p>
                <p className="text-sm text-ew-muted">
                  Akunmu nggak pakai password. Keamanannya (password, verifikasi 2 langkah) diatur langsung dari akun Google kamu.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
