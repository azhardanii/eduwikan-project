// Dummy data for the Eduwikan app (landing v1, member dashboard, admin panel).
// Shapes mirror what the real backend should return, so swapping to live data
// only means replacing these constants with API calls.

const DRIVE = {
  excel: 'https://drive.google.com/drive/folders/eduwikan-excel-dari-0',
  accounting: 'https://drive.google.com/drive/folders/eduwikan-template-keuangan',
  career: 'https://drive.google.com/drive/folders/eduwikan-cv-karier',
};

export const ADMIN_WHATSAPP = '6285182402358';
export const WHATSAPP_DISPLAY = '0851-8240-2358';
export const CONTACT_EMAIL = 'halo@eduwikan.id';
export const INSTAGRAM_URL = 'https://instagram.com/eduwikan.id';
export const TIKTOK_URL = 'https://tiktok.com/@eduwikan.id';

export function formatRupiah(n) {
  return `Rp${new Intl.NumberFormat('id-ID').format(n)}`;
}

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */

export const APP_PRODUCTS = [
  {
    id: 'excel',
    short: 'Excel',
    emoji: '📊',
    brand: 'Eduwikan Excel',
    title: 'Excel & Template Admin',
    tagline: 'Dari nol sampai pede ngolah data.',
    description:
      'Modul step-by-step, studi kasus kerjaan admin beneran, plus tips shortcut biar kerja makin cepet.',
    price: 59000,
    validDays: null,
    sellOnline: true,
    accent: 'bg-emerald-500',
    // Checkout tetap lewat Mayar seperti workflow saat ini.
    href: 'https://dewimalini.myr.id/pl/FileExceldari0',
    features: [
      'Modul Excel & Modul Admin',
      'Video Excel rumus dari 0',
      'Video pembahasan tes Excel admin',
      'Template Admin siap pakai',
      'Ikut sertifikat tes Excel',
    ],
  },
  {
    id: 'accounting',
    short: 'Accounting',
    emoji: '🧾',
    brand: 'Eduwikan Accounting',
    title: 'Accounting & Template Laporan Keuangan',
    tagline: 'Laporan keuangan rapi tanpa ribet.',
    description:
      'Template jurnal sampai laporan keuangan yang udah otomatis. Cocok buat UMKM, freelancer, dan bisnis kecil.',
    price: 49000,
    validDays: null,
    sellOnline: true,
    accent: 'bg-sky-500',
    href: 'https://dewimalini.myr.id/pl/all-in-template-laporan-keuangan-dan-bisnis-siap-pakai',
    features: [
      'Modul akuntansi jasa, dagang & manufaktur',
      'Analisis latihan jurnal + pembahasan',
      'Template laporan keuangan & UMKM',
      'Rumus udah jadi, tinggal isi',
    ],
  },
  {
    id: 'career',
    short: 'Career',
    emoji: '🚀',
    brand: 'Eduwikan Career',
    title: 'Berkas Lengkap Career',
    tagline: 'Siap lamar kerja, siap interview.',
    description:
      'Template CV ATS, cover letter, email lamaran, contekan jawaban interview, dan Job Tracker.',
    price: 39000,
    validDays: null,
    sellOnline: true,
    accent: 'bg-ew-yellow',
    href: 'https://dewimalini.myr.id/pl/berkas-lengkap-template-portofolio-cv-surat-lamaran-kerja-body-email-contekan-wawancara-kerja',
    features: [
      'Template CV ATS & portfolio',
      'Cover letter + body email lamaran',
      'Contekan jawaban interview',
      'Job Tracker & Career Checklist',
    ],
  },
];

export const productById = (id) => APP_PRODUCTS.find((p) => p.id === id);

/* ------------------------------------------------------------------ */
/* Member (logged-in user)                                             */
/* ------------------------------------------------------------------ */

export const DEMO_MEMBER = {
  name: 'Nadia Putri',
  firstName: 'Nadia',
  initials: 'NP',
  email: 'nadia@contoh.com',
  role: 'member',
  joinedAt: '14 Nov 2026',
  ownedProductIds: ['excel', 'career'],
};

/* ------------------------------------------------------------------ */
/* Product sections (Excel & Accounting)                               */
/* ------------------------------------------------------------------ */
// type: modules | videos | files | links

export const PRODUCT_SECTIONS = {
  excel: [
    {
      id: 'excel-modul',
      type: 'modules',
      icon: 'book',
      title: 'Modul Excel',
      description: 'Belajar Excel pelan-pelan, dari kenalan sama sel sampai Pivot Table.',
      items: ['excel-1', 'excel-2', 'excel-3', 'excel-4', 'excel-5'],
    },
    {
      id: 'excel-admin',
      type: 'modules',
      icon: 'briefcase',
      title: 'Modul Admin',
      description: 'Praktik kerjaan admin kantor pakai Excel: absensi, stok, laporan.',
      items: ['admin-1'],
    },
    {
      id: 'excel-video-rumus',
      type: 'videos',
      icon: 'play',
      title: 'Video Excel Rumus dari 0',
      description: 'Nonton dan praktik rumus Excel dari yang paling dasar.',
      items: [
        { id: 'v-rumus-1', title: 'Video 1: Kenalan Sama Excel & Rumus Pertama', description: 'Mulai dari nol: sel, kolom, baris, dan rumus penjumlahan.', language: 'Indonesia', url: '' },
        { id: 'v-rumus-2', title: 'Video 2: SUM, AVERAGE, COUNT', description: 'Rumus hitung paling kepake di kerjaan sehari-hari.', language: 'Indonesia', url: '' },
        { id: 'v-rumus-3', title: 'Video 3: IF dan Logika Sederhana', description: 'Bikin Excel bisa ngambil keputusan sendiri.', language: 'Indonesia', url: '' },
        { id: 'v-rumus-4', title: 'Video 4: VLOOKUP & XLOOKUP', description: 'Ambil data dari tabel lain tanpa nyari manual.', language: 'Indonesia', url: '' },
      ],
    },
    {
      id: 'excel-video-tes',
      type: 'videos',
      icon: 'play',
      title: 'Video Excel Tes Admin',
      description: 'Pembahasan soal tes Excel yang sering keluar pas rekrutmen admin.',
      items: [
        { id: 'v-tes-1', title: 'Pembahasan Soal Tes Excel Admin Part 1', description: 'Soal filter, sort, dan rumus dasar yang sering muncul.', language: 'Indonesia', url: '' },
        { id: 'v-tes-2', title: 'Pembahasan Soal Tes Excel Admin Part 2', description: 'Soal VLOOKUP, IF bertingkat, dan Pivot Table.', language: 'Indonesia', url: '' },
      ],
    },
    {
      id: 'excel-file',
      type: 'files',
      icon: 'file',
      title: 'Template Admin',
      description: 'Template kerja admin yang tinggal dipakai.',
      items: [
        { id: 'f-latihan', title: 'File Latihan Modul 1-6', description: 'Satu file berisi sheet latihan buat tiap modul. Kerjain sambil baca modulnya ya.', format: 'XLSX', language: 'Indonesia', url: DRIVE.excel },
        { id: 'f-absensi', title: 'Template Rekap Absensi Karyawan', description: 'Rekap hadir, izin, sakit, dan cuti per bulan, totalnya otomatis.', format: 'XLSX', language: 'Indonesia', url: DRIVE.excel },
        { id: 'f-stok', title: 'Template Data Stok Barang', description: 'Catat barang masuk dan keluar, sisa stok langsung kehitung.', format: 'XLSX', language: 'Indonesia', url: '' },
        { id: 'f-shortcut', title: 'Cheat Sheet Shortcut Excel', description: 'Kumpulan shortcut paling kepake buat kerja admin.', format: 'PDF', language: 'Indonesia', url: DRIVE.excel },
      ],
    },
    {
      id: 'excel-sertifikat',
      type: 'links',
      icon: 'award',
      title: 'Ikuti Sertifikat Tes Excel',
      description: 'Uji kemampuan Excel kamu dan dapetin sertifikatnya.',
      items: [
        { id: 'l-sertifikat', title: 'Daftar Tes Sertifikat Excel', description: 'Klik buat mulai tes. Lulus = dapet sertifikat buat CV kamu.', format: 'Link', language: 'Indonesia', url: 'https://forms.gle/eduwikan-tes-excel' },
      ],
    },
  ],
  accounting: [
    { id: 'akuntansi-jasa', type: 'modules', icon: 'book', title: 'Modul Akuntansi Jasa', description: 'Siklus akuntansi perusahaan jasa dari jurnal sampai laporan.', items: ['akt-jasa-1'] },
    { id: 'akuntansi-dagang', type: 'modules', icon: 'book', title: 'Modul Akuntansi Dagang', description: 'Pembelian, penjualan, persediaan, dan HPP perusahaan dagang.', items: ['akt-dagang-1'] },
    { id: 'akuntansi-manufaktur', type: 'modules', icon: 'book', title: 'Modul Akuntansi Manufaktur', description: 'Biaya bahan baku, tenaga kerja, overhead, dan harga pokok produksi.', items: ['akt-manufaktur-1'] },
    {
      id: 'latihan-jasa', type: 'files', icon: 'clipboard', title: 'Analisis Latihan Jurnal Akuntansi Jasa', description: 'Soal latihan jurnal perusahaan jasa lengkap dengan pembahasannya.',
      items: [{ id: 'f-soal-jasa', title: 'Soal & Pembahasan Jurnal Perusahaan Jasa', description: 'Latihan jurnal umum sampai neraca saldo.', format: 'XLSX', language: 'Indonesia', url: '' }],
    },
    {
      id: 'latihan-dagang', type: 'files', icon: 'clipboard', title: 'Analisis Latihan Akuntansi Dagang', description: 'Soal latihan akuntansi dagang lengkap dengan pembahasannya.',
      items: [{ id: 'f-soal-dagang', title: 'Soal & Pembahasan Akuntansi Dagang', description: 'Latihan jurnal khusus dan HPP.', format: 'XLSX', language: 'Indonesia', url: DRIVE.accounting }],
    },
    {
      id: 'latihan-manufaktur', type: 'files', icon: 'clipboard', title: 'Analisis Latihan Akuntansi Manufaktur', description: 'Soal latihan akuntansi manufaktur lengkap dengan pembahasannya.',
      items: [{ id: 'f-soal-manufaktur', title: 'Soal & Pembahasan Akuntansi Manufaktur', description: 'Latihan harga pokok produksi.', format: 'XLSX', language: 'Indonesia', url: DRIVE.accounting }],
    },
    {
      id: 'template-laporan', type: 'files', icon: 'file', title: 'Template Laporan Keuangan & UMKM', description: 'Template jurnal sampai laporan keuangan yang udah otomatis.',
      items: [
        { id: 'f-jurnal', title: 'Template Jurnal Umum Otomatis', description: 'Isi transaksi, buku besar dan neraca saldo jadi sendiri.', format: 'XLSX', language: 'Indonesia', url: '' },
        { id: 'f-labarugi', title: 'Template Laporan Laba Rugi', description: 'Laporan laba rugi bulanan buat UMKM.', format: 'XLSX', language: 'Indonesia', url: '' },
        { id: 'f-aruskas', title: 'Template Arus Kas UMKM', description: 'Pantau kas masuk dan keluar usaha.', format: 'XLSX', language: 'Indonesia', url: DRIVE.accounting },
      ],
    },
  ],
};

export function findSection(productId, sectionId) {
  return (PRODUCT_SECTIONS[productId] || []).find((s) => s.id === sectionId);
}

/* ------------------------------------------------------------------ */
/* Modules & reading materials                                         */
/* ------------------------------------------------------------------ */
// Content blocks: { h } heading, { p } paragraph, { code } formula, { list: [] }

export const MODULES = {
  'excel-1': {
    productId: 'excel', sectionId: 'excel-modul', number: 1, minutes: 5,
    title: 'Modul 1: Kenalan Sama Excel',
    summary: 'Sel, baris, kolom, sheet, dan cara gerak cepat di Excel.',
    content: [
      { h: 'Isi layar Excel' },
      { p: 'Excel itu kumpulan kotak bernama sel. Tiap sel punya alamat: huruf kolom + nomor baris, misalnya B3.' },
      { h: 'Gerak cepat' },
      { list: ['Ctrl + panah: lompat ke ujung data.', 'Ctrl + Shift + panah: blok data sampai ujung.', 'Ctrl + Home: balik ke sel A1.'] },
      { h: 'Latihan' },
      { p: 'Di sheet Modul 1, isi tabel nama barang dan harganya, lalu rapikan lebar kolomnya.' },
    ],
  },
  'excel-2': {
    productId: 'excel', sectionId: 'excel-modul', number: 2, minutes: 6,
    title: 'Modul 2: Rumus Dasar yang Paling Kepake',
    summary: 'SUM, AVERAGE, MIN, MAX, COUNT, dan cara nulis rumus.',
    content: [
      { h: 'Semua rumus diawali =' },
      { code: '=SUM(B2:B10)' },
      { p: 'Ganti SUM dengan AVERAGE, MIN, MAX, atau COUNT sesuai kebutuhan.' },
      { h: 'Latihan' },
      { p: 'Di sheet Modul 2, hitung total, rata-rata, dan penjualan tertinggi per bulan.' },
    ],
  },
  'excel-3': {
    productId: 'excel', sectionId: 'excel-modul', number: 3, minutes: 7,
    title: 'Modul 3: IF, Biar Excel Bisa Mikir',
    summary: 'Bikin keputusan otomatis pakai IF, AND, OR.',
    content: [
      { h: 'Pola IF' },
      { code: '=IF(kondisi; "jika benar"; "jika salah")' },
      { p: 'Contoh: =IF(C2>=75; "Lulus"; "Remedial")' },
      { h: 'Gabung AND / OR' },
      { code: '=IF(AND(C2>=75; D2="Hadir"); "Lulus"; "Cek lagi")' },
    ],
  },
  'excel-4': {
    productId: 'excel', sectionId: 'excel-modul', number: 4, minutes: 8,
    title: 'Modul 4: VLOOKUP & XLOOKUP',
    summary: 'Ambil data dari tabel lain tanpa nyari manual.',
    content: [
      { h: 'Kapan dipakai?' },
      { p: 'Pas kamu punya kode barang dan butuh nama atau harganya dari tabel lain.' },
      { h: 'VLOOKUP' },
      { code: '=VLOOKUP(nilai_dicari; tabel; nomor_kolom; FALSE)' },
      { p: 'Contoh: =VLOOKUP(A2; Produk!A:C; 3; FALSE)' },
      { h: 'XLOOKUP (lebih gampang)' },
      { code: '=XLOOKUP(A2; Produk!A:A; Produk!C:C; "Tidak ada")' },
      { h: 'Kesalahan umum' },
      { list: ['Lupa FALSE di VLOOKUP, jadinya hasil ngaco.', 'Ada spasi nyelip di data. Bersihin pakai =TRIM().'] },
      { h: 'Latihan' },
      { p: 'Di sheet Modul 4, isi harga barang otomatis dari tabel master.' },
    ],
  },
  'excel-5': {
    productId: 'excel', sectionId: 'excel-modul', number: 5, minutes: 7,
    title: 'Modul 5: Pivot Table Anti Pusing',
    summary: 'Ringkas ribuan baris data cuma dengan drag & drop.',
    content: [
      { h: 'Bikin Pivot' },
      { list: ['Klik salah satu sel di data.', 'Insert > PivotTable > OK.', 'Seret kolom ke Rows, Values, dan Filters.'] },
      { h: 'Latihan' },
      { p: 'Di sheet Modul 5, bikin ringkasan penjualan per kota dan per bulan.' },
    ],
  },
  'admin-1': {
    productId: 'excel', sectionId: 'excel-admin', number: 1, minutes: 9,
    title: 'Modul Admin: Rekap Absensi & Stok',
    summary: 'Studi kasus kerjaan admin kantor dari data mentah sampai laporan.',
    content: [
      { h: 'Rekap absensi' },
      { p: 'Pakai COUNTIF buat ngitung hadir, izin, dan sakit per karyawan.' },
      { code: '=COUNTIF(C2:AG2; "H")' },
      { h: 'Stok barang' },
      { p: 'Sisa stok = stok awal + barang masuk - barang keluar. Pakai SUMIF per kode barang.' },
    ],
  },
  'akt-jasa-1': {
    productId: 'accounting', sectionId: 'akuntansi-jasa', number: 1, minutes: 10,
    title: 'Siklus Akuntansi Perusahaan Jasa',
    summary: 'Dari bukti transaksi, jurnal umum, buku besar, sampai laporan keuangan.',
    content: [{ h: 'Alur' }, { list: ['Bukti transaksi', 'Jurnal umum', 'Buku besar', 'Neraca saldo', 'Laporan keuangan'] }],
  },
  'akt-dagang-1': {
    productId: 'accounting', sectionId: 'akuntansi-dagang', number: 1, minutes: 10,
    title: 'Akuntansi Perusahaan Dagang',
    summary: 'Pembelian, penjualan, persediaan, dan HPP.',
    content: [{ h: 'HPP' }, { code: 'HPP = Persediaan awal + Pembelian bersih - Persediaan akhir' }],
  },
  'akt-manufaktur-1': {
    productId: 'accounting', sectionId: 'akuntansi-manufaktur', number: 1, minutes: 12,
    title: 'Akuntansi Perusahaan Manufaktur',
    summary: 'Biaya bahan baku, tenaga kerja langsung, dan overhead pabrik.',
    content: [{ h: 'Harga pokok produksi' }, { code: 'HPP = BBB + BTKL + BOP + PDP awal - PDP akhir' }],
  },
  // Career guides
  'star-method': {
    productId: 'career', number: 1, minutes: 4,
    title: 'STAR Method Guide',
    summary: 'Kerangka menjawab pertanyaan behavioral dengan terstruktur.',
    content: [
      { h: 'Apa itu STAR?' },
      { p: 'STAR adalah kerangka untuk menjawab pertanyaan berbasis pengalaman seperti "Ceritakan saat kamu menghadapi konflik".' },
      { list: ['Situation: gambarkan konteksnya secara singkat.', 'Task: apa tanggung jawab atau target kamu?', 'Action: langkah konkret yang kamu ambil (bagian terpanjang).', 'Result: hasilnya, sebaiknya terukur, dan apa yang kamu pelajari.'] },
      { h: 'Contoh singkat' },
      { p: 'Situation: Saat menjadi ketua panitia seminar, dua minggu sebelum acara pembicara utama membatalkan.' },
      { p: 'Task: Saya harus mencari pengganti tanpa mengubah jadwal.' },
      { p: 'Action: Saya menghubungi 5 alumni dan dosen, menyiapkan brief singkat, dan mengatur ulang promosi.' },
      { p: 'Result: Pembicara pengganti didapat dalam 4 hari dan peserta naik 20% dari target.' },
    ],
  },
  'cv-profesional': {
    productId: 'career', number: 2, minutes: 5,
    title: 'Panduan Membuat CV Profesional',
    summary: 'Struktur CV ATS-friendly yang gampang dibaca rekruter.',
    content: [
      { h: 'Urutan bagian' },
      { list: ['Nama & kontak', 'Ringkasan 2-3 kalimat', 'Pengalaman (terbaru dulu)', 'Pendidikan', 'Skill & sertifikat'] },
      { h: 'Tips ATS' },
      { list: ['Pakai font standar, tanpa tabel dan kolom ganda.', 'Masukkan kata kunci dari lowongan.', 'Simpan sebagai PDF dengan nama file rapi.'] },
    ],
  },
  'interview-online': {
    productId: 'career', number: 3, minutes: 3,
    title: 'Tips Interview Online',
    summary: 'Persiapan teknis dan sikap biar interview online lancar.',
    content: [
      { h: 'Sebelum mulai' },
      { list: ['Cek koneksi, kamera, dan mic 30 menit sebelumnya.', 'Latar belakang rapi dan cahaya dari depan.', 'Siapkan CV dan catatan di samping layar.'] },
    ],
  },
};

export const CAREER_GUIDE_IDS = ['cv-profesional', 'star-method', 'interview-online'];

/* ------------------------------------------------------------------ */
/* Career documents                                                    */
/* ------------------------------------------------------------------ */

export const DOC_CATEGORIES = [
  { id: 'cv-ats', label: 'CV ATS', description: 'Template CV ramah ATS dalam Bahasa Indonesia, Inggris, dan versi magang.' },
  { id: 'cover-letter', label: 'Cover Letter', description: 'Cover letter dan surat lamaran yang sopan dan meyakinkan.' },
  { id: 'email', label: 'Email Templates', description: 'Contoh body email lamaran kerja yang profesional.' },
  { id: 'portfolio', label: 'Portfolio', description: 'Template portfolio yang bisa langsung kamu edit.' },
  { id: 'tools', label: 'Career Tools', description: 'Tracker, checklist, dan to-do list persiapan kerja.' },
];

export const CAREER_DOCUMENTS = [
  { id: 'cv-id', category: 'cv-ats', title: 'CV ATS Bahasa Indonesia', description: 'Template CV satu halaman dengan struktur yang mudah dibaca sistem ATS dan rekruter.', format: 'DOCX', language: 'Indonesia', url: DRIVE.career },
  { id: 'tracker-sheet', category: 'tools', title: 'Job Application Tracker (Spreadsheet)', description: 'Versi spreadsheet untuk mencatat lamaran kerja secara offline.', format: 'XLSX', language: 'Indonesia', url: DRIVE.career },
  { id: 'cl-id', category: 'cover-letter', title: 'Cover Letter Bahasa Indonesia', description: 'Cover letter singkat dan meyakinkan untuk melengkapi CV.', format: 'DOCX', language: 'Indonesia', url: '' },
  { id: 'portfolio-pptx', category: 'portfolio', title: 'Template Portfolio PPTX', description: 'Template presentasi portfolio yang bisa diedit di PowerPoint atau Google Slides.', format: 'PPTX', language: 'ID + EN', url: DRIVE.career },
  { id: 'email-body', category: 'email', title: 'Body Email Lamaran Kerja (2 Bahasa)', description: 'Contoh isi email lamaran kerja yang sopan dan profesional, Indonesia dan Inggris.', format: 'DOCX', language: 'ID + EN', url: DRIVE.career },
  { id: 'cv-en', category: 'cv-ats', title: 'CV ATS Bahasa Inggris', description: 'ATS-friendly resume template for applying to multinational companies.', format: 'DOCX', language: 'English', url: DRIVE.career },
  { id: 'cl-en', category: 'cover-letter', title: 'Cover Letter Bahasa Inggris', description: 'Professional cover letter template in English.', format: 'DOCX', language: 'English', url: '' },
  { id: 'todo', category: 'tools', title: 'To Do List Keterima Kerja', description: 'Daftar langkah yang perlu dilakukan dari persiapan hingga diterima kerja.', format: 'PDF', language: 'Indonesia', url: DRIVE.career },
  { id: 'surat-formal', category: 'cover-letter', title: 'Surat Lamaran Kerja Formal', description: 'Format surat lamaran kerja resmi untuk instansi dan perusahaan.', format: 'DOCX', language: 'Indonesia', url: '' },
  { id: 'cv-magang', category: 'cv-ats', title: 'CV ATS Magang', description: 'Template CV untuk mahasiswa yang melamar program magang atau internship.', format: 'DOCX', language: 'Indonesia', url: DRIVE.career },
  { id: 'company-research', category: 'tools', title: 'Company Research Checklist', description: 'Checklist riset perusahaan sebelum melamar dan sebelum interview.', format: 'PDF', language: 'Indonesia', url: DRIVE.career },
];

export const INITIAL_USED_DOCS = ['tracker-sheet', 'cl-id', 'portfolio-pptx', 'email-body', 'cv-en', 'todo', 'cv-magang', 'company-research'];

/* ------------------------------------------------------------------ */
/* Interview                                                           */
/* ------------------------------------------------------------------ */

export const QUESTION_CATEGORIES = [
  { id: 'hr', label: 'HR Interview' },
  { id: 'user', label: 'User Interview' },
  { id: 'star', label: 'Behavioral (STAR)' },
  { id: 'fresh', label: 'Fresh Graduate' },
  { id: 'intern', label: 'Internship' },
  { id: 'sulit', label: 'Pertanyaan Sulit' },
];

const q = (id, category, question, answer, tip) => ({ id, category, question, answer, tip });

export const INTERVIEW_QUESTIONS = [
  q(1, 'star', 'Ceritakan saat Anda menghadapi konflik dengan rekan tim.', 'Situation: Dalam proyek kelompok, satu anggota sering terlambat mengirim bagian. Task: Saya bertanggung jawab memastikan laporan selesai tepat waktu. Action: Saya mengajaknya bicara empat mata, ternyata ia kesulitan di bagian analisis, lalu kami membagi ulang tugas. Result: Laporan selesai sehari lebih awal dan nilainya A.', 'Gunakan STAR. Fokus pada penyelesaian, jangan menyalahkan orang lain.'),
  q(2, 'hr', 'Ceritakan tentang diri Anda.', 'Saya lulusan Akuntansi yang terbiasa mengolah data di Excel. Selama magang di bagian finance, saya merapikan rekap pengeluaran bulanan sehingga waktu closing lebih cepat dua hari. Saya ingin mengembangkan kemampuan itu di posisi Admin Finance ini.', 'Pakai pola sekarang - dulu - nanti. Maksimal 1-2 menit.'),
  q(3, 'sulit', 'Mengapa Anda keluar dari pekerjaan sebelumnya?', 'Saya sudah belajar banyak di sana, dan sekarang saya mencari peran dengan tanggung jawab analisis yang lebih besar, seperti di posisi ini.', 'Tetap positif. Jangan menjelekkan kantor lama.'),
  q(4, 'user', 'Jelaskan pengalaman kerja atau proyek yang paling relevan dengan posisi ini.', 'Di proyek akhir, saya membuat dashboard penjualan dari 3.000 baris data memakai Pivot Table, dan hasilnya dipakai tim untuk rapat bulanan.', 'Sebutkan tools, skala data, dan dampaknya.'),
  q(5, 'fresh', 'Anda belum punya pengalaman kerja. Mengapa kami harus memilih Anda?', 'Saya cepat belajar dan sudah terbiasa dengan pekerjaan yang dibutuhkan lewat organisasi dan magang, misalnya mengelola keuangan himpunan selama setahun.', 'Angkat pengalaman organisasi, magang, atau proyek.'),
  q(6, 'intern', 'Mengapa Anda ingin magang di perusahaan ini?', 'Saya tertarik dengan cara perusahaan ini mengelola data pelanggan, dan saya ingin belajar langsung dari tim yang sudah berpengalaman.', 'Tunjukkan bahwa Anda sudah riset perusahaannya.'),
  q(7, 'hr', 'Apa kelebihan Anda?', 'Saya teliti dan rapi dalam mengolah data. Contohnya, saya menemukan selisih stok Rp2 juta saat rekap bulanan di tempat magang.', 'Satu kelebihan + satu bukti nyata.'),
  q(8, 'sulit', 'Mengapa ada jeda kosong di CV Anda?', 'Selama enam bulan itu saya mengambil kursus Excel dan akuntansi sambil membantu usaha keluarga.', 'Jujur, lalu tunjukkan apa yang Anda pelajari.'),
  q(9, 'user', 'Tools atau software apa yang Anda kuasai untuk pekerjaan ini?', 'Excel (VLOOKUP, Pivot, IF), Google Sheets, dan dasar-dasar Accurate.', 'Sebut level dan contoh penggunaannya.'),
  q(10, 'intern', 'Apa yang ingin Anda pelajari selama magang?', 'Saya ingin belajar proses closing bulanan dan cara tim membuat laporan untuk manajemen.', 'Spesifik dan relevan dengan divisi.'),
  q(11, 'star', 'Ceritakan saat Anda gagal dan apa yang Anda pelajari.', 'Saya pernah salah memasukkan rumus di laporan. Sejak itu saya selalu cek ulang dengan total kontrol sebelum mengirim.', 'Akui kesalahan, tekankan perbaikannya.'),
  q(12, 'fresh', 'Apa pencapaian terbesar Anda selama kuliah?', 'Menjadi bendahara acara dengan anggaran Rp50 juta dan menutup acara tanpa defisit.', 'Pakai angka biar terasa nyata.'),
  q(13, 'user', 'Bagaimana Anda memprioritaskan pekerjaan ketika banyak deadline?', 'Saya urutkan berdasarkan deadline dan dampak, lalu konfirmasi prioritas ke atasan bila ada yang bentrok.', 'Sebut metode yang Anda pakai.'),
  q(14, 'sulit', 'Apakah Anda sedang melamar di perusahaan lain?', 'Ya, saya sedang dalam beberapa proses, tapi posisi ini yang paling sesuai dengan tujuan saya.', 'Jujur tanpa membuka detail.'),
  q(15, 'star', 'Ceritakan saat Anda bekerja di bawah tekanan.', 'Saat audit mendadak, saya menyiapkan 3 bulan dokumen dalam dua hari dengan membuat daftar periksa dan membagi tugas.', 'Tunjukkan cara Anda tetap tenang dan terstruktur.'),
  q(16, 'intern', 'Bagaimana Anda membagi waktu antara kuliah dan magang?', 'Saya menyusun jadwal mingguan dan menyelesaikan tugas kuliah di malam hari.', 'Tunjukkan Anda bisa diandalkan.'),
  q(17, 'hr', 'Apa kekurangan Anda?', 'Saya kadang terlalu detail sehingga lama di satu tugas. Sekarang saya memakai batas waktu per tugas.', 'Sebut kekurangan nyata + usaha perbaikan.'),
  q(18, 'fresh', 'Mengapa IPK Anda tidak terlalu tinggi?', 'Saya aktif di organisasi dan kerja paruh waktu, yang memberi saya pengalaman praktis yang relevan.', 'Jangan defensif, alihkan ke nilai tambah.'),
  q(19, 'star', 'Ceritakan saat Anda menunjukkan kepemimpinan.', 'Saya memimpin 8 orang menyiapkan bazar dan mencapai omzet 150% dari target.', 'Fokus pada tindakan Anda sendiri.'),
  q(20, 'intern', 'Kontribusi apa yang bisa Anda berikan sebagai anak magang?', 'Saya bisa membantu merapikan data dan membuat laporan sederhana di Excel sejak minggu pertama.', 'Tawarkan skill yang langsung terpakai.'),
  q(21, 'fresh', 'Apa yang Anda ketahui tentang posisi ini?', 'Posisi ini mengelola administrasi keuangan harian, rekap transaksi, dan laporan bulanan.', 'Baca ulang deskripsi lowongan sebelum interview.'),
  q(22, 'user', 'Apa yang akan Anda lakukan di 90 hari pertama?', 'Bulan pertama memahami proses, bulan kedua membantu penuh, bulan ketiga mengusulkan perbaikan kecil.', 'Rencana bertahap terdengar matang.'),
  q(23, 'sulit', 'Bagaimana jika Anda tidak setuju dengan keputusan atasan?', 'Saya sampaikan pendapat secara pribadi dengan data, lalu tetap menjalankan keputusan akhir.', 'Tunjukkan profesional dan bisa kerja sama.'),
  q(24, 'hr', 'Mengapa Anda tertarik bekerja di perusahaan kami?', 'Perusahaan ini berkembang cepat di bidang yang saya minati dan punya budaya belajar yang kuat.', 'Kaitkan dengan riset perusahaan.'),
  q(25, 'star', 'Ceritakan saat Anda harus belajar hal baru dengan cepat.', 'Saya belajar Pivot Table dalam dua hari untuk menyiapkan laporan rapat, lalu mengajarkannya ke tim.', 'Sebut cara belajar dan hasilnya.'),
  q(26, 'fresh', 'Apakah Anda bersedia ditempatkan di luar kota?', 'Bersedia, saya melihatnya sebagai kesempatan berkembang.', 'Jawab jujur sesuai kondisi Anda.'),
  q(27, 'user', 'Bagaimana Anda memastikan hasil kerja Anda akurat?', 'Saya selalu cek silang dengan total kontrol dan meminta rekan meninjau bila datanya besar.', 'Sebut langkah konkret.'),
  q(28, 'hr', 'Di mana Anda melihat diri Anda 5 tahun lagi?', 'Saya ingin menjadi analis keuangan yang dipercaya memegang laporan untuk manajemen.', 'Selaras dengan jenjang karier di perusahaan.'),
  q(29, 'user', 'Apa pertanyaan Anda untuk kami?', 'Seperti apa ukuran sukses di posisi ini dalam tiga bulan pertama?', 'Selalu siapkan 2-3 pertanyaan.'),
  q(30, 'hr', 'Berapa gaji yang Anda harapkan?', 'Berdasarkan riset saya untuk posisi ini, kisarannya Rp5-6 juta, dan saya terbuka untuk diskusi.', 'Riset dulu kisaran pasar.'),
  q(31, 'hr', 'Kapan Anda bisa mulai bekerja?', 'Saya bisa mulai dua minggu setelah penawaran diterima.', 'Jawab jelas dan realistis.'),
  q(32, 'hr', 'Mengapa kami harus menerima Anda?', 'Saya punya skill Excel yang dibutuhkan, terbiasa dengan data keuangan, dan cepat belajar.', 'Rangkum 2-3 alasan terkuat Anda.'),
];

export const INITIAL_LEARNED_QUESTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

export const STAR_STEPS = [
  { letter: 'S', title: 'Situation', text: 'Ceritain dulu situasinya, singkat dan jelas aja.' },
  { letter: 'T', title: 'Task', text: 'Apa tugas, target, atau tantangan yang kamu pegang waktu itu?' },
  { letter: 'A', title: 'Action', text: 'Apa aja yang KAMU lakuin? Ini bagian yang paling panjang.' },
  { letter: 'R', title: 'Result', text: 'Tutup dengan hasilnya (pakai angka kalau bisa) dan pelajaran yang kamu dapet.' },
];

export const INTERVIEW_TIPS = [
  'Sampaikan poin utamanya dulu, baru kasih contoh.',
  'Satu jawaban cukup 1 sampai 2 menit, nggak usah muter-muter.',
  'Pakai angka biar dampaknya kelihatan (%, jumlah, waktu).',
  'Kalau nggak tahu, jujur aja, terus tunjukin cara mikirmu.',
  'Jangan jelek-jelekin kampus, kantor, atau atasan lama.',
  'Siapin 2 sampai 3 pertanyaan buat pewawancara.',
];

/* ------------------------------------------------------------------ */
/* Career checklist                                                    */
/* ------------------------------------------------------------------ */

export const CHECKLIST_GROUPS = [
  {
    id: 'dokumen', title: 'Dokumen Lamaran',
    items: [
      { id: 'd1', label: 'CV ATS Bahasa Indonesia sudah final' },
      { id: 'd2', label: 'CV ATS Bahasa Inggris sudah final' },
      { id: 'd3', label: 'Cover letter disesuaikan dengan posisi' },
      { id: 'd4', label: 'Portfolio berisi 3 sampai 5 proyek terbaik' },
      { id: 'd5', label: 'Template body email lamaran siap dipakai' },
      { id: 'd6', label: 'Semua dokumen disimpan dalam PDF dengan nama file rapi' },
    ],
  },
  {
    id: 'profil', title: 'Profil Profesional',
    items: [
      { id: 'p1', label: 'Profil LinkedIn lengkap dan foto profesional' },
      { id: 'p2', label: 'Memakai alamat email yang profesional' },
      { id: 'p3', label: 'Media sosial pribadi sudah dirapikan' },
    ],
  },
  {
    id: 'sebelum', title: 'Sebelum Interview',
    items: [
      { id: 's1', label: 'Riset perusahaan: produk, nilai, berita terbaru' },
      { id: 's2', label: 'Membaca ulang deskripsi pekerjaan' },
      { id: 's3', label: 'Menyiapkan 3 cerita pengalaman dengan metode STAR' },
      { id: 's4', label: 'Menyiapkan 2 sampai 3 pertanyaan untuk pewawancara' },
      { id: 's5', label: 'Pakaian dan perlengkapan sudah disiapkan' },
      { id: 's6', label: 'Cek koneksi, kamera, dan mic untuk interview online' },
    ],
  },
  {
    id: 'sesudah', title: 'Sesudah Interview',
    items: [
      { id: 'a1', label: 'Mengirim email terima kasih dalam 24 jam' },
      { id: 'a2', label: 'Mencatat pertanyaan dan hasil di Job Tracker' },
      { id: 'a3', label: 'Follow up jika belum ada kabar setelah 1 sampai 2 minggu' },
    ],
  },
];

export const INITIAL_CHECKED = ['d1', 'd2', 'd3', 'd5', 'p1', 'p2', 's1', 's2', 's3', 's4', 's6'];

/* ------------------------------------------------------------------ */
/* Job tracker                                                         */
/* ------------------------------------------------------------------ */

export const APPLICATION_STATUSES = ['Wishlist', 'Applied', 'Under Review', 'Interview', 'Accepted', 'Rejected'];

export const INITIAL_APPLICATIONS = [
  { id: 'a1', company: 'PT Maju Jaya Abadi', position: 'Admin Finance', appliedAt: '2026-12-02', source: 'LinkedIn', status: 'Interview', interviewAt: '2026-12-07T10:06', notes: 'Interview user dengan Bu Sari, bawa portfolio.' },
  { id: 'a2', company: 'Bank Nusantara', position: 'Management Trainee', appliedAt: '2026-11-29', source: 'Website Perusahaan', status: 'Interview', interviewAt: '2026-12-09T10:06', notes: 'Tahap 2: interview HR online via Zoom.' },
  { id: 'a3', company: 'Tokopedia', position: 'Data Analyst Intern', appliedAt: '2026-11-26', source: 'Glints', status: 'Under Review', interviewAt: '', notes: '' },
  { id: 'a4', company: 'PT Sinar Mas', position: 'Accounting Staff', appliedAt: '2026-11-23', source: 'JobStreet', status: 'Applied', interviewAt: '', notes: 'Follow up minggu depan.' },
  { id: 'a5', company: 'Kopi Kenangan', position: 'Marketing Associate', appliedAt: '2026-11-20', source: 'Instagram', status: 'Accepted', interviewAt: '', notes: 'Offering diterima!' },
  { id: 'a6', company: 'Unilever Indonesia', position: 'Supply Chain Intern', appliedAt: '2026-11-17', source: 'Kalibrr', status: 'Rejected', interviewAt: '', notes: '' },
  { id: 'a7', company: 'Gojek', position: 'Business Analyst', appliedAt: '2026-11-14', source: 'Referral', status: 'Wishlist', interviewAt: '', notes: 'Tunggu lowongan dibuka lagi bulan depan.' },
  { id: 'a8', company: 'PT Astra International', position: 'HR Generalist', appliedAt: '2026-11-11', source: 'Job Fair', status: 'Applied', interviewAt: '', notes: '' },
];

/* ------------------------------------------------------------------ */
/* Activity & payments                                                 */
/* ------------------------------------------------------------------ */

export const MEMBER_ACTIVITY = [
  { text: 'Menyelesaikan materi: STAR Method Guide', time: '1 jam lalu' },
  { text: 'Mengunduh file: CV ATS Bahasa Indonesia', time: '5 jam lalu' },
  { text: 'Menambah lamaran: Admin Finance di PT Maju Jaya Abadi', time: '12 jam lalu' },
  { text: 'Login', time: '1 hari lalu' },
  { text: 'Membuka template: Template Portfolio PPTX', time: '3 hari lalu' },
];

export const MEMBER_PAYMENTS = [
  { id: 'ord-1', productId: 'excel', amount: 59000, date: '30 Nov 2026, 10.06', method: 'QRIS', status: 'paid' },
  { id: 'ord-2', productId: 'career', amount: 39000, date: '15 Nov 2026, 10.06', method: 'BCA', status: 'paid' },
  { id: 'ord-3', productId: 'accounting', amount: 49000, date: '4 Des 2026, 07.42', method: '', status: 'pending' },
];

export const PAYMENT_STATUS = {
  paid: { label: 'Lunas', className: 'bg-emerald-50 text-emerald-700' },
  pending: { label: 'Menunggu bayar', className: 'bg-amber-50 text-amber-700' },
  expired: { label: 'Kedaluwarsa', className: 'bg-slate-100 text-slate-600' },
};

/* ------------------------------------------------------------------ */
/* Admin                                                               */
/* ------------------------------------------------------------------ */

export const ADMIN_USERS = [
  { id: 'u1', name: 'Nadia Putri', email: 'nadia@contoh.com', role: 'member', products: ['excel', 'career'], lastActive: '3 menit lalu', active: true, joinedAt: '14 Nov 2026' },
  { id: 'u2', name: 'Admin Eduwikan', email: 'admin@eduwikan.id', role: 'admin', products: [], lastActive: '3 menit lalu', active: true, joinedAt: '5 Okt 2026', isSelf: true },
  { id: 'u3', name: 'Rizky Pratama', email: 'rizky@contoh.com', role: 'member', products: ['excel', 'accounting'], lastActive: '12 jam lalu', active: true, joinedAt: '3 Des 2026' },
  { id: 'u4', name: 'Salsabila Aulia', email: 'salsa@contoh.com', role: 'member', products: [], lastActive: '1 hari lalu', active: true, joinedAt: '2 Des 2026' },
  { id: 'u5', name: 'Bima Saputra', email: 'bima@contoh.com', role: 'member', products: ['career'], lastActive: '3 hari lalu', active: true, joinedAt: '29 Nov 2026' },
  { id: 'u6', name: 'Citra Lestari', email: 'citra@contoh.com', role: 'member', products: [], lastActive: '20 hari lalu', active: true, joinedAt: '25 Okt 2026' },
  { id: 'u7', name: 'Dimas Ardiansyah', email: 'dimas@contoh.com', role: 'member', products: [], lastActive: '6 hari lalu', active: false, joinedAt: '22 Nov 2026' },
];

export const ADMIN_ORDERS = [
  { id: 'ord-1', date: '30 Nov 2026, 10.06', buyer: 'Nadia Putri', ref: 'a1b2c3d4', productId: 'excel', amount: 59000, method: 'QRIS', status: 'paid' },
  { id: 'ord-2', date: '15 Nov 2026, 10.06', buyer: 'Nadia Putri', ref: 'e5f6a7b8', productId: 'career', amount: 39000, method: 'BCA', status: 'paid' },
  { id: 'ord-3', date: '4 Des 2026, 07.42', buyer: 'Nadia Putri', ref: 'c9d0e1f2', productId: 'accounting', amount: 49000, method: '-', status: 'pending' },
  { id: 'ord-4', date: '3 Des 2026, 10.06', buyer: 'Rizky Pratama', ref: 'a3b4c5d6', productId: 'excel', amount: 59000, method: 'DANA', status: 'paid' },
  { id: 'ord-5', date: '3 Des 2026, 10.06', buyer: 'Rizky Pratama', ref: 'e7f8a9b0', productId: 'accounting', amount: 49000, method: 'MANDIRI', status: 'paid' },
  { id: 'ord-6', date: '2 Des 2026, 10.06', buyer: 'Salsabila Aulia', ref: 'c1d2e3f4', productId: 'career', amount: 39000, method: '-', status: 'expired' },
];

export const ADMIN_ACTIVITY = [
  { time: '4 Des 2026, 08.54', user: 'Nadia Putri', type: 'materi', action: 'Menyelesaikan materi', detail: 'STAR Method Guide', ago: '1 jam lalu' },
  { time: '4 Des 2026, 05.18', user: 'Nadia Putri', type: 'download', action: 'Mengunduh dokumen', detail: 'CV ATS Bahasa Indonesia', ago: '5 jam lalu' },
  { time: '3 Des 2026, 22.06', user: 'Nadia Putri', type: 'data', action: 'Menambah lamaran', detail: 'Admin Finance di PT Maju Jaya Abadi', ago: '12 jam lalu' },
  { time: '3 Des 2026, 19.42', user: 'Rizky Pratama', type: 'login', action: 'Login', detail: '', ago: '14 jam lalu' },
  { time: '3 Des 2026, 14.54', user: 'Admin Eduwikan', type: 'admin', action: 'Admin mengubah membership', detail: 'Aktivasi akses bima@contoh.com', ago: '19 jam lalu' },
  { time: '3 Des 2026, 10.06', user: 'Nadia Putri', type: 'login', action: 'Login', detail: '', ago: '1 hari lalu' },
  { time: '2 Des 2026, 10.06', user: 'Salsabila Aulia', type: 'pembelian', action: 'Akun dibuat otomatis setelah pembelian', detail: '', ago: '2 hari lalu' },
  { time: '1 Des 2026, 22.06', user: 'Nadia Putri', type: 'download', action: 'Membuka template', detail: 'Template Portfolio PPTX', ago: '3 hari lalu' },
];

export const ACTIVITY_TYPES = [
  { id: 'login', label: 'Login' },
  { id: 'download', label: 'Download' },
  { id: 'pembelian', label: 'Pembelian' },
  { id: 'materi', label: 'Materi' },
  { id: 'data', label: 'Perubahan data' },
  { id: 'admin', label: 'Aksi admin' },
];
