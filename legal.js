const documents = {
  'privacy-policy': [
    'Kebijakan Privasi',
    'Kebijakan ini menjelaskan data yang Eduwikan gunakan saat kamu masuk dengan Google, membeli produk digital, dan belajar di eduwikan.id.',
    [
      'Data dari Google',
      'Saat kamu memilih Masuk dengan Google, Supabase Auth menerima identitas akun Google, termasuk pengenal akun, email, status verifikasi, nama, dan foto profil jika tersedia. Eduwikan memakai data tersebut untuk memverifikasi identitas, membuat profil, mengatur akses, dan menampilkan akunmu. Kami tidak meminta kata sandi Google, isi Gmail, atau akses ke Google Drive untuk login.',
    ],
    [
      'Data yang kamu berikan',
      'Kami menyimpan perubahan nama dan foto, progres belajar, serta catatan yang kamu masukkan di pelacak lamaran. Hindari memasukkan data sensitif atau data pribadi pelamar lain. Jika kamu mendaftar sebagai affiliate, kami mencatat nama, email akun Mayar, nomor WhatsApp, tautan affiliate Mayar, kode rujukan, status pengajuan, dan pesanan yang terkait dengan kode tersebut.',
    ],
    [
      'Pesanan dan pembayaran',
      'Saat kamu membuat tagihan, kami menyimpan nomor HP di profil agar terisi otomatis pada checkout berikutnya. Kamu bisa mengubah atau menghapusnya di Profil Saya. Kami meneruskan nama, email, nomor HP, deskripsi pesanan, dan jumlah tagihan kepada penyedia layanan pembayaran untuk memproses pembayaran. Kami menyimpan referensi, nominal, waktu, dan status transaksi untuk memverifikasi pembelian, membuka akses, dan membantu menangani keluhan. Pembelian lewat tautan affiliate dibayar di formulir Mayar yang tampil di Eduwikan. Mayar menerima data yang kamu isi di sana dan mengirimkan nama, email, serta status pembayaran kepada kami. Masukkan PIN atau kode otorisasi hanya di aplikasi resmi penyedia pembayaran.',
    ],
    [
      'Sesi dan aktivitas',
      'Browser menyimpan sesi Supabase agar kamu tetap masuk. Pilihan produk disimpan sementara di tab yang kamu gunakan. Saat kamu membuka tautan rujukan, browser menyimpan kodenya selama 30 hari dan kode terbaru menggantikan yang lama. Server mencatat aktivitas seperti login, akses PDF, perubahan profil, pembayaran, dan tindakan admin untuk menjaga keamanan dan memeriksa masalah. Keluar dari akun saat selesai menggunakan perangkat bersama.',
    ],
    [
      'Penggunaan dan pembagian data',
      'Kami menggunakan data untuk menjalankan layanan yang kamu minta, melindungi akun, dan memenuhi kewajiban hukum. Akses dibatasi sesuai tugas pengelola layanan dan penyedia teknis. Kami tidak menjual data Google atau menggunakannya untuk iklan yang dipersonalisasi. Saat kamu memutar video YouTube, membuka Google Sheets, atau menghubungi WhatsApp, penyedia tersebut dapat memproses data sesuai kebijakan mereka, termasuk di luar Indonesia.',
    ],
    [
      'Siapa yang menerima data akun Google?',
      'Supabase Auth yang kami jalankan di server Eduwikan memeriksa identitas Google dan mengelola sesi. Saat kamu memesan, kami mengirim nama dan email akun kepada penyedia layanan pembayaran untuk membuat tagihan dan mengenali pembeli. Kami tidak meneruskan token login Google kepada penyedia layanan pembayaran atau affiliate. Affiliate hanya melihat jumlah pesanan lunas dari rujukan mereka.',
    ],
    [
      'Bagaimana data dilindungi?',
      'Koneksi ke eduwikan.id dan layanan autentikasi menggunakan HTTPS. Server memeriksa sesi serta status akun sebelum memberikan akses ke data member. Hanya admin yang dapat mengelola pengguna dan transaksi melalui panel admin. Kami membatasi akses ke PDF privat berdasarkan produk yang dimiliki akun. Jika kamu mencurigai penggunaan akun tanpa izin, segera hubungi halo@eduwikan.id.',
    ],
    [
      'Penyimpanan dan hakmu',
      'Data akun dan progres disimpan selama akun digunakan untuk mengakses layanan. Setelah permintaan penghapusan terverifikasi, kami menghapus atau menganonimkan data yang tidak lagi diperlukan. Catatan transaksi atau sengketa dapat disimpan selama diperlukan untuk kewajiban hukum dan penyelesaian masalah. Salinan cadangan mengikuti siklus penggantian cadangan.',
    ],
    [
      'Cara meminta salinan, koreksi, atau penghapusan',
      'Kirim permintaan dari email akunmu ke halo@eduwikan.id dengan subjek “Privasi Eduwikan”. Jelaskan data yang ingin diakses, diperbaiki, atau dihapus. Kami akan memeriksa identitasmu sebelum menindaklanjuti. Kamu juga bisa mencabut akses Eduwikan di pengaturan koneksi akun Google. Mencabut koneksi Google tidak otomatis menghapus data yang sudah tersimpan di Eduwikan. Untuk menghapusnya, gunakan prosedur permintaan di atas.',
    ],
  ],
  'terms-of-service': [
    'Syarat Layanan',
    'Syarat ini berlaku untuk penggunaan akun, materi belajar, dan produk digital di Eduwikan. Baca rincian produk dan harga sebelum memesan.',
    [
      'Akun dan akses',
      'Gunakan akun Google milikmu dengan alamat email yang dapat diakses. Pesanan dan hak akses terikat pada akun yang digunakan saat checkout. Jaga keamanan akun dan beri tahu kami jika ada aktivitas yang tidak kamu kenali.',
    ],
    [
      'Produk dan pembayaran',
      'Setiap halaman produk menjelaskan materi yang termasuk dalam pembelian. Harga ditampilkan dalam rupiah. Periksa nominal akhir dan biaya yang tercantum di halaman pembayaran sebelum mengonfirmasi. Akses diberikan setelah server memverifikasi pembayaran. Jika dana terpotong tetapi akses belum aktif, periksa riwayat pembayaran dan hubungi kami sebelum membayar lagi.',
    ],
    [
      'Pembatalan dan pengembalian dana',
      'Untuk pembayaran ganda, materi yang tidak dapat diakses, atau produk yang tidak sesuai deskripsi, kirim nomor pesanan dan keterangan masalah ke halo@eduwikan.id. Kami akan memeriksa transaksi dan menindaklanjuti dengan perbaikan akses atau pengembalian dana sesuai hasil pemeriksaan dan hak konsumen yang berlaku. Jangan mengirim PIN, kata sandi, atau kode OTP.',
    ],
    [
      'Lisensi materi',
      'Kamu dapat mempelajari materi serta memakai salinan template untuk pekerjaanmu sendiri sesuai keterangan produk. Jangan membagikan akun, menjual ulang materi, atau menyebarkan tautan privat dan salinan file tanpa izin. Hak cipta tetap pada pemilik masing-masing.',
    ],
    [
      'Fitur karier dan affiliate',
      'Materi karier membantu persiapan kerja dan tidak menjamin penerimaan kerja. Affiliate yang disetujui dapat membagikan tautan rujukan. Dilarang membeli lewat tautan sendiri, membuat pesanan palsu, memberi informasi menyesatkan, atau mengirim spam. Eduwikan menentukan besaran komisi di Mayar. Mayar menghitung komisi, memotong biaya layanannya, dan mengirim saldo ke akun Mayar affiliate. Rujukan berlaku 30 hari di browser yang sama dan tautan terakhir yang dibuka yang dihitung. Eduwikan dapat menonaktifkan affiliate yang melanggar ketentuan ini.',
    ],
    [
      'Gangguan dan pembatasan',
      'Kami dapat membatasi akses bila ada indikasi penyalahgunaan atau ancaman keamanan. Hubungi kami untuk meminta peninjauan. Jika layanan terganggu, sertakan waktu kejadian dan rincian kendala agar kami dapat memeriksanya.',
    ],
    [
      'Perubahan dan keluhan',
      'Kami akan memperbarui tanggal dokumen ini saat syarat berubah. Untuk pertanyaan atau sengketa, hubungi Eduwikan agar kami dapat mengupayakan penyelesaian bersama. Hak konsumen berdasarkan hukum Indonesia tetap berlaku.',
    ],
  ],
};
export function legalPages() {
  return {
    name: 'legal-pages',
    generateBundle() {
      for (const [slug, [title, lead, ...sections]] of Object.entries(documents)) {
        const other = slug === 'privacy-policy' ? 'terms-of-service' : 'privacy-policy';
        this.emitFile({
          type: 'asset',
          fileName: slug + '.html',
          source: `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="/favicon.ico" sizes="32x32 48x48">
<link rel="icon" type="image/png" href="/images/logo-eduwikan.png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<title>${title} | Eduwikan</title><link rel="canonical" href="https://eduwikan.id/${slug}">
<style>body{margin:0;background:#f7f8fa;color:#112744;font:17px/1.75 system-ui,sans-serif}header{background:#091f42;color:white}nav,main,footer{max-width:730px;margin:auto;padding:22px 6%}nav,footer{display:flex;flex-wrap:wrap;gap:16px;justify-content:space-between}a{color:inherit;text-underline-offset:4px}b{color:#ffda49}nav a:first-child{text-decoration:none;font-weight:900}main{padding-block:50px}h1{font-size:clamp(34px,6vw,54px);line-height:1.1;letter-spacing:-.04em;margin:16px 0}h2{font-size:22px;line-height:1.35;margin:36px 0 8px}p{margin:0;color:#344962}small{font-weight:600}footer{border-top:1px solid #ccd5df;padding-bottom:48px}</style></head>
<body><header><nav><a href="/">EDU<b>WIKAN</b></a><a href="/${other}">${documents[other][0]}</a></nav></header>
<main><small>Terakhir diperbarui 30 Desember 2026</small><h1>${title}</h1><p>${lead}</p>
${sections.map(([heading, text]) => `<h2>${heading}</h2><p>${text.replace('halo@eduwikan.id', '<a href="mailto:halo@eduwikan.id">halo@eduwikan.id</a>')}</p>`).join('')}
${slug === 'privacy-policy' ? '<p><a href="https://myaccount.google.com/connections">Kelola koneksi akun Google</a></p>' : ''}
</main><footer><a href="/">Kembali ke beranda</a><a href="mailto:halo@eduwikan.id">halo@eduwikan.id</a></footer></body></html>`,
        });
      }
    },
  };
}
