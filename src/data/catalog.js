// ============================================================================
// KATALOG EDUWIKAN: PRODUK + FILE AKSES (data awal / seed)
// ============================================================================
// File Akses = isi yang bisa dibuka member. Dibuat admin di menu "File Akses".
// Produk     = yang dijual. Tiap produk memilih File Akses mana saja yang
//              didapat pembelinya (accessIds).
//
// Data awal untuk seed Prisma.
// ============================================================================

export const ACCESS_TYPES = {
  video: { label: 'Video Course', short: 'Video' },
  quiz: { label: 'Kuis Bersertifikat', short: 'Kuis' },
  interactive: { label: 'Materi Interaktif', short: 'Materi' },
  pdf: { label: 'PDF', short: 'PDF' },
  template: { label: 'Template Sheet', short: 'Template' },
  career: { label: 'Career Tools', short: 'Bawaan' },
};

/** Built-in access: Job Tracker, Checklist, Interview Prep (pages in the app). */
export const CAREER_TOOLS_ID = 'career-tools';
export const CAREER_TOOLS = {
  id: CAREER_TOOLS_ID,
  type: 'career',
  builtIn: true,
  title: 'Career Tools',
  description: 'Job Application Tracker, Career Checklist, Interview Preparation, dan 32 contoh pertanyaan interview beserta jawabannya.',
};

const videos = (prefix, titles) => titles.map((title, i) => ({ id: `${prefix}-${i + 1}`, title, url: '' }));

/*
 * Access item shapes
 *   video    : { videos: [{ id, title, url }] }                url = link YouTube Unlisted
 *   pdf      : { pdf: { fileId, name, size } | null }           file disimpan terpisah (Supabase Storage privat)
 *   template : { sheetUrl, tutorial: { kind: 'none'|'video'|'pdf', url, pdf } }
 */
export const SEED_ACCESS = [
  { id: 'a-video-rumus', type: 'video', title: 'Video Excel Rumus dari 0', description: 'Nonton dan praktik rumus Excel dari yang paling dasar.',
    videos: videos('v-rumus', ['Kenalan Sama Excel & Rumus Pertama', 'SUM, AVERAGE, COUNT', 'IF dan Logika Sederhana', 'VLOOKUP & XLOOKUP']) },
  { id: 'a-video-tes', type: 'video', title: 'Video Pembahasan Tes Excel Admin', description: 'Pembahasan soal tes Excel yang sering keluar pas rekrutmen admin.',
    videos: videos('v-tes', ['Pembahasan Soal Tes Excel Admin Part 1', 'Pembahasan Soal Tes Excel Admin Part 2']) },
  { id: 'a-modul-excel', type: 'pdf', title: 'Modul Excel', description: 'Belajar Excel pelan-pelan, dari kenalan sama sel sampai Pivot Table.', pdf: null },
  { id: 'a-modul-admin', type: 'pdf', title: 'Modul Admin', description: 'Praktik kerjaan admin kantor pakai Excel: absensi, stok, laporan.', pdf: null },
  { id: 'a-latihan-excel', type: 'template', title: 'File Latihan Modul 1-6', description: 'Satu file berisi sheet latihan buat tiap modul.', sheetUrl: '', tutorial: { kind: 'none', url: '', pdf: null } },
  { id: 'a-tpl-absensi', type: 'template', title: 'Template Rekap Absensi Karyawan', description: 'Rekap hadir, izin, sakit, dan cuti per bulan, totalnya otomatis.', sheetUrl: '', tutorial: { kind: 'none', url: '', pdf: null } },
  { id: 'a-tpl-stok', type: 'template', title: 'Template Data Stok Barang', description: 'Catat barang masuk dan keluar, sisa stok langsung kehitung.', sheetUrl: '', tutorial: { kind: 'none', url: '', pdf: null } },

  { id: 'a-modul-akt-jasa', type: 'pdf', title: 'Modul Akuntansi Jasa', description: 'Siklus akuntansi perusahaan jasa dari jurnal sampai laporan.', pdf: null },
  { id: 'a-modul-akt-dagang', type: 'pdf', title: 'Modul Akuntansi Dagang', description: 'Pembelian, penjualan, persediaan, dan HPP perusahaan dagang.', pdf: null },
  { id: 'a-modul-akt-manufaktur', type: 'pdf', title: 'Modul Akuntansi Manufaktur', description: 'Biaya bahan baku, tenaga kerja, overhead, dan harga pokok produksi.', pdf: null },
  { id: 'a-latihan-jurnal', type: 'template', title: 'Soal & Pembahasan Jurnal Akuntansi', description: 'Latihan jurnal jasa, dagang, dan manufaktur lengkap dengan pembahasannya.', sheetUrl: '', tutorial: { kind: 'none', url: '', pdf: null } },
  { id: 'a-tpl-laporan', type: 'template', title: 'Template Laporan Keuangan & UMKM', description: 'Jurnal umum, laba rugi, dan arus kas yang udah otomatis.', sheetUrl: '', tutorial: { kind: 'none', url: '', pdf: null } },

  { id: 'a-cv-ats', type: 'template', title: 'Template CV ATS', description: 'CV satu halaman yang mudah dibaca sistem ATS dan rekruter.', sheetUrl: '', tutorial: { kind: 'none', url: '', pdf: null } },
  { id: 'a-cover-letter', type: 'template', title: 'Cover Letter & Body Email Lamaran', description: 'Cover letter dan contoh email lamaran, Indonesia dan Inggris.', sheetUrl: '', tutorial: { kind: 'none', url: '', pdf: null } },
  { id: 'a-portfolio', type: 'template', title: 'Template Portfolio', description: 'Template presentasi portfolio yang bisa langsung kamu edit.', sheetUrl: '', tutorial: { kind: 'none', url: '', pdf: null } },
  CAREER_TOOLS,
];

export const SEED_PRODUCTS = [
  {
    id: 'excel',
    short: 'Excel',
    emoji: '📊',
    brand: 'Eduwikan Excel',
    title: 'Excel & Template Admin',
    tagline: 'Dari nol sampai pede ngolah data.',
    description: 'Modul step-by-step, studi kasus kerjaan admin beneran, plus tips shortcut biar kerja makin cepet.',
    price: 59000,
    sellOnline: true,
    mayarUrl: 'https://dewimalini.myr.id/pl/FileExceldari0',
    features: ['Modul Excel & Modul Admin', 'Video Excel rumus dari 0', 'Video pembahasan tes Excel admin', 'Template Admin siap pakai'],
    accessIds: ['a-modul-excel', 'a-modul-admin', 'a-video-rumus', 'a-video-tes', 'a-latihan-excel', 'a-tpl-absensi', 'a-tpl-stok'],
  },
  {
    id: 'accounting',
    short: 'Accounting',
    emoji: '🧾',
    brand: 'Eduwikan Accounting',
    title: 'Accounting & Template Laporan Keuangan',
    tagline: 'Laporan keuangan rapi tanpa ribet.',
    description: 'Template jurnal sampai laporan keuangan yang udah otomatis. Cocok buat UMKM, freelancer, dan bisnis kecil.',
    price: 49000,
    sellOnline: true,
    mayarUrl: 'https://dewimalini.myr.id/pl/all-in-template-laporan-keuangan-dan-bisnis-siap-pakai',
    features: ['Modul akuntansi jasa, dagang & manufaktur', 'Soal latihan jurnal + pembahasan', 'Template laporan keuangan & UMKM', 'Rumus udah jadi, tinggal isi'],
    accessIds: ['a-modul-akt-jasa', 'a-modul-akt-dagang', 'a-modul-akt-manufaktur', 'a-latihan-jurnal', 'a-tpl-laporan'],
  },
  {
    id: 'career',
    short: 'Career',
    emoji: '🚀',
    brand: 'Eduwikan Career',
    title: 'Berkas Lengkap Career',
    tagline: 'Siap lamar kerja, siap interview.',
    description: 'Template CV ATS, cover letter, email lamaran, contekan jawaban interview, dan Job Tracker.',
    price: 39000,
    sellOnline: true,
    mayarUrl: 'https://dewimalini.myr.id/pl/berkas-lengkap-template-portofolio-cv-surat-lamaran-kerja-body-email-contekan-wawancara-kerja',
    features: ['Template CV ATS & portfolio', 'Cover letter + body email lamaran', 'Contekan jawaban interview', 'Job Tracker & Career Checklist'],
    accessIds: ['a-cv-ats', 'a-cover-letter', 'a-portfolio', CAREER_TOOLS_ID],
  },
];

/** Short label for an access item's size, e.g. "4 video", "PDF", "Template + tutorial". */
export function accessMeta(item) {
  if (item.type === 'video') return `${item.videos.length} video`;
  if (item.type === 'quiz') return (item.count || item.questions?.length) + ' soal';
  if (item.type === 'interactive') return 'Materi Interaktif';
  if (item.type === 'pdf') return item.pdf ? 'PDF' : 'PDF · belum diunggah';
  if (item.type === 'template') return item.tutorial?.kind && item.tutorial.kind !== 'none' ? 'Template + tutorial' : 'Template';
  return 'Fitur bawaan';
}
