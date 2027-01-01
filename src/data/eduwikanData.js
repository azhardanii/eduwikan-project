import { assetUrl } from '../utils/assetUrl';

/** The bundle has no checkout of its own, so the admin handles it on WhatsApp. */
export const BUNDLE = {
  href: 'https://wa.me/6285182402358?text=Halo%20Admin%20Eduwikan%2C%20saya%20mau%20pesan%20Paket%20Bundling%20Semua%20Produk%20Eduwikan.id',
};

export const TESTIMONIALS = [
  {
    id: 'rani',
    name: 'Rani',
    role: 'Staff Admin, Jakarta',
    product: 'Belajar Excel dari 0',
    quote:
      'Aku tipe yang takut duluan sama Excel. Ternyata penjelasannya pelan-pelan banget, contohnya juga mirip kerjaanku sehari-hari. Sekarang bikin rekap nggak perlu nanya teman terus.',
    image: assetUrl('images/testimonial-1.png'),
  },
  {
    id: 'dika',
    name: 'Dika',
    role: 'Pemilik Kedai Kopi, Bandung',
    product: 'Template Keuangan & Bisnis',
    quote:
      'Selama ini catatan keuangan kedai cuma di notes HP. Pakai templatenya langsung kelihatan mana yang bocor. Tinggal isi, rumusnya udah jalan sendiri.',
    image: assetUrl('images/testimonial-2.png'),
  },
  {
    id: 'maya',
    name: 'Maya',
    role: 'Fresh Graduate, Yogyakarta',
    product: 'CV & Persiapan Karier',
    quote:
      'CV lamaku asal jadi dan jarang dipanggil. Setelah pakai template dan contekan wawancaranya, dalam seminggu dipanggil interview tiga perusahaan. Nggak nyangka sejauh itu bedanya.',
    image: assetUrl('images/testimonial-3.png'),
  },
];

export const EXTRA_TESTIMONIALS = [
  {
    id: 'fajar',
    name: 'Bang Fajar',
    role: 'Freelance Desainer, Surabaya',
    product: 'Template Keuangan & Bisnis',
    quote:
      'Buat freelancer yang nggak paham akuntansi kayak aku, ini ngebantu banget. Invoice, pemasukan, pengeluaran semua ke-track. Pas laporan pajak nggak panik lagi.',
  },
  {
    id: 'sinta',
    name: 'Sinta',
    role: 'Karyawan Swasta, Bekasi',
    product: 'Belajar Excel dari 0',
    quote:
      'Belinya iseng karena terjangkau, ternyata isinya niat. VLOOKUP yang dari dulu bikin pusing akhirnya ngerti juga. Videonya bisa diulang-ulang sesuai ritme belajarku.',
  },
  {
    id: 'rizky',
    name: 'Rizky',
    role: 'Jobseeker, Medan',
    product: 'CV & Persiapan Karier',
    quote:
      'Yang paling kepake justru body email sama contekan wawancaranya. Jadi tahu cara nulis lamaran yang sopan tapi nggak kaku. Recommended buat yang aktif melamar.',
  },
];

export const LEARNING_STAGES = [
  { label: 'Dasar', height: '34%', active: false },
  { label: 'Fungsi', height: '48%', active: false },
  { label: 'Olah Data', height: '62%', active: false },
  { label: 'Laporan', height: '78%', active: false },
  { label: 'Siap Kerja', height: '94%', active: true, badge: 'Praktis' },
];

export const CONTACTS = [
  {
    label: 'WhatsApp',
    value: '+62 851-8240-2358',
    desc: 'Konsultasi produk cepat di jam kerja.',
    href: 'https://wa.me/6285182402358',
  },
  {
    label: 'Email',
    value: 'halo@eduwikan.id',
    desc: 'Untuk kerja sama atau pertanyaan detail.',
    href: 'mailto:halo@eduwikan.id',
  },
  {
    label: 'Instagram',
    value: '@eduwikan.id',
    desc: 'Tips Excel, keuangan, dan karier tiap minggu.',
    href: 'https://instagram.com/eduwikan.id',
  },
  {
    label: 'TikTok',
    value: '@eduwikan.id',
    desc: 'Konten singkat, padat, langsung praktik.',
    href: 'https://tiktok.com/@eduwikan.id',
  },
];
