const diagrams = [
  {
    f: 'Payroll',
    a: 'C2',
    h: [1, 6],
    r: [
      ['Nama', 'Golongan', 'Gaji Pokok'],
      ['Rina', 'G2', '?'],
      ['Bayu', 'G1', ''],
      ['Sari', 'G3', ''],
      [],
      ['Golongan', 'Gaji Pokok', 'Transport'],
      ['G1', 3000000, 300000],
      ['G2', 3800000, 400000],
      ['G3', 4600000, 500000],
    ],
  },
  {
    f: 'Pengiriman',
    a: 'C5',
    h: [1, 4],
    r: [
      ['Kota', 'Denpasar', 'Surabaya', 'Jakarta'],
      ['Ongkir', 10000, 18000, 22000],
      [],
      ['Invoice', 'Kota', 'Ongkir'],
      ['INV-01', 'Jakarta', '?'],
      ['INV-02', 'Denpasar', ''],
    ],
  },
  {
    f: 'Rekap Penjualan',
    a: 'D7',
    h: [1],
    r: [
      ['Cabang', 'Produk', 'Qty', 'Total'],
      ['Denpasar', 'Kertas', 10, 500000],
      ['Gianyar', 'Kertas', 6, 300000],
      ['Denpasar', 'Tinta', 4, 480000],
      ['Denpasar', 'Kertas', 8, 400000],
      [],
      ['', '', 'Total', '?'],
    ],
  },
  {
    f: 'Piutang',
    a: 'D2',
    h: [1],
    r: [
      ['Invoice', 'Jatuh Tempo', 'Tagihan', 'Status'],
      ['INV-101', '10/12/2026', 2500000, '?'],
      ['INV-102', '05/02/2027', 1750000, ''],
      ['INV-103', '18/11/2026', 3200000, ''],
    ],
  },
  {
    f: 'Bonus Sales',
    a: 'C2',
    h: [1],
    r: [
      ['Sales', 'Penjualan', 'Bonus'],
      ['Doni', 62000000, '?'],
      ['Ayu', 30000000, ''],
      ['Made', 18000000, ''],
    ],
  },
  {
    f: 'Absensi Jam',
    a: 'D2',
    h: [1],
    r: [
      ['Nama', 'Masuk', 'Keluar', 'Jam Kerja'],
      ['Rina', '08:00', '17:30', '?'],
      ['Bayu', '08:15', '17:00', ''],
      ['Sari', '07:45', '18:00', ''],
    ],
  },
  {
    f: 'Invoice 0231',
    a: 'C5',
    h: [1],
    r: [
      ['Keterangan', 'Tarif', 'Jumlah'],
      ['Subtotal', '', 1000000],
      ['Diskon', '10%', ''],
      ['PPN', '11%', ''],
      ['Total Bayar', '', '?'],
    ],
  },
  {
    f: 'Data Barang',
    a: 'B2',
    fx: '=VLOOKUP(A2;A5:B7;2;FALSE)',
    h: [1, 4],
    r: [
      ['Kode', 'Barang'],
      ['1002', '#N/A'],
      [],
      ['Kode', 'Barang'],
      ["'1001", 'Kertas A4'],
      ["'1002", 'Tinta Printer'],
      ["'1003", 'Map Plastik'],
    ],
  },
  {
    f: 'Laporan Pivot',
    a: 'A3',
    h: [3],
    b: [6],
    r: [
      [],
      [],
      ['Cabang', 'Okt', 'Nov', 'Grand Total'],
      ['Denpasar', 12000000, 15000000, 27000000],
      ['Gianyar', 8000000, 9000000, 17000000],
      ['Grand Total', 20000000, 24000000, 44000000],
    ],
  },
  {
    f: 'Laporan Pivot',
    a: 'B3',
    fx: 'Count of Total',
    h: [3],
    b: [6],
    r: [[], [], ['Cabang', 'Count of Total'], ['Denpasar', 14], ['Gianyar', 9], ['Grand Total', 23]],
  },
  {
    f: 'Data Pelanggan',
    a: 'A1',
    h: [1],
    r: [
      ['Nama', 'Email'],
      ['Ayu', 'ayu@contoh.com'],
      ['Budi', 'budi@contoh.com'],
      ['Ayu', 'ayu@contoh.com'],
      ['Citra', 'citra@contoh.com'],
      ['Budi', 'budi@contoh.com'],
    ],
  },
  {
    f: 'Export HRIS',
    a: 'A2',
    fx: 'Rina Wati;Admin;Denpasar',
    h: [1],
    r: [
      ['Data Karyawan', '', ''],
      ['Rina Wati;Admin;Denpasar', '', ''],
      ['Bayu Putra;Gudang;Gianyar', '', ''],
      ['Sari Dewi;Kasir;Badung', '', ''],
    ],
  },
  {
    f: 'Komisi',
    a: 'C4',
    h: [3],
    r: [
      ['Tarif komisi', '5%'],
      [],
      ['Nama', 'Penjualan', 'Komisi'],
      ['Doni', 20000000, '?'],
      ['Ayu', 16000000, ''],
      ['Made', 12000000, ''],
    ],
  },
  {
    f: 'Absensi',
    a: 'F2',
    h: [1],
    r: [
      ['Nama', '1', '2', '3', '4', 'Hadir'],
      ['Rina', 'H', 'H', 'S', 'H', '?'],
      ['Bayu', 'H', 'I', 'H', 'H', ''],
      ['Sari', 'H', 'H', 'H', 'H', ''],
    ],
  },
  {
    f: 'Stok Gudang',
    a: 'E2',
    h: [1],
    r: [
      ['Barang', 'Awal', 'Masuk', 'Keluar', 'Akhir'],
      ['Kertas', 50, 20, 35, '?'],
      ['Tinta', 30, 10, 12, ''],
      ['Map', 80, 0, 45, ''],
    ],
  },
  {
    f: 'Buku Kas',
    a: 'E3',
    h: [1],
    r: [
      ['Tgl', 'Keterangan', 'Masuk', 'Keluar', 'Saldo'],
      ['01/12', 'Saldo awal', 500000, 0, 500000],
      ['03/12', 'Beli ATK', 0, 35000, '?'],
      ['05/12', 'Penjualan', 120000, 0, ''],
    ],
  },
  {
    f: 'Data Karyawan',
    a: 'C2',
    h: [1],
    r: [
      ['Nama Depan', 'Nama Belakang', 'Nama Lengkap'],
      ['Rina', 'Wati', '?'],
      ['Bayu', 'Putra', ''],
      ['Sari', 'Dewi', ''],
    ],
  },
  {
    f: 'Kode Aset',
    a: 'B2',
    h: [1],
    r: [
      ['Kode Aset', 'Cabang'],
      ['ELK-DPS-0027', '?'],
      ['FUR-GIN-0014', ''],
      ['ELK-BDG-0031', ''],
    ],
  },
  {
    f: 'Tren Penjualan',
    a: 'A1',
    h: [1],
    r: [
      ['Bulan', 'Penjualan'],
      ['Jul', 42000000],
      ['Agu', 47000000],
      ['Sep', 39000000],
      ['Okt', 51000000],
      ['Nov', 58000000],
      ['Des', 64000000],
    ],
  },
  {
    f: 'Penjualan Filter',
    a: 'C8',
    h: [1],
    flt: 1,
    n: [1, 2, 4, 5, 8],
    r: [
      ['Invoice', 'Cabang', 'Total'],
      ['INV-01', 'Denpasar', 450000],
      ['INV-03', 'Denpasar', 300000],
      ['INV-04', 'Denpasar', 250000],
      ['', 'Total', '?'],
    ],
  },
  {
    f: 'Laporan Bulanan',
    a: 'C2',
    fx: '=B2*12',
    h: [1],
    r: [
      ['Karyawan', 'Gaji', 'Total'],
      ['Rina', 4200000, '####'],
      ['Bayu', 3900000, '####'],
      ['Sari', 4500000, '####'],
    ],
  },
  {
    f: 'Status Bayar',
    a: 'C2',
    h: [1],
    r: [
      ['Invoice', 'Total', 'Status'],
      ['INV-01', 450000, ''],
      ['INV-02', 300000, ''],
    ],
    d: [
      'Data Validation',
      [
        ['Allow:', '?'],
        ['Source:', 'Lunas;Belum'],
      ],
    ],
  },
  {
    f: 'Print Preview, hal. 2 dari 4',
    a: 'A48',
    n: [48, 49, 50, 51],
    r: [
      ['INV-047', 'Denpasar', 450000],
      ['INV-048', 'Gianyar', 300000],
      ['INV-049', 'Badung', 275000],
      ['INV-050', 'Denpasar', 610000],
    ],
  },
  {
    f: 'Stok Gudang',
    a: 'B2',
    h: [1],
    k: { B3: 'red', B5: 'red' },
    r: [
      ['Barang', 'Stok'],
      ['Kertas A4', 35],
      ['Tinta', 6],
      ['Map', 48],
      ['Lakban', 4],
    ],
  },
  {
    f: 'Cek Harga',
    a: 'B2',
    fx: '=VLOOKUP(A2;D2:E4;2;FALSE)',
    h: [1],
    r: [
      ['Kode', 'Harga', '', 'Kode', 'Harga'],
      ['B09', '#N/A', '', 'B01', 15000],
      ['B02', 22000, '', 'B02', 22000],
      ['', '', '', 'B03', 18000],
    ],
  },
  {
    f: 'Transaksi 2026',
    a: 'A145',
    h: [1],
    n: [1, 145, 146, 147],
    r: [
      ['Invoice', 'Cabang', 'Total'],
      ['INV-144', 'Denpasar', 450000],
      ['INV-145', 'Gianyar', 300000],
      ['INV-146', 'Badung', 725000],
    ],
  },
  {
    f: 'Nilai Tes',
    a: 'C7',
    h: [1],
    r: [
      ['Nama', 'Divisi', 'Nilai'],
      ['Rina', 'Admin', 80],
      ['Bayu', 'Gudang', 70],
      ['Sari', 'Admin', 90],
      ['Doni', 'Kasir', 75],
      [],
      ['', 'Rata-rata', '?'],
    ],
  },
  {
    f: 'Data HRD',
    a: 'C2',
    h: [1],
    r: [
      ['Nama', 'Tgl Masuk', 'Masa Kerja'],
      ['Rina', '15/03/2021', '?'],
      ['Bayu', '01/08/2023', ''],
      ['Sari', '20/01/2020', ''],
    ],
  },
  {
    f: 'Daftar Gaji',
    a: 'A1',
    h: [1],
    r: [
      ['Nama', 'Divisi', 'Gaji'],
      ['Doni', 'Kasir', 3800000],
      ['Rina', 'Admin', 4200000],
      ['Bayu', 'Gudang', 3900000],
      ['Sari', 'Admin', 4500000],
    ],
  },
  {
    f: 'Master Barang',
    a: 'C7',
    h: [1, 6],
    r: [
      ['Kode', 'Barang', 'Harga'],
      ['B01', 'Kertas A4', 52000],
      ['B02', 'Tinta', 85000],
      ['B03', 'Map', 3000],
      [],
      ['', 'Barang', 'Kode'],
      ['', 'Tinta', '?'],
    ],
  },
];
const Q = '?';
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const kol = (i) => 'ABCDEFGH'[i];
function excel(x) {
  const w = Math.max(...x.r.map((r) => r.length)),
    nb = x.n || x.r.map((_, i) => i + 1),
    W = Math.max(w, 3),
    [, ac, ar] = x.a.match(/([A-Z])(\d+)/);
  const sel = (c, i, j) => {
    const id = kol(j) + nb[i],
      teks = typeof c == 'string' && c[0] == "'",
      num = typeof c == 'number',
      t = num ? c.toLocaleString('id-ID') : teks ? c.slice(1) : (c ?? '');
    const k = [
      num || (!teks && /^\d[\d:/%]*$/.test(t)) ? 'n' : '',
      teks ? 'tx' : '',
      id == x.a ? 'ak' : '',
      c === Q ? 'tn' : '',
      x.k?.[id] || '',
      /^#/.test(t) ? 'er' : '',
      (x.h || []).includes(nb[i]) && t !== '' ? 'jd' : '',
      (x.b || []).includes(nb[i]) ? 'tb' : '',
    ].join(' ');
    return `<td class="${k}">${esc(t)}${x.flt && i == 0 ? '<i class="fl"></i>' : ''}</td>`;
  };
  return `<figure class="xl" role="group" aria-label="Tampilan Excel ${esc(x.f)}"><div class="xt"><span>${esc(x.f)}</span><i></i><i></i><i></i></div>
  <div class="xm"><span>File</span><b>Home</b><span>Insert</span><span>Formulas</span><span>Data</span><span>View</span></div>
  <div class="xr"><span class="cb">Calibri</span><span class="cb">11</span><b>B</b><em>I</em><u>U</u><i class="al"></i><i class="al c"></i><i class="al r"></i><span>%</span><span>&#931;</span></div>
  <div class="xf"><span>${x.a}</span><em>fx</em><code>${esc(x.fx ?? (x.r.flat().includes(Q) ? '=' : ''))}</code></div>
  <div class="xg"><table><tr><th></th>${Array.from({ length: W }, (_, j) => `<th class="${kol(j) == ac ? 'on' : ''}">${kol(j)}</th>`).join('')}</tr>${x.r.map((r, i) => `<tr><th class="${nb[i] == ar ? 'on' : ''}">${nb[i]}</th>${Array.from({ length: W }, (_, j) => sel(r[j], i, j)).join('')}</tr>`).join('')}</table>
  ${x.d ? `<div class="xd"><b>${x.d[0]}</b>${x.d[1].map((l) => `<p>${l[0]}<span>${esc(l[1])}</span></p>`).join('')}<div><u>OK</u><u>Cancel</u></div></div>` : ''}</div>
  <div class="xs"><b>Sheet1</b><span>Ready</span></div></figure>`;
}
export function figure(index) {
  return excel(diagrams[index]);
}
