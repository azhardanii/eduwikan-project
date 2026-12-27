// ============================================================================
// ISI PRODUK EDUWIKAN (hardcode sementara, sampai ada backend)
// ============================================================================
// Satu baris = satu materi yang muncul di dashboard member.
//
//   product : 'excel' | 'accounting' | 'career'
//   section : id bagian dari PRODUCT_SECTIONS (Excel/Accounting) atau
//             id kategori dari DOC_CATEGORIES (Career)
//   format  : 'Video' -> link YouTube dengan status UNLISTED (jangan Public)
//             'PDF'   -> file PDF. Taruh di public/files/<produk>/nama.pdf lalu
//                        isi url '/files/<produk>/nama.pdf', atau link Google Drive
//             'Sheet' -> link Google Sheets (member dapat tombol "Buat Salinan")
//             'Doc'   -> link Google Docs   (tombol "Buat Salinan")
//             'Slide' -> link Google Slides (tombol "Buat Salinan")
//             'Link'  -> link biasa (Google Form, dll.)
//   url     : kosongkan ('') kalau belum siap; member akan lihat
//             "File-nya lagi disiapin admin".
//
// Catatan: link unlisted / link Google yang di-share "siapa saja yang punya
// link" tetap bisa dibuka orang yang dapat link-nya. Kunci aksesnya di sini
// cuma di tampilan dashboard, belum pengaman sungguhan.
// ============================================================================

export const CONTENT_FORMATS = ['Video', 'PDF', 'Sheet', 'Doc', 'Slide', 'Link'];

export const FORMAT_LABEL = {
  Video: 'Video',
  PDF: 'PDF',
  Sheet: 'Google Sheets',
  Doc: 'Google Docs',
  Slide: 'Google Slides',
  Link: 'Link',
};

const ID = 'Indonesia';

export const PRODUCT_CONTENT = [
  /* ------------------------------ EXCEL ------------------------------ */
  { id: 'pdf-modul-excel', product: 'excel', section: 'excel-modul', format: 'PDF', language: ID, title: 'Modul Excel (PDF)', description: 'Versi PDF modul Excel, enak buat dibaca offline atau dicetak.', url: '' },
  { id: 'pdf-modul-admin', product: 'excel', section: 'excel-admin', format: 'PDF', language: ID, title: 'Modul Admin (PDF)', description: 'Versi PDF modul kerja admin kantor.', url: '' },

  { id: 'v-rumus-1', product: 'excel', section: 'excel-video-rumus', format: 'Video', language: ID, title: 'Video 1: Kenalan Sama Excel & Rumus Pertama', description: 'Mulai dari nol: sel, kolom, baris, dan rumus penjumlahan.', url: '' },
  { id: 'v-rumus-2', product: 'excel', section: 'excel-video-rumus', format: 'Video', language: ID, title: 'Video 2: SUM, AVERAGE, COUNT', description: 'Rumus hitung paling kepake di kerjaan sehari-hari.', url: '' },
  { id: 'v-rumus-3', product: 'excel', section: 'excel-video-rumus', format: 'Video', language: ID, title: 'Video 3: IF dan Logika Sederhana', description: 'Bikin Excel bisa ngambil keputusan sendiri.', url: '' },
  { id: 'v-rumus-4', product: 'excel', section: 'excel-video-rumus', format: 'Video', language: ID, title: 'Video 4: VLOOKUP & XLOOKUP', description: 'Ambil data dari tabel lain tanpa nyari manual.', url: '' },

  { id: 'v-tes-1', product: 'excel', section: 'excel-video-tes', format: 'Video', language: ID, title: 'Pembahasan Soal Tes Excel Admin Part 1', description: 'Soal filter, sort, dan rumus dasar yang sering muncul.', url: '' },
  { id: 'v-tes-2', product: 'excel', section: 'excel-video-tes', format: 'Video', language: ID, title: 'Pembahasan Soal Tes Excel Admin Part 2', description: 'Soal VLOOKUP, IF bertingkat, dan Pivot Table.', url: '' },

  { id: 'f-latihan', product: 'excel', section: 'excel-file', format: 'Sheet', language: ID, title: 'File Latihan Modul 1-6', description: 'Satu file berisi sheet latihan buat tiap modul. Kerjain sambil baca modulnya ya.', url: '' },
  { id: 'f-absensi', product: 'excel', section: 'excel-file', format: 'Sheet', language: ID, title: 'Template Rekap Absensi Karyawan', description: 'Rekap hadir, izin, sakit, dan cuti per bulan, totalnya otomatis.', url: '' },
  { id: 'f-stok', product: 'excel', section: 'excel-file', format: 'Sheet', language: ID, title: 'Template Data Stok Barang', description: 'Catat barang masuk dan keluar, sisa stok langsung kehitung.', url: '' },
  { id: 'f-shortcut', product: 'excel', section: 'excel-file', format: 'PDF', language: ID, title: 'Cheat Sheet Shortcut Excel', description: 'Kumpulan shortcut paling kepake buat kerja admin.', url: '' },

  { id: 'l-sertifikat', product: 'excel', section: 'excel-sertifikat', format: 'Link', language: ID, title: 'Daftar Tes Sertifikat Excel', description: 'Klik buat mulai tes. Lulus = dapet sertifikat buat CV kamu.', url: '' },

  /* ---------------------------- ACCOUNTING ---------------------------- */
  { id: 'pdf-akt-jasa', product: 'accounting', section: 'akuntansi-jasa', format: 'PDF', language: ID, title: 'Modul Akuntansi Jasa (PDF)', description: 'Versi PDF modul akuntansi perusahaan jasa.', url: '' },
  { id: 'pdf-akt-dagang', product: 'accounting', section: 'akuntansi-dagang', format: 'PDF', language: ID, title: 'Modul Akuntansi Dagang (PDF)', description: 'Versi PDF modul akuntansi perusahaan dagang.', url: '' },
  { id: 'pdf-akt-manufaktur', product: 'accounting', section: 'akuntansi-manufaktur', format: 'PDF', language: ID, title: 'Modul Akuntansi Manufaktur (PDF)', description: 'Versi PDF modul akuntansi perusahaan manufaktur.', url: '' },

  { id: 'f-soal-jasa', product: 'accounting', section: 'latihan-jasa', format: 'Sheet', language: ID, title: 'Soal & Pembahasan Jurnal Perusahaan Jasa', description: 'Latihan jurnal umum sampai neraca saldo.', url: '' },
  { id: 'f-soal-dagang', product: 'accounting', section: 'latihan-dagang', format: 'Sheet', language: ID, title: 'Soal & Pembahasan Akuntansi Dagang', description: 'Latihan jurnal khusus dan HPP.', url: '' },
  { id: 'f-soal-manufaktur', product: 'accounting', section: 'latihan-manufaktur', format: 'Sheet', language: ID, title: 'Soal & Pembahasan Akuntansi Manufaktur', description: 'Latihan harga pokok produksi.', url: '' },

  { id: 'f-jurnal', product: 'accounting', section: 'template-laporan', format: 'Sheet', language: ID, title: 'Template Jurnal Umum Otomatis', description: 'Isi transaksi, buku besar dan neraca saldo jadi sendiri.', url: '' },
  { id: 'f-labarugi', product: 'accounting', section: 'template-laporan', format: 'Sheet', language: ID, title: 'Template Laporan Laba Rugi', description: 'Laporan laba rugi bulanan buat UMKM.', url: '' },
  { id: 'f-aruskas', product: 'accounting', section: 'template-laporan', format: 'Sheet', language: ID, title: 'Template Arus Kas UMKM', description: 'Pantau kas masuk dan keluar usaha.', url: '' },

  /* ------------------------------ CAREER ------------------------------ */
  { id: 'cv-id', product: 'career', section: 'cv-ats', format: 'Doc', language: ID, title: 'CV ATS Bahasa Indonesia', description: 'Template CV satu halaman dengan struktur yang mudah dibaca sistem ATS dan rekruter.', url: '' },
  { id: 'cv-en', product: 'career', section: 'cv-ats', format: 'Doc', language: 'English', title: 'CV ATS Bahasa Inggris', description: 'ATS-friendly resume template for applying to multinational companies.', url: '' },
  { id: 'cv-magang', product: 'career', section: 'cv-ats', format: 'Doc', language: ID, title: 'CV ATS Magang', description: 'Template CV untuk mahasiswa yang melamar program magang atau internship.', url: '' },
  { id: 'cl-id', product: 'career', section: 'cover-letter', format: 'Doc', language: ID, title: 'Cover Letter Bahasa Indonesia', description: 'Cover letter singkat dan meyakinkan untuk melengkapi CV.', url: '' },
  { id: 'cl-en', product: 'career', section: 'cover-letter', format: 'Doc', language: 'English', title: 'Cover Letter Bahasa Inggris', description: 'Professional cover letter template in English.', url: '' },
  { id: 'surat-formal', product: 'career', section: 'cover-letter', format: 'Doc', language: ID, title: 'Surat Lamaran Kerja Formal', description: 'Format surat lamaran kerja resmi untuk instansi dan perusahaan.', url: '' },
  { id: 'email-body', product: 'career', section: 'email', format: 'Doc', language: 'ID + EN', title: 'Body Email Lamaran Kerja (2 Bahasa)', description: 'Contoh isi email lamaran kerja yang sopan dan profesional, Indonesia dan Inggris.', url: '' },
  { id: 'portfolio-pptx', product: 'career', section: 'portfolio', format: 'Slide', language: 'ID + EN', title: 'Template Portfolio', description: 'Template presentasi portfolio yang bisa diedit di Google Slides atau PowerPoint.', url: '' },
  { id: 'tracker-sheet', product: 'career', section: 'tools', format: 'Sheet', language: ID, title: 'Job Application Tracker (Spreadsheet)', description: 'Versi spreadsheet untuk mencatat lamaran kerja.', url: '' },
  { id: 'todo', product: 'career', section: 'tools', format: 'PDF', language: ID, title: 'To Do List Keterima Kerja', description: 'Daftar langkah yang perlu dilakukan dari persiapan hingga diterima kerja.', url: '' },
  { id: 'company-research', product: 'career', section: 'tools', format: 'PDF', language: ID, title: 'Company Research Checklist', description: 'Checklist riset perusahaan sebelum melamar dan sebelum interview.', url: '' },
];
