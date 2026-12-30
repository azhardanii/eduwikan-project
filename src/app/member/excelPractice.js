import writeExcelFile from 'write-excel-file/universal';

const departments = ['Finance', 'Penjualan', 'Operasional'];
const branches = ['Denpasar', 'Bandung', 'Jakarta', 'Surabaya'];
const names = [
  'Ari',
  'Budi',
  'Citra',
  'Dewi',
  'Eka',
  'Fitri',
  'Gita',
  'Hana',
  'Indra',
  'Joko',
  'Kiki',
  'Lina',
];
const scores = [85, 72, 90, 85, 68, 95, 87, 76, 85, 94, 72, 80, 92, 60, 100];
const date = (year, month, day) => ({
  value: new Date(Date.UTC(year, month - 1, day)),
  format: 'dd/mm/yyyy',
});
const error = { formula: '1/0', type: Number };
const row = (count, fn) => Array.from({ length: count }, (_, i) => fn(i));

// Keep the references in the lesson intact: headings start at A3, data at A4.
function examples(n) {
  if (n <= 4 || (n >= 28 && n <= 35)) {
    const short = n === 32 || n === 35;
    const byBranch = n >= 28 && !short;
    const byProduct = [29, 31, 33].includes(n);
    const headers = [
      'No.',
      'Produk',
      'Cabang',
      short ? 'Nilai' : 'Jumlah',
      'Penjualan',
      short ? 'Pilih cabang' : null,
      byBranch ? 'Pilih cabang' : null,
      byProduct ? 'Pilih produk' : null,
    ];
    return [
      headers,
      ...row(short ? 15 : n === 1 ? 300 : 200, (i) => [
        i + 1,
        ['Buku', 'Pensil', 'Tas'][i % 3],
        branches[i % 4],
        short ? scores[i] : 1 + (i % 17),
        25000 + ((i * 73000) % 1500000),
        short && !i ? branches[0] : null,
        byBranch && !i ? branches[0] : null,
        byProduct && !i ? 'Buku' : null,
      ]),
    ];
  }
  if (n <= 7)
    return [
      ['No.', 'Peserta', 'Nilai'],
      ...scores.map((s, i) => [i + 1, 'Peserta ' + (i + 1), i % 5 === 2 ? null : i % 5 === 3 ? 'Absen' : s]),
    ];
  if (n === 8)
    return [
      ['Barang', 'Karton', 'Isi', 'Harga'],
      ['Buku', 3, 12, 5000],
    ];
  if (n === 9)
    return [['Produk', 'Jumlah', 'Harga'], ...row(12, (i) => ['Barang ' + (i + 1), i + 1, 15000 + i * 500])];
  if (n === 10)
    return [
      ['No.', 'Nama', 'Rata-rata'],
      [1, 'Ari', 86.756],
    ];
  if (n <= 15 || n === 21)
    return [
      ['No.', 'Jumlah', 'Pembagi'],
      [1, 127, n === 21 ? 0 : 12],
      [2, 98, 15],
    ];
  if (n === 19)
    return [
      ['Nama', 'Cabang', 'Divisi', 'Gaji'],
      ...names.map((name, i) => [name, branches[i % 4], departments[i % 3], 3500000 + i * 300000]),
    ];
  if (n === 20)
    return [
      ['No.', 'Nama', 'Status'],
      [1, 'Ari', 'Lunas'],
      [2, 'Budi', 'Belum lunas'],
    ];
  if (n === 23)
    return [
      ['No.', 'Kode'],
      [1, 'DPS'],
      [2, 'BDG'],
      [3, 'JKT'],
    ];
  if (n === 26)
    return [
      ['Nama', 'Pagi', 'Sore'],
      ['Ari', 'Masuk', 'Libur'],
      ['Budi', 'Masuk', 'Masuk'],
    ];
  if (n === 27)
    return [
      ['No.', 'Jumlah', 'Pembagi', 'Hasil'],
      [1, 10, 0, error],
      [2, 14, 2, 7],
    ];
  if (n === 22 || n === 40 || n === 42 || n === 44 || n === 45 || n === 46) {
    const key = { 22: 'Tidak terdaftar', 40: 'P03', 42: 'Citra', 44: 3, 45: 'Citra' }[n];
    return [
      ['Kode', 'Nama', 'Divisi', n === 46 ? 'Pencarian' : 'Nilai', null, 'Pencarian'],
      ...names.map((name, i) => [
        'P' + String(i + 1).padStart(2, '0'),
        n === 46 && i === 9 ? 'Ari' : name,
        departments[i % 3],
        n === 46 ? (!i ? 'Ari' : null) : scores[i],
        null,
        !i ? key : null,
      ]),
    ];
  }
  if (n <= 25 || n === 39 || (n >= 79 && n <= 84))
    return [
      ['No.', 'Nama', 'Nilai', 'Kehadiran', 'Urutan', 'Batas'],
      ...scores.map((s, i) => [
        i + 1,
        names[i % 12],
        s,
        9 - (i % 4),
        !i ? 3 : null,
        [60, 70, 80, 90][i] ?? null,
      ]),
    ];
  if (n === 41)
    return [
      ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', null, 'Bulan'],
      ...row(6, (i) => [100 + i, 110 + i, 125 + i, 150 + i, 120 + i, null, i === 0 ? 'Mar' : null]),
    ];
  if (n === 43)
    return [
      ['Batas bawah', 'Predikat', null, 'Nilai'],
      ...[0, 50, 60, 70, 80, 90].map((v, i) => [
        v,
        ['E', 'D', 'C', 'B', 'A', 'A+'][i],
        null,
        i === 0 ? 82 : null,
      ]),
    ];
  if (n === 47)
    return [
      ['No.', 'Indeks'],
      [1, 3],
    ];
  if (n === 48 || n === 49)
    return [
      ['No.', 'Nilai', null, n === 48 ? 'Geser baris' : 'Alamat sel'],
      ...scores.map((s, i) => [i + 1, s, null, !i ? (n === 48 ? 2 : 'B6') : null]),
    ];
  if (n >= 50 && n <= 66) {
    const text = {
      52: 'DPS-2026-001',
      53: 'DPS-2026-001',
      54: 'DPS-2026-001',
      56: '  dewi   malini  ',
      57: 'Dewi\nMalini',
      58: 'bali',
      59: 'JAKARTA',
      60: 'dewi malini',
      66: 7,
    };
    return [
      ['Data A', 'Data B', 'Data C', 'Data D'],
      [
        text[n] ?? 'Dewi',
        n === 64 ? '0812-3456-7890' : n === 65 ? '123456789012' : 'Malini',
        n === 61 ? 'DPS' : 'Bali',
        'Indonesia',
      ],
    ];
  }
  if (n >= 67 && n <= 78) {
    if (n === 69)
      return [
        ['No.', 'Tahun', 'Bulan', 'Hari'],
        [1, 2026, 12, 30],
      ];
    const duration = n === 75 || n === 77;
    return [
      ['No.', 'Tanggal awal', duration ? 'Durasi' : 'Tanggal akhir'],
      [1, date(2023, 3, 14), duration ? 6 : date(2026, 4, 21)],
    ];
  }
  if (n >= 89)
    return [
      ['Nama', 'Divisi', 'Nilai', 'Praktik'],
      ...names.map((name, i) => [name, departments[i % 3], scores[i], scores[11 - i]]),
    ];
  return [
    ['No.', 'Nilai', 'Nama', 'Penjualan'],
    ...scores.map((s, i) => [i + 1, s, names[i % 12], n === 38 && i === 1 ? error : 5000 * s]),
  ];
}

export function workbook({ name, task, formula }) {
  const n = Number(name.slice(0, 3));
  const [head, ...rows] = examples(n);
  const heading = (value) => ({ value, fontWeight: 'bold', backgroundColor: '#102B50', color: '#FFFFFF' });
  const data = [
    [heading('EDUWIKAN'), { value: task, fontWeight: 'bold', columnSpan: 7 }],
    [{ value: 'Ketik rumus di J4. Lihat contoh rumus di lembar Pembahasan.', columnSpan: 8 }],
    head.map((v) => (v ? heading(v) : null)),
    ...rows,
  ];
  data[2][9] = heading('Jawaban');
  data[3][9] = { value: '', backgroundColor: '#FFE082' };
  return writeExcelFile([
    {
      sheet: 'Latihan',
      data: data.map((r) => Array.from(r, (v) => v ?? null)),
      columns: row(13, () => ({ width: 19 })),
      stickyRowsCount: 3,
    },
    {
      sheet: 'Pembahasan',
      columns: [{ width: 24 }, { width: 90 }],
      data: [
        [heading('Materi'), String(task)],
        [heading('Rumus di J4'), { value: formula, type: String }],
        ['Pemisah argumen', 'Jika perlu, ganti titik koma di luar tanda kutip dengan koma.'],
        ['Coba sendiri', 'Ubah data pada lembar Latihan dan perhatikan perubahan hasilnya.'],
      ],
    },
  ]).toBlob();
}
