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
5. Jika kunci server tersedia, container membuat bucket privat eduwikan-private jika belum ada. Pastikan tidak ada policy baca/tulis publik. Batas unggahan PDF dan materi interaktif 25 MiB. Isi SUPABASE_SERVICE_ROLE_KEY dari service role Supabase di runtime server saja. Jangan gunakan awalan VITE_ untuk secret. PDF diganti dengan objek baru. Bersihkan objek lama hanya setelah memeriksa referensi dan backup. Tautan YouTube unlisted dan Google Sheets tetap bisa dibagikan penerima.
6. Biarkan PAYMENTS_ENABLED=false. Setelah deploy periksa /api/health, /api/products, /privacy-policy, /terms-of-service dan /login. Setiap halaman legal harus terbuka tanpa login. Periksa kontak halo@eduwikan.id, ketentuan pengembalian dana, penggunaan data dan retensi sebelum pengajuan Google. Verifikasi kepemilikan eduwikan.id di Search Console. Daftarkan halaman utama dan kedua halaman legal di Google Auth Platform.
7. OAuth Google memakai https://studio.eduwikan.id/auth/v1/callback sebagai redirect URI. Supabase memakai GOTRUE_SITE_URL=https://eduwikan.id dan ADDITIONAL_REDIRECT_URLS=https://eduwikan.id/auth/callback. Izinkan localhost hanya di lingkungan pengembangan. Simpan secret Google hanya pada Supabase Auth. Tes login admin dan member terpisah, reload, logout dan akun nonaktif. Pastikan member tidak dapat membuka API admin. Pengguna dibuat saat login pertama. Penonaktifan menutup akses API, tanpa menghapus riwayat transaksi atau akun Auth.
8. Di admin, lengkapi semua file, video, tutorial, dan template. Seed awal tidak memuat isi materi berbayar. Periksa setiap tautan, PDF, harga, nama, urutan dan akses dengan akun uji. Status lengkap memeriksa metadata dan tidak menjamin tautan eksternal masih aktif.

## Mayar v2 production

Checkout membuat tagihan sungguhan lewat [Single Payment Request v2](https://docs.mayar.id/api-reference-v2/reqpayment/create). Harga berasal dari database. Tautan Mayar lama di katalog hanya referensi. Pembelian di luar checkout Eduwikan tidak membuka materi otomatis.

1. Pastikan domain aplikasi melayani `/api/products` dan callback Google. Saat aplikasi berjalan di subdomain, gunakan `APP_ORIGIN=https://app.eduwikan.id` dan izinkan `https://app.eduwikan.id/auth/callback` di Supabase. Ganti origin dan URL webhook bersama-sama saat pindah ke domain utama.
2. Di Coolify, atur variabel Runtime aplikasi. Isi `MAYAR_API_KEY` dengan kunci production Read & Write, `MAYAR_USER_ID` dengan UUID pemilik payment request dan `MAYAR_WEBHOOK_TOKEN` dengan token acak minimal 32 karakter. Gunakan `MAYAR_SANDBOX=false`. Jangan gunakan awalan VITE_ untuk rahasia.
3. Di Mayar, arahkan event `payment.received` ke `https://app.eduwikan.id/api/mayar/webhook?token=TOKEN_TERENKODE`. Ganti placeholder dengan nilai token yang di-URL-encode. Jaga kerahasiaan query string di log proxy. Jika sudah ada webhook untuk aplikasi lain, periksa dampaknya sebelum mengganti tujuan.
4. Setelah materi dan harga siap dijual, set `PAYMENTS_ENABLED=true` dan deploy versi v2. Periksa **Panel Admin → Produk & Harga**. Label **Checkout aktif** menandakan konfigurasi lokal dan kelengkapan produk lolos pemeriksaan. Pastikan API Mayar menerima kuncinya saat checkout.
5. Buka **Produk & Pembelian** dari akun yang belum punya produk. Periksa nominal akhir sebelum membayar. Server [memverifikasi detail pembayaran](https://docs.mayar.id/api-reference-v2/reqpayment/detail) berdasarkan ID, pemilik, jenis, nominal dan status. Hanya pembayaran lunas yang membuat akses. Periksa **Panel Admin → Pembayaran** dan buka materi dari akun pembeli.

Server memeriksa antrean tiap dua menit. Jika status terlambat, periksa riwayat dan cocokkan tagihan di Mayar sebelum membayar ulang. Untuk menghentikan penjualan baru, set `PAYMENTS_ENABLED=false` dan deploy ulang. Pertahankan konfigurasi merchant dan webhook agar pesanan lama bisa diverifikasi. Refund dan sengketa memerlukan pemeriksaan manual serta pencabutan akses.

## Program affiliate

Mayar menghitung dan membayar komisi. Eduwikan menyimpan pengajuan, kode referral, dan kode `?ma=` Mayar milik affiliate. Tarif komisi diatur di dashboard Mayar.

1. Member mendaftar di Mayar lewat link undangan (`MAYAR_AFFILIATE_INVITE_URL` di `src/data/appData.js`), lalu mengirim formulir di menu Affiliate. Affiliate menempel satu link affiliate Mayar dari produk mana saja. Kode `?ma=` di link itu sama untuk semua produk, jadi server membuat link produk lain sendiri. Link boleh menyusul setelah pengajuan.
2. Admin menerima akun itu di Mayar, lalu menekan Setujui di menu Affiliate. Tombolnya aktif setelah link tersimpan. Halaman checkout Mayar membaca affiliate dari parameter `?ma=`.
3. Affiliate membagikan `/?reff=KODE`. Browser pembeli menyimpan kode selama 30 hari dan kode terakhir menggantikan yang lama. Link lama `/?ref=KODE` tetap berlaku.
4. Pembeli rujukan membayar di popup Eduwikan yang menampilkan checkout Mayar dari link affiliate, dengan mode embed Mayar. Status diperiksa otomatis selama popup terbuka. E-wallet bisa dibayar lewat tombol tab baru. Pembeli tanpa rujukan tetap memakai checkout di aplikasi. Pembelian dengan link sendiri memakai checkout biasa dan tidak dihitung.

Setelah webhook `payment.received` datang, server membaca ulang transaksi dari Mayar, memeriksa merchant dan produk, lalu membuka akses untuk akun dengan email yang sama. Jika webhook hilang, pemeriksaan status dan antrean dua menit mencari transaksi di riwayat Mayar.

Pembayaran dengan email tanpa akun tersimpan di tabel `Purchase`. Akses terbuka saat pemilik email login, atau saat admin memilih akunnya di halaman Pembayaran. Aturan ini juga berlaku untuk penjualan langsung di halaman Mayar bagi produk yang terhubung.

Produk online baru langsung ikut tanpa langkah tambahan dari affiliate. Pastikan komisinya sudah diatur di Mayar. Setiap perubahan kode tercatat di Aktivitas. Kolom `Affiliate.links` tidak dipakai lagi dan bisa dihapus di rilis berikutnya. Saat menonaktifkan affiliate, cabut juga aksesnya di Mayar.

### Pembayaran dalam aplikasi

Dialog mengambil kanal aktif dari [Payment Channels Mayar](https://docs.mayar.id/api-reference-v2/qrcode/paymentchannels) dengan cache lima menit. Satu pilihan dikirim ke [Single Payment Request](https://docs.mayar.id/api-reference-v2/reqpayment/create). Gunakan kode QRIS, VA, kode kasir, atau tautan konfirmasi dompet digital dari respons. Jangan tampilkan tautan checkout umum yang meminta pemilihan ulang. Jika kode tidak tersedia, pembeli dapat memeriksa status dan menutup tagihan yang belum dibayar sebelum mencoba lagi. Status akhir selalu diperiksa di server.

Biarkan `CHECKOUT_RETAIL_CHANNELS` kosong sampai penerbitan kode kasir berhasil diverifikasi per gerai. Uji produksi dengan `retail/alfamart` dan `retail/indomaret` menghasilkan HTTP 200 tetapi `paymentDetail` berisi `API_VALIDATION_ERROR` untuk `payment_method.over_the_counter`. Konfirmasikan pemetaan dengan penyedia. Setelah berhasil, isi hanya kanal yang terverifikasi, misalnya `CHECKOUT_RETAIL_CHANNELS=alfamart,indomaret`. Kanal juga harus aktif di akun merchant.

Migrasi `202612300001_checkout` menambahkan metode dan kode pembayaran di pesanan. Migrasi `202612300002_checkout_mobile` menambahkan nomor HP opsional di profil. Nomor disimpan saat membuat pesanan dan bisa diedit atau dikosongkan dari profil. Jangan menyalin nomor pelanggan, kode, tautan pembayaran atau token ke log.

### Materi di dashboard

Tambahkan materi di **File Akses**, lalu pilih dan urutkan materi di **Produk & Harga**. Sidebar dan pencarian memakai relasi materi produk dari database. Judul materi terkunci boleh terlihat, sedangkan isi berbayar memerlukan akses produk. Pintasan aplikasi karier tampil di dalam materi karier. Saat dashboard terbuka, data diperbarui ketika jendela kembali aktif atau dalam satu menit selama tab terlihat.

**Materi Interaktif** menerima satu dokumen HTML. Sertakan gambar di dalam file atau gunakan URL HTTPS lengkap. Halaman berjalan dalam iframe terisolasi.

Di **File Akses → Materi Interaktif**, pilih **Pakai template** untuk membuat topik baru. Isi bagian, judul, penjelasan, video YouTube dan URL unduhan sesuai kebutuhan. Nama bagian yang sama mengelompokkan materi. Gunakan **Tampilan halaman** untuk mengubah judul dan warna. Periksa **Pratinjau** sebelum menyimpan.

**Kelola materi** dapat membaca daftar rumus dan gambar dari format asli Ratusan Rumus Excel, termasuk file lama di bucket privat. Editor menyimpan perubahan sebagai versi HTML baru. Jika file menggunakan struktur khusus, gunakan editor teks dan tautan statis atau editor kode. Jangan menghapus metadata edu-topic dari halaman keluaran template. Perubahan pada satu file akses berlaku di semua produk yang menggunakannya.

**Kuis Bersertifikat** memakai empat pilihan dan satu kunci per soal. Kosongkan jumlah soal untuk memakai seluruh bank soal dan kosongkan durasi untuk kuis tanpa batas waktu. Migrasi 202612300001_quiz menambahkan Kuis Excel satu kali tanpa mengubah isi produk yang sudah dijual. Tautkan kuis ke produk yang diinginkan lewat **Produk & Harga**.

Server menghitung persentase jawaban benar dan membulatkannya ke bilangan bulat terdekat. Setiap penyelesaian tersimpan di QuizAttempt beserta data penerbitan sertifikat. Halaman **Sertifikat Saya** membuat ulang PNG dan PDF dari data ini. Simpan juga versi aset sertifikat di repositori saat mencadangkan aplikasi. QR mengarah ke alamat publik /verifikasi/{id} (QR lama di /api/certificates/{id} tetap aktif) pada domain tempat sertifikat diunduh. Pertahankan akses ke alamat itu jika berganti domain.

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
