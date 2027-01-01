import { ADMIN_WHATSAPP, CONTACT_EMAIL, INSTAGRAM_URL, TIKTOK_URL, formatRupiah } from '../../data/appData.js';

// A complete home page that passes the self-test in server/landing.js. The browser test runs it.
export const HOME_EXAMPLE = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Eduwikan</title>
<meta name="description" content="Belajar Excel, akuntansi, dan persiapan kerja di Eduwikan.">
<style>
  * { box-sizing: border-box }
  html { scroll-behavior: smooth }
  body { margin: 0; font: 16px/1.6 system-ui, sans-serif; color: #10243f; background: #fff; overflow-wrap: anywhere }
  header, section, footer { padding: 20px }
  header nav { display: flex; flex-wrap: wrap; gap: 4px 20px }
  nav a, .tombol { display: inline-flex; align-items: center; min-height: 44px }
  .tombol { padding: 0 20px; border: 0; border-radius: 10px; background: #0a2a5c; color: #fff; font: 700 16px system-ui, sans-serif; text-decoration: none; cursor: pointer }
  [data-daftar-produk] { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)) }
  .kartu { padding: 20px; border: 1px solid #ccd6e6; border-radius: 12px }
  img { max-width: 100%; height: auto }
</style>
</head>
<body>
<header>
  <nav aria-label="Menu utama">
    <a href="/">Eduwikan</a>
    <a href="#produk">Produk</a>
    <a href="#tentang">Tentang</a>
    <a href="/login">Masuk</a>
  </nav>
</header>
<main>
  <section id="beranda">
    <h1>Belajar skill kerja di Eduwikan</h1>
    <p>Penjelasan singkat.</p>
    <a class="tombol" href="#produk">Lihat produk</a>
  </section>
  <section id="produk">
    <h2>Pilih produk</h2>
    <div data-daftar-produk>
      <template>
        <article class="kartu">
          <h3 data-isi="nama">Nama produk</h3>
          <p data-isi="tagline">Kalimat singkat produk</p>
          <ul data-isi="fitur"><li>Satu fitur</li></ul>
          <p><strong data-isi="harga">Harga</strong></p>
          <a data-detail href="#produk">Lihat detail</a>
          <button type="button" class="tombol" data-beli>Beli sekarang</button>
        </article>
      </template>
    </div>
  </section>
  <section id="tentang">
    <h2>Tentang Eduwikan</h2>
    <p>Isi bagian ini.</p>
  </section>
</main>
<footer>
  <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>
  <nav aria-label="Informasi layanan">
    <a href="/dashboard/affiliate">Jadi affiliate</a>
    <a href="/privacy-policy">Kebijakan Privasi</a>
    <a href="/terms-of-service">Syarat Layanan</a>
  </nav>
</footer>
</body>
</html>`;

const RULES = `ATURAN WAJIB
Sistem Eduwikan membaca penanda di bawah ini untuk mengisi produk, harga, dan tombol pembayaran. Jika satu penanda hilang atau salah tulis, orang tidak bisa membeli. Jangan mengganti nama penandanya.

1. DAFTAR PRODUK. Wajib ada satu <section id="produk"> yang berisi <div data-daftar-produk>. Anak pertama div itu adalah satu <template> berisi SATU contoh kartu produk. Sistem menggandakan kartu itu untuk setiap produk yang dijual. Jangan menulis kartu untuk setiap produk secara manual.
2. ISI KARTU. Di dalam template, pakai data-isi untuk teks yang diisi sistem:
   - data-isi="nama" untuk nama produk (wajib)
   - data-isi="harga" untuk harga, sudah termasuk "Rp" (wajib)
   - data-isi="tagline" untuk kalimat singkat
   - data-isi="fitur" pada <ul> yang berisi satu contoh <li>. Jika <li> punya ikon, bungkus teksnya dengan <span data-teks>
   Sistem mengganti seluruh teks di elemen itu. Jika datanya kosong, elemennya dihapus, jadi tata letak harus tetap rapi tanpa elemen tersebut. Nama dan tagline bisa sangat panjang, jadi kartu tidak boleh punya tinggi tetap atau teks yang terpotong.
3. TOMBOL BELI. Di dalam template wajib ada <button type="button" data-beli>Beli sekarang</button>. Biarkan data-beli tanpa nilai. Jangan memasang onclick, form, link Mayar, link pembayaran, atau WhatsApp pada tombol beli.
4. TOMBOL DETAIL. Di dalam template sertakan <a data-detail href="#produk">Lihat detail</a>. Sistem mengganti tujuannya ke halaman produk.
5. PROMO SATU PRODUK DI LUAR TEMPLATE boleh ada. Pakai kode produk dari data di bawah: data-beli="KODE" untuk tombol, data-nama="KODE" untuk nama, dan data-harga="KODE" untuk harga. Contoh: <span data-harga="excel"></span>.
6. HARGA. Jangan pernah mengetik angka harga, diskon, atau harga coret. Harga selalu lewat data-isi="harga" atau data-harga, supaya sama dengan harga saat bayar.
7. MASUK. Di menu atas wajib ada <a href="/login">Masuk</a> yang terlihat di laptop dan HP.
8. LINK RESMI. Di footer wajib ada <a href="/privacy-policy">Kebijakan Privasi</a>, <a href="/terms-of-service">Syarat Layanan</a>, dan <a href="/dashboard/affiliate">Jadi affiliate</a>.
9. SEMUA LINK HIDUP. Link di dalam halaman memakai #id dan id itu harus ada. Link luar memakai alamat https:// lengkap. Dilarang href="#", href kosong, javascript:, atau tombol tanpa fungsi. Jangan membuat link ke halaman lain yang tidak disebut di sini.
10. KODE AFFILIATE. Sistem menyimpan kode dari alamat ?reff=KODE secara otomatis. Jangan membaca, mengubah, atau menghapusnya, dan jangan membuat cookie atau localStorage dengan nama referral.
11. TERLIHAT TANPA ANIMASI. Bagian produk, harga, dan tombol beli harus langsung terlihat. Jangan memberi opacity: 0 atau visibility: hidden yang menunggu JavaScript atau scroll. Kartu produk baru muncul setelah halaman selesai dibaca, jadi jangan memilih kartu lewat JavaScript. Jika perlu, pasang event pada document.
12. SATU FILE. Semua CSS dan JavaScript ada di dalam file. Jangan memakai React, Vue, Tailwind CDN, skrip luar, import, fetch, form, alert, atau iframe selain YouTube. Gambar harus https:// yang benar-benar ada, data:, atau SVG di dalam file. Jangan memakai "gambar.png" dari folder.
13. HP DULU. Harus rapi di lebar 320px tanpa geser ke samping. Teks isi minimal 16px, tombol dan link menu minimal tinggi 44px, kontras teks jelas. Menu HP harus bisa dibuka, ditutup, dan dipakai dengan keyboard.
14. KEPALA HALAMAN. Wajib ada <html lang="id">, <meta name="viewport">, <title> yang terisi, <meta name="description">, dan tepat satu <h1>.
15. JANGAN MENGARANG. Jangan membuat testimoni, nama pelanggan, jumlah pengguna, rating, penghargaan, garansi, diskon, atau batas waktu. Pakai hanya fakta dari data di bawah dan dari saya.

YANG BEBAS
Warna, font, susunan, jumlah bagian, gaya kartu, ilustrasi SVG, dan animasi kecil boleh kamu rancang sendiri. Bagian selain produk boleh ditambah atau dihapus.

KERANGKA YANG BENAR
Ini contoh paling sederhana yang lolos uji sistem. Ganti tampilannya sesukamu, pertahankan semua penandanya.

${HOME_EXAMPLE}`;

const CHECKS = `PERIKSA SEBELUM MENGIRIM
- Ada tepat satu <section id="produk"> dan satu <div data-daftar-produk> yang berisi satu <template>.
- Di dalam template ada data-isi="nama", data-isi="harga", data-beli, dan data-detail.
- Tidak ada angka harga yang diketik manual.
- Ada href="/login", "/privacy-policy", "/terms-of-service", dan "/dashboard/affiliate".
- Setiap href="#..." punya id tujuan. Tidak ada href="#" yang kosong.
- Tidak ada skrip luar, fetch, form, atau gambar dari folder.
- Tidak ada geser ke samping di lebar 320px dan tidak ada error JavaScript.
Perbaiki dulu jika ada yang belum sesuai.

HASIL
Kirim satu file lengkap bernama beranda.html. Jika tidak bisa mengirim file, tulis seluruh kode dalam satu blok kode, dari <!doctype html> sampai </html>. Jangan memotong kode atau menggantinya dengan komentar.`;

const clip = (text) => text.replace(/\s+/g, ' ').trim().slice(0, 300);
function facts(products, access) {
  const rows = products
    .filter((p) => p.sellOnline && p.mayarActive)
    .map((p) => {
      const items = p.accessIds.map((id) => access.find((a) => a.id === id)?.title).filter(Boolean);
      return [`- KODE: ${p.slug}`, `  Nama: ${clip(p.title)}`, `  Harga saat ini: ${formatRupiah(p.price)} (jangan diketik, pakai penanda)`, p.tagline && `  Tagline: ${clip(p.tagline)}`, items.length && `  Isi: ${items.join('; ')}`]
        .filter(Boolean)
        .join('\n');
    });
  return `DATA EDUWIKAN
Produk yang dijual:
${rows.join('\n') || '- Belum ada produk yang dijual. Tetap buat template kartunya.'}
Cara beli: klik tombol beli, masuk dengan Google, bayar di halaman Eduwikan, lalu materi terbuka di dashboard.
Kontak: email ${CONTACT_EMAIL}, WhatsApp https://wa.me/${ADMIN_WHATSAPP}, Instagram ${INSTAGRAM_URL}, TikTok ${TIKTOK_URL}
Logo: https://eduwikan.id/images/logo-eduwikan.png`;
}

export const homePrompt = ({ products, access }) => `Buatkan satu landing page utama berbahasa Indonesia untuk website Eduwikan (eduwikan.id).

${RULES}

${facts(products, access)}

PERMINTAAN SAYA
Gaya tampilan: [isi, atau tulis "bebas"]
Bagian yang ingin ada: [isi, atau tulis "bebas"]
Fakta tambahan yang benar: [isi, atau kosongkan]

${CHECKS}`;

export const homeRepairPrompt = ({ products, access }, problems) => `Perbaiki file HTML landing page utama Eduwikan yang saya lampirkan supaya lolos uji sistem.

Pertahankan tampilan, urutan, dan isi yang sudah benar. Ubah hanya yang perlu.

MASALAH YANG DITEMUKAN SISTEM
${problems.map((p) => '- ' + p).join('\n')}

${RULES}

${facts(products, access)}

${CHECKS}

FILE SAYA
[lampirkan file .html atau tempel kodenya di sini]`;
