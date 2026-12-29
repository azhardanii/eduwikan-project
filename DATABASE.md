# Eduwikan di Coolify

Jalankan aplikasi dari Dockerfile pada root repository dengan port internal 3000, health check GET /api/health dan waktu tunggu awal 60 detik. Arahkan eduwikan.id ke aplikasi dan studio.eduwikan.id ke Envoy menggunakan HTTPS. Gunakan satu replika. Database tetap pada jaringan privat Docker. Aplikasi memerlukan Express dan tidak dapat berfungsi penuh di GitHub Pages.

## Sebelum deployment

1. Backup PostgreSQL dan objek Storage. Periksa role dan schema dari terminal VPS.

```sh
docker exec -it supabase-db-xhz2zuthcvtrippzmuzq4rbo psql -U postgres -d postgres
```

```sql
SELECT nspname, pg_get_userbyid(nspowner) FROM pg_namespace WHERE nspname='eduwikan';
```

Jika keduanya belum dibuat, buat dengan administrator PostgreSQL yang berwenang. Abaikan baris yang sudah selesai. Jangan mengganti password tanpa memperbarui secret aplikasi.

```sql
CREATE ROLE eduwikan_app LOGIN;
\password eduwikan_app
GRANT eduwikan_app TO postgres WITH SET TRUE;
CREATE SCHEMA eduwikan AUTHORIZATION eduwikan_app;
GRANT eduwikan_app TO postgres WITH SET FALSE;
```

2. Pastikan pemilik schema adalah eduwikan_app. Jangan masukkan eduwikan dalam exposed schemas PostgREST. Tes dengan koneksi dari network aplikasi dan password role tersebut.

```sh
docker run --rm -it --network coolify postgres:17-alpine psql -h supabase-db-xhz2zuthcvtrippzmuzq4rbo -U eduwikan_app -d postgres -W -c "SELECT current_user,has_schema_privilege('eduwikan','CREATE');"
```

3. Di Environment Variables aplikasi, isi variabel runtime sesuai .env.example. Gunakan alamat internal supabase-db-xhz2zuthcvtrippzmuzq4rbo untuk DB_HOST dan eduwikan_app untuk USER. Encode password sebagai komponen URL. Pastikan kedua koneksi memakai schema eduwikan. Dockerfile menjalankan db:setup otomatis sebelum server menerima trafik. Seed hanya mengisi katalog kosong. Jangan menjalankan reset atau migrate dev pada production.
4. VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY dibaca server saat runtime melalui /api/config. Gunakan anon atau publishable key saja. ADMIN_EMAILS harus berisi email pemilik Google terverifikasi sesuai .env lokal. Saat login Google terverifikasi, akun ini otomatis menjadi ADMIN dan dapat mengubah peran. Menghapus alamat dari daftar pemilik tidak mencabut role ADMIN yang sudah tersimpan. Turunkan role melalui pemilik lain juga. Gunakan verifikasi dua langkah di akun Google.
5. Jika kunci server tersedia, container membuat bucket privat eduwikan-private jika belum ada. Pastikan tidak ada policy baca/tulis publik. Batas PDF 25 MiB. Isi SUPABASE_SERVICE_ROLE_KEY dari service role Supabase di runtime server saja. Jangan gunakan awalan VITE_ untuk secret. PDF diganti dengan objek baru. Bersihkan objek lama hanya setelah memeriksa referensi dan backup. Tautan YouTube unlisted dan Google Sheets tetap bisa dibagikan penerima.
6. Biarkan PAYMENTS_ENABLED=false. Setelah deploy periksa /api/health, /api/products, /privacy-policy, /terms-of-service dan /login. Setiap halaman legal harus terbuka tanpa login. Periksa kontak halo@eduwikan.id, ketentuan pengembalian dana, penggunaan data dan retensi sebelum pengajuan Google. Verifikasi kepemilikan eduwikan.id di Search Console. Daftarkan halaman utama dan kedua halaman legal di Google Auth Platform.
7. OAuth Google memakai https://studio.eduwikan.id/auth/v1/callback sebagai redirect URI. Supabase memakai GOTRUE_SITE_URL=https://eduwikan.id dan ADDITIONAL_REDIRECT_URLS=https://eduwikan.id/auth/callback. Izinkan localhost hanya di lingkungan pengembangan. Simpan secret Google hanya pada Supabase Auth. Tes login admin dan member terpisah, reload, logout dan akun nonaktif. Pastikan member tidak dapat membuka API admin. Pengguna dibuat saat login pertama. Penonaktifan menutup akses API, tanpa menghapus riwayat transaksi atau akun Auth.
8. Di admin, lengkapi semua file, video, tutorial, dan template. Seed awal tidak memuat isi materi berbayar. Periksa setiap tautan, PDF, harga, nama, urutan dan akses dengan akun uji. Status lengkap memeriksa metadata dan tidak menjamin tautan eksternal masih aktif.

## Mayar

Gunakan akun, database dan kunci sandbox terpisah. Untuk uji lokal jalankan server dengan NODE_ENV=development, MAYAR_SANDBOX=true dan PAYMENTS_ENABLED=true. Gunakan URL HTTPS staging untuk webhook dan atur APP_ORIGIN sesuai origin staging. Jangan gunakan kredensial production di sandbox. Container production memblokir checkout sandbox.

- Isi MAYAR_API_KEY dan MAYAR_USER_ID (merchant userId pada detail payment request). Buat MAYAR_WEBHOOK_TOKEN acak minimal 32 karakter. Jangan menampilkan URL dengan token di log proxy atau tiket dukungan.
- Daftarkan https://eduwikan.id/api/mayar/webhook?token=TOKEN_TERENKODE di Mayar, gunakan token yang sama setelah URL encoding. Event payment.received memicu pengecekan status server. Checkout memakai Single Payment Request v1 berdasarkan harga database. Link Mayar lama hanya referensi. Pembayaran di luar checkout ini tidak membuka akses otomatis.
- Uji jumlah, userId, id, type payment_request, status paid, dan URL checkout sesuai hasil API aktual. Pastikan transaksi gagal tidak membuka materi dan transaksi sukses membuat satu enrollment walau webhook dikirim ulang. Server memeriksa antrean pending tiap dua menit. Bila request gagal atau status terlambat, cocokkan nomor pesanan di Mayar sebelum menagih ulang. Refund dan sengketa memerlukan pemeriksaan manual serta pencabutan hak akses. Affiliate mencatat rujukan melalui /?ref=KODE selama tab aktif. Komisi dan pencairan perlu keputusan bisnis tersendiri.
- Setelah uji berhasil, gunakan kredensial production, MAYAR_SANDBOX=false dan PAYMENTS_ENABLED=true. Uji pembayaran bernilai kecil dengan persetujuan pemilik sebelum mempromosikan produk. Matikan PAYMENTS_ENABLED jika ada selisih. Pertahankan kunci yang sama untuk rekonsiliasi pesanan sebelumnya.

## Backup dan pemulihan

Di host VPS, pasang Restic dan siapkan repository terenkripsi di luar VPS. Simpan konfigurasi di /etc/eduwikan-backup.env dengan izin 0600. Isikan DB_CONTAINER, RESTIC_REPOSITORY, RESTIC_PASSWORD_FILE dan kredensial tujuan. Simpan kunci pemulihan terpisah. Salin ops/backup.sh ke /opt/eduwikan/ dan salin kedua berkas unit ops/eduwikan-backup.* ke /etc/systemd/system/. Jalankan pada VPS. Aktifkan timer hanya setelah uji backup dan pemulihan berhasil.

```sh
systemctl daemon-reload
systemctl start eduwikan-backup.service
journalctl -u eduwikan-backup.service
systemctl enable --now eduwikan-backup.timer
```

Skrip mencadangkan database postgres, termasuk metadata Storage. Jadwalkan salinan objek bucket secara terpisah dengan fitur backup penyedia storage. Cadangkan juga konfigurasi Coolify, role database dan secret secara terenkripsi. Periksa restic snapshots dan restic check, aktifkan notifikasi kegagalan, serta uji pg_restore pada instance Supabase terisolasi sebelum rilis. Jangan menimpa database aktif.

## Pengujian lokal

Gunakan Node 22.22, npm ci, npm run db:generate dan npm run build:vps. Jalankan npm test dengan TEST_DATABASE_URL untuk database kosong khusus tes di 127.0.0.1 bernama eduwikan_test dan parameter schema=eduwikan. Tes memasang migrasi dua kali dan mengganti layanan eksternal dengan respons terkontrol. Untuk aplikasi lokal, gunakan DATABASE_URL dan DIRECT_URL terpisah dari VPS, npm run db:setup lalu npm start. npm run dev meneruskan /api dan halaman legal ke port 3000.

Untuk uji browser lokal, pasang Chrome dan jalankan BROWSER_TEST=1 npm test dengan TEST_DATABASE_URL database baru yang kosong. Uji browser menggunakan callback dan identitas khusus tes tanpa koneksi ke akun eksternal. Gunakan database uji baru untuk setiap putaran.
