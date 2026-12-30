export const ADMIN_WHATSAPP = '6285182402358';
export const WHATSAPP_DISPLAY = '0851-8240-2358';
export const CONTACT_EMAIL = 'halo@eduwikan.id';
export const INSTAGRAM_URL = 'https://instagram.com/eduwikan.id';
export const TIKTOK_URL = 'https://tiktok.com/@eduwikan.id';

export function formatRupiah(n) {
  return `Rp${new Intl.NumberFormat('id-ID').format(n)}`;
}
export const QUESTION_CATEGORIES = [
  { id: 'hr', label: 'HR Interview' },
  { id: 'user', label: 'User Interview' },
  { id: 'star', label: 'Behavioral (STAR)' },
  { id: 'fresh', label: 'Fresh Graduate' },
  { id: 'intern', label: 'Internship' },
  { id: 'sulit', label: 'Pertanyaan Sulit' },
];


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
export const APPLICATION_STATUSES = ['Wishlist', 'Applied', 'Under Review', 'Interview', 'Accepted', 'Rejected'];
export const PAYMENT_STATUS = {
  failed: {label:'Gagal',className:'bg-red-50 text-red-700'},
  refunded: {label:'Dikembalikan',className:'bg-slate-50 text-slate-600'},
  paid: { label: 'Lunas', className: 'bg-emerald-50 text-emerald-700' },
  pending: { label: 'Menunggu bayar', className: 'bg-amber-50 text-amber-700' },
  expired: { label: 'Kedaluwarsa', className: 'bg-slate-100 text-slate-600' },
};
export const ACTIVITY_TYPES = [
  { id: 'login', label: 'Login' },
  { id: 'download', label: 'Download' },
  { id: 'pembelian', label: 'Pembelian' },
  { id: 'materi', label: 'Materi' },
  { id: 'data', label: 'Perubahan data' },
  { id: 'admin', label: 'Aksi admin' },
];

export const MAYAR_AFFILIATE_INVITE_URL = 'https://web.mayar.id/sign-in/referral/N3XY1AJ';
export const MAYAR_DASHBOARD_URL = 'https://web.mayar.id';

/** "Budi Sentosa Jaya" -> "BUDISJ" */
export function generateReferralCode(fullName) {
  const words = (fullName || '').toUpperCase().replace(/[^A-Z\s]/g, '').split(/\s+/).filter(Boolean);
  if (words.length < 2) return (words[0] || '').slice(0, 8);
  return (words[0].slice(0, 5) + words.slice(1).map((w) => w[0]).join('')).slice(0, 10);
}
