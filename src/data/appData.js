// Dummy data for the Eduwikan app (member dashboard, admin panel).
// Products and access files live in src/data/catalog.js.
// Shapes mirror what the real backend should return, so swapping to live data
// only means replacing these constants with API calls.

export const ADMIN_WHATSAPP = '6285182402358';
export const WHATSAPP_DISPLAY = '0851-8240-2358';
export const CONTACT_EMAIL = 'halo@eduwikan.id';
export const INSTAGRAM_URL = 'https://instagram.com/eduwikan.id';
export const TIKTOK_URL = 'https://tiktok.com/@eduwikan.id';

export function formatRupiah(n) {
  return `Rp${new Intl.NumberFormat('id-ID').format(n)}`;
}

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
};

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
  { id: 'ord-1', date: '30 Nov 2026, 10.06', buyer: 'Nadia Putri', buyerEmail: 'nadia@contoh.com', ref: 'a1b2c3d4', productId: 'excel', amount: 59000, method: 'QRIS', status: 'paid' },
  { id: 'ord-2', date: '15 Nov 2026, 10.06', buyer: 'Nadia Putri', buyerEmail: 'nadia@contoh.com', ref: 'e5f6a7b8', productId: 'career', amount: 39000, method: 'BCA', status: 'paid' },
  { id: 'ord-3', date: '4 Des 2026, 07.42', buyer: 'Nadia Putri', buyerEmail: 'nadia@contoh.com', ref: 'c9d0e1f2', productId: 'accounting', amount: 49000, method: '-', status: 'pending' },
  { id: 'ord-4', date: '3 Des 2026, 10.06', buyer: 'Rizky Pratama', buyerEmail: 'rizky@contoh.com', ref: 'a3b4c5d6', productId: 'excel', amount: 59000, method: 'DANA', status: 'paid' },
  { id: 'ord-5', date: '3 Des 2026, 10.06', buyer: 'Rizky Pratama', buyerEmail: 'rizky@contoh.com', ref: 'e7f8a9b0', productId: 'accounting', amount: 49000, method: 'MANDIRI', status: 'paid' },
  { id: 'ord-6', date: '2 Des 2026, 10.06', buyer: 'Salsabila Aulia', buyerEmail: 'salsa@contoh.com', ref: 'c1d2e3f4', productId: 'career', amount: 39000, method: '-', status: 'expired' },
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

/* ------------------------------------------------------------------ */
/* Affiliate (Mayar partner program)                                   */
/* ------------------------------------------------------------------ */

export const MAYAR_AFFILIATE_INVITE_URL = 'https://web.mayar.id/sign-in/referral/UYJ3Jne';
export const MAYAR_DASHBOARD_URL = 'https://web.mayar.id';

export const SAMPLE_AFFILIATES = [
  { id: 'aff-budi', name: 'Budi Sentosa Jaya', email: 'budi.sj@gmail.com', whatsapp: '081234567890', referralCode: 'BUDISJ', status: 'approved' },
  { id: 'aff-sinta', name: 'Sinta Maharani', email: 'sinta.maharani@gmail.com', whatsapp: '081398765432', referralCode: 'SINTAM', status: 'approved' },
];

export const RESERVED_REFERRAL_CODES = ['EDUWIKAN', 'ADMIN', 'PROMO'];

/** "Budi Sentosa Jaya" -> "BUDISJ" */
export function generateReferralCode(fullName) {
  const words = (fullName || '').trim().toUpperCase().replace(/[^A-Z\s]/g, '').split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'EDUWIKAN';
  if (words.length === 1) return words[0].slice(0, 8);
  return `${words[0].slice(0, 5)}${words.slice(1).map((w) => w[0]).join('')}`.slice(0, 10);
}
