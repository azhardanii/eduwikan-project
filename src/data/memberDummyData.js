import { assetUrl } from '../utils/assetUrl';

export const DUMMY_MEMBER = {
  name: 'Rani Kusuma',
  email: 'eduwikan@gmail.com',
  avatar: assetUrl('images/testimonial-1.png'),
  unlockedProductIds: ['excel-dari-0', 'template-keuangan'],
};

export const PRODUCT_DRIVE_LINKS = {
  'excel-dari-0': 'https://drive.google.com/drive/folders/eduwikan-excel-dari-0',
  'template-keuangan': 'https://drive.google.com/drive/folders/eduwikan-template-keuangan',
  'cv-karier': 'https://drive.google.com/drive/folders/eduwikan-cv-karier',
  'bundling-all-in': 'https://drive.google.com/drive/folders/eduwikan-bundling-all-in',
};

export const PRODUCT_IMAGES = {
  'excel-dari-0': assetUrl('images/feature-workspace.png'),
  'template-keuangan': assetUrl('images/hero-learner.png'),
  'cv-karier': assetUrl('images/testimonial-3.png'),
  'bundling-all-in': assetUrl('images/bento-student.png'),
};

// Dummy data mimicking Mayar payment.success webhook payloads stored in Firestore
export const DUMMY_TRANSACTIONS = [
  {
    id: 'MYR-TRX-20261214-891',
    productId: 'template-keuangan',
    productTitle: 'Template Keuangan & Bisnis',
    email: 'eduwikan@gmail.com',
    amount: 149000,
    date: '14 Des 2026, 19:42 WIB',
    method: 'QRIS',
    status: 'LUNAS',
  },
  {
    id: 'MYR-TRX-20261128-412',
    productId: 'excel-dari-0',
    productTitle: 'Belajar Excel dari 0',
    email: 'eduwikan@gmail.com',
    amount: 99000,
    date: '28 Nov 2026, 10:15 WIB',
    method: 'Virtual Account BCA',
    status: 'LUNAS',
  },
  {
    id: 'MYR-TRX-20261120-104',
    productId: 'cv-karier',
    productTitle: 'CV & Persiapan Karier',
    email: 'eduwikan@gmail.com',
    amount: 79000,
    date: '20 Nov 2026, 14:08 WIB',
    method: 'E-Wallet GoPay',
    status: 'KADALUARSA',
  },
];

export const MAYAR_AFFILIATE_INVITE_URL = 'https://web.mayar.id/sign-in/referral/UYJ3Jne';
export const MAYAR_DASHBOARD_URL = 'https://web.mayar.id';
export const ADMIN_WHATSAPP_URL =
  'https://wa.me/6285182402358?text=Halo%20Admin%20Eduwikan%2C%20saya%20butuh%20bantuan%20terkait%20akun%20Member%20Area.';

export function formatIDR(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getTimeGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 4 && hour < 11) return 'Selamat pagi';
  if (hour >= 11 && hour < 15) return 'Selamat siang';
  if (hour >= 15 && hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

/**
 * Generates referral code from full name matching workflow rule:
 * e.g. "Budi Sentosa Jaya" -> "BUDISJ"
 */
export function generateReferralCode(fullName) {
  const words = (fullName || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return 'EDUWIKAN';
  if (words.length === 1) return words[0].slice(0, 8);
  const firstWord = words[0].slice(0, 5);
  const initials = words
    .slice(1)
    .map((w) => w[0])
    .join('');
  return `${firstWord}${initials}`.slice(0, 10);
}
