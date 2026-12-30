CREATE TABLE "QuizAttempt" (
    "id" UUID NOT NULL,
    "number" SERIAL NOT NULL,
    "userId" UUID NOT NULL,
    "materialId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "questions" JSONB NOT NULL,
    "total" INTEGER NOT NULL,
    "expiresAt" TIMESTAMPTZ,
    "completedAt" TIMESTAMPTZ,
    "correct" INTEGER,
    "score" INTEGER,

    CONSTRAINT "QuizAttempt_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "QuizAttempt_number_key" ON "QuizAttempt"("number");
CREATE INDEX "QuizAttempt_userId_completedAt_idx" ON "QuizAttempt"("userId", "completedAt");
ALTER TABLE "QuizAttempt" ADD CONSTRAINT "QuizAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
INSERT INTO "Material" ("id","type","title","description","content")
VALUES ('quiz-excel','quiz','Kuis Excel','Uji kemampuan Excel lewat kasus kerja sehari-hari.', $bank${
  "questions": [
    {
      "s": "Isi Gaji Pokok di C2 berdasarkan golongan pada tabel bawah. Rumusnya akan disalin sampai C4.",
      "o": [
        "=VLOOKUP(B2;$A$7:$C$9;2;FALSE)",
        "=VLOOKUP(B2;A7:C9;2;FALSE)",
        "=VLOOKUP(A2;$A$7:$C$9;2;FALSE)",
        "=VLOOKUP(B2;$A$7:$C$9;3;FALSE)"
      ],
      "e": "Yang dicari adalah golongan (B2), Gaji Pokok ada di kolom ke-2, dan tabel dikunci dengan $ supaya tidak bergeser saat disalin. Hasil untuk Rina 3.800.000.",
      "diagram": 0,
      "correct": 0
    },
    {
      "s": "Tabel ongkir disusun mendatar. Rumus apa yang tepat untuk mengisi ongkir di C5?",
      "o": [
        "=HLOOKUP(B5;$B$1:$D$2;2;FALSE)",
        "=VLOOKUP(B5;$B$1:$D$2;2;FALSE)",
        "=HLOOKUP(B5;$B$1:$D$2;3;FALSE)",
        "=HLOOKUP(A5;$B$1:$D$2;2;FALSE)"
      ],
      "e": "HLOOKUP mencari ke samping di baris pertama tabel, lalu mengambil data dari baris ke-2. Hasilnya 22.000.",
      "diagram": 1,
      "correct": 0
    },
    {
      "s": "Atasan minta total penjualan Kertas khusus cabang Denpasar di D7.",
      "o": [
        "=SUMIFS(D2:D5;A2:A5;\"Denpasar\";B2:B5;\"Kertas\")",
        "=SUMIF(B2:B5;\"Kertas\";D2:D5)",
        "=SUMIFS(A2:A5;\"Denpasar\";B2:B5;\"Kertas\";D2:D5)",
        "=COUNTIFS(A2:A5;\"Denpasar\";B2:B5;\"Kertas\")"
      ],
      "e": "Ada dua syarat, jadi pakai SUMIFS dengan rentang yang dijumlahkan di depan. Hasilnya 500.000 + 400.000 = 900.000.",
      "diagram": 2,
      "correct": 0
    },
    {
      "s": "Status diisi Terlambat jika jatuh tempo sudah lewat dari hari ini, selain itu Belum. Rumus di D2?",
      "o": [
        "=IF(B2<TODAY();\"Terlambat\";\"Belum\")",
        "=IF(B2>TODAY();\"Terlambat\";\"Belum\")",
        "=IF(\"B2\"<TODAY();\"Terlambat\";\"Belum\")",
        "=IF(B2<TODAY;\"Terlambat\";\"Belum\")"
      ],
      "e": "Tanggal yang sudah lewat nilainya lebih kecil dari TODAY(). Tanda kurung pada TODAY() wajib ada, dan B2 tidak boleh diberi tanda kutip.",
      "diagram": 3,
      "correct": 0
    },
    {
      "s": "Bonus 10% untuk penjualan minimal 50 juta, 5% untuk minimal 25 juta, sisanya 0. Rumus di C2?",
      "o": [
        "=IF(B2>=50000000;10%;IF(B2>=25000000;5%;0))*B2",
        "=IF(B2>=25000000;5%;IF(B2>=50000000;10%;0))*B2",
        "=IF(B2>=50000000;10%;5%)*B2",
        "=IF(AND(B2>=50000000;B2>=25000000);10%;5%)*B2"
      ],
      "e": "Syarat terbesar harus diperiksa lebih dulu. Kalau 25 juta diperiksa duluan, Doni hanya mendapat 5%. Bonus Doni yang benar 6.200.000.",
      "diagram": 4,
      "correct": 0
    },
    {
      "s": "Jam Kerja di D2 harus tampil sebagai angka 9,5. Rumus mana yang tepat?",
      "o": [
        "=(C2-B2)*24",
        "=C2-B2",
        "=(C2-B2)*60",
        "=HOUR(C2)-HOUR(B2)"
      ],
      "e": "Excel menyimpan waktu sebagai pecahan hari, jadi selisihnya dikali 24 untuk menjadi jam. HOUR membuang menitnya, sehingga hasilnya hanya 9. Format selnya dibuat Number.",
      "diagram": 5,
      "correct": 0
    },
    {
      "s": "Diskon dipotong dulu dari subtotal, lalu PPN dihitung dari nilai setelah diskon. Berapa total di C5?",
      "o": [
        "999.000",
        "1.010.000",
        "990.000",
        "1.110.000"
      ],
      "e": "Setelah diskon: 1.000.000 - 100.000 = 900.000. PPN 11% dari 900.000 = 99.000. Total bayar 999.000.",
      "diagram": 6,
      "correct": 0
    },
    {
      "s": "Kode 1002 jelas ada di tabel, tetapi VLOOKUP menghasilkan #N/A. Angka di A5:A7 rata kiri dan ada segitiga hijau. Solusinya?",
      "o": [
        "Ubah A5:A7 dengan Convert to Number",
        "Lebarkan kolom A sampai angkanya terlihat",
        "Ganti FALSE menjadi TRUE pada rumus",
        "Ganti VLOOKUP menjadi HLOOKUP"
      ],
      "e": "Segitiga hijau menandakan angka tersimpan sebagai teks. Angka 1002 dan teks 1002 dianggap berbeda, jadi tipe datanya harus disamakan.",
      "diagram": 7,
      "correct": 0
    },
    {
      "s": "Susunan field PivotTable mana yang menghasilkan laporan seperti di gambar?",
      "o": [
        "Cabang di Rows, Bulan di Columns, Total di Values",
        "Bulan di Rows, Cabang di Columns, Total di Values",
        "Total di Rows, Cabang di Columns, Bulan di Values",
        "Cabang di Rows, Total di Columns, Bulan di Filters"
      ],
      "e": "Cabang tersusun ke bawah berarti di Rows, bulan berjajar ke samping berarti di Columns, dan angka yang dijumlahkan ada di Values.",
      "diagram": 8,
      "correct": 0
    },
    {
      "s": "Kamu butuh jumlah rupiah penjualan, tetapi PivotTable malah menampilkan banyaknya transaksi. Apa yang diubah?",
      "o": [
        "Value Field Settings, pilih Sum",
        "Klik kanan tabel, pilih Refresh",
        "Format Cells, pilih Currency",
        "Pindahkan field Total ke Rows"
      ],
      "e": "Judul Count of Total berarti Pivot menghitung banyaknya data. Ubah lewat Value Field Settings menjadi Sum.",
      "diagram": 9,
      "correct": 0
    },
    {
      "s": "Daftar pelanggan ini punya data ganda. Cara tercepat menyisakan satu data untuk tiap email?",
      "o": [
        "Data > Remove Duplicates",
        "Data > Filter",
        "Data > Sort A to Z",
        "Home > Find & Replace"
      ],
      "e": "Remove Duplicates menghapus baris kembar dan menyisakan satu. Sort dan Filter hanya mengurutkan atau menyembunyikan data.",
      "diagram": 10,
      "correct": 0
    },
    {
      "s": "Data hasil ekspor menumpuk di kolom A. Bagaimana memisahkannya menjadi kolom Nama, Divisi, dan Kota?",
      "o": [
        "Data > Text to Columns > Delimited",
        "Home > Merge & Center",
        "Home > Wrap Text",
        "Data > Consolidate"
      ],
      "e": "Text to Columns memecah isi sel berdasarkan pemisah. Di sini pemisahnya titik koma, jadi centang Semicolon.",
      "diagram": 11,
      "correct": 0
    },
    {
      "s": "Komisi dihitung dari tarif di B1. Rumus di C4 yang tetap benar saat disalin ke C5 dan C6?",
      "o": [
        "=B4*$B$1",
        "=B4*B1",
        "=B4*$B1",
        "=$B$4*B1"
      ],
      "e": "$B$1 mengunci sel tarif. Pada $B1 hanya kolomnya yang terkunci, sehingga barisnya tetap bergeser saat disalin ke bawah. Komisi Doni 1.000.000.",
      "diagram": 12,
      "correct": 0
    },
    {
      "s": "Rekap absensi: H = hadir, S = sakit, I = izin. Rumus jumlah hadir di F2?",
      "o": [
        "=COUNTIF(B2:E2;\"H\")",
        "=COUNTA(B2:E2)",
        "=COUNT(B2:E2)",
        "=SUMIF(B2:E2;\"H\")"
      ],
      "e": "COUNTIF hanya menghitung sel berisi H, hasilnya 3. COUNTA ikut menghitung S, sedangkan COUNT menghasilkan 0 karena isinya teks.",
      "diagram": 13,
      "correct": 0
    },
    {
      "s": "Rumus stok akhir di E2 yang tepat adalah...",
      "o": [
        "=B2+C2-D2",
        "=B2-C2+D2",
        "=SUM(B2:D2)",
        "=B2-(C2+D2)"
      ],
      "e": "Stok awal ditambah barang masuk, lalu dikurangi barang keluar: 50 + 20 - 35 = 35.",
      "diagram": 14,
      "correct": 0
    },
    {
      "s": "Buku kas ini butuh saldo berjalan. Rumus di E3 yang bisa disalin ke bawah?",
      "o": [
        "=E2+C3-D3",
        "=C3-D3",
        "=E2-C3+D3",
        "=C2+C3-E2"
      ],
      "e": "Saldo berjalan = saldo sebelumnya + uang masuk - uang keluar. Hasil di E3 adalah 465.000.",
      "diagram": 15,
      "correct": 0
    },
    {
      "s": "Nama Lengkap di C2 harus menjadi Rina Wati, lengkap dengan spasinya.",
      "o": [
        "=A2&\" \"&B2",
        "=A2&B2",
        "=A2+B2",
        "=SUM(A2;B2)"
      ],
      "e": "Tanda & menggabungkan teks, dan \" \" menambahkan spasi. Tanpa itu hasilnya RinaWati. Tanda + pada teks menghasilkan #VALUE!.",
      "diagram": 16,
      "correct": 0
    },
    {
      "s": "Tiga huruf di tengah kode adalah kode cabang. Rumus untuk mengambil DPS dari A2?",
      "o": [
        "=MID(A2;5;3)",
        "=MID(A2;4;3)",
        "=LEFT(A2;3)",
        "=RIGHT(A2;4)"
      ],
      "e": "Huruf D ada di karakter ke-5 (E, L, K, -, D). Mulai dari karakter ke-5 dan ambil 3 karakter.",
      "diagram": 17,
      "correct": 0
    },
    {
      "s": "Manajer ingin melihat naik turunnya penjualan dari bulan ke bulan. Grafik yang paling cocok untuk data ini?",
      "o": [
        "Line Chart",
        "Pie Chart",
        "Scatter Chart",
        "Radar Chart"
      ],
      "e": "Line Chart paling jelas untuk menunjukkan tren dari waktu ke waktu. Pie Chart cocok untuk melihat bagian dari total.",
      "diagram": 18,
      "correct": 0
    },
    {
      "s": "Data sedang difilter dan sebagian baris tersembunyi. Rumus agar C8 hanya menjumlahkan baris yang terlihat?",
      "o": [
        "=SUBTOTAL(9;C2:C6)",
        "=SUM(C2:C6)",
        "=COUNTA(C2:C6)",
        "=SUBTOTAL(3;C2:C6)"
      ],
      "e": "SUBTOTAL dengan kode 9 menjumlahkan baris yang lolos filter saja, hasilnya 1.000.000. SUM ikut menghitung baris tersembunyi, dan kode 3 berarti COUNTA.",
      "diagram": 19,
      "correct": 0
    },
    {
      "s": "Rumus di kolom Total sudah benar, tetapi tampilannya seperti ini. Apa yang harus dilakukan?",
      "o": [
        "Lebarkan kolom C",
        "Tulis ulang rumusnya",
        "Ubah format sel menjadi Text",
        "Hapus lalu buat kolom baru"
      ],
      "e": "Tanda pagar berarti kolom terlalu sempit untuk angkanya. Klik dua kali garis batas antara huruf kolom C dan D.",
      "diagram": 20,
      "correct": 0
    },
    {
      "s": "Kolom Status hanya boleh diisi Lunas atau Belum lewat dropdown. Apa yang dipilih pada bagian Allow?",
      "o": [
        "List",
        "Custom",
        "Text length",
        "Whole number"
      ],
      "e": "Pilihan List membuat dropdown dari isi Source dan menolak isian lain.",
      "diagram": 21,
      "correct": 0
    },
    {
      "s": "Laporan dicetak 4 halaman, tetapi halaman ke-2 tidak punya baris judul seperti di gambar. Fitur yang dipakai?",
      "o": [
        "Page Layout > Print Titles",
        "View > Freeze Panes",
        "Insert > Header & Footer",
        "Page Layout > Print Area"
      ],
      "e": "Isi Rows to repeat at top dengan $1:$1 supaya baris judul tercetak di setiap halaman. Freeze Panes hanya berlaku di layar.",
      "diagram": 22,
      "correct": 0
    },
    {
      "s": "Stok di bawah 10 harus otomatis berwarna merah, juga saat angkanya nanti berubah. Fitur yang dipakai?",
      "o": [
        "Conditional Formatting > Highlight Cells Rules",
        "Fill Color pada tab Home",
        "Filter by Color",
        "Format as Table"
      ],
      "e": "Conditional Formatting mewarnai sel berdasarkan aturan, jadi warnanya ikut berubah saat datanya berubah. Fill Color harus diatur manual.",
      "diagram": 23,
      "correct": 0
    },
    {
      "s": "Kode yang tidak ada di tabel harus menampilkan tulisan Tidak ada, bukan #N/A. Rumus yang tepat?",
      "o": [
        "=IFERROR(VLOOKUP(A2;$D$2:$E$4;2;FALSE);\"Tidak ada\")",
        "=IF(VLOOKUP(A2;$D$2:$E$4;2;FALSE);\"Tidak ada\")",
        "=VLOOKUP(A2;$D$2:$E$4;2;\"Tidak ada\")",
        "=IFERROR(\"Tidak ada\";VLOOKUP(A2;$D$2:$E$4;2;FALSE))"
      ],
      "e": "IFERROR diisi rumus utama lebih dulu, lalu nilai pengganti jika terjadi error.",
      "diagram": 24,
      "correct": 0
    },
    {
      "s": "Data sudah digulir sampai baris 145, tetapi baris judul tetap terlihat. Fitur apa yang sedang aktif?",
      "o": [
        "Freeze Top Row",
        "Print Titles",
        "Split Cells",
        "Merge & Center"
      ],
      "e": "Nomor baris melompat dari 1 ke 145, artinya baris 1 dibekukan lewat View > Freeze Panes > Freeze Top Row.",
      "diagram": 25,
      "correct": 0
    },
    {
      "s": "HRD minta rata-rata nilai tes khusus divisi Admin di C7.",
      "o": [
        "=AVERAGEIF(B2:B5;\"Admin\";C2:C5)",
        "=AVERAGE(C2:C5)",
        "=AVERAGEIF(C2:C5;\"Admin\";B2:B5)",
        "=SUMIF(B2:B5;\"Admin\";C2:C5)"
      ],
      "e": "Urutannya rentang kriteria, kriteria, lalu rentang yang dirata-rata. Hasilnya (80 + 90) / 2 = 85.",
      "diagram": 26,
      "correct": 0
    },
    {
      "s": "Rumus untuk menghitung masa kerja dalam tahun penuh di C2?",
      "o": [
        "=DATEDIF(B2;TODAY();\"Y\")",
        "=DATEDIF(B2;TODAY();\"M\")",
        "=DATEDIF(TODAY();B2;\"Y\")",
        "=TODAY()-B2"
      ],
      "e": "DATEDIF ditulis dari tanggal awal ke tanggal akhir, dan \"Y\" berarti tahun penuh. \"M\" menghasilkan jumlah bulan.",
      "diagram": 27,
      "correct": 0
    },
    {
      "s": "Data harus urut divisi A sampai Z, lalu di tiap divisi urut dari gaji terbesar. Caranya?",
      "o": [
        "Data > Sort dengan dua level: Divisi, lalu Gaji",
        "Klik Sort A to Z di kolom Gaji saja",
        "Data > Filter, centang semua divisi",
        "Sort kolom Divisi tanpa memilih kolom lain"
      ],
      "e": "Di jendela Sort, klik Add Level untuk menambah urutan kedua: Divisi A to Z, lalu Gaji Largest to Smallest.",
      "diagram": 28,
      "correct": 0
    },
    {
      "s": "Kamu hanya tahu nama barangnya di B7 dan perlu mengambil kodenya, yang ada di sebelah kiri kolom Barang.",
      "o": [
        "=INDEX(A2:A4;MATCH(B7;B2:B4;0))",
        "=VLOOKUP(B7;A2:C4;1;FALSE)",
        "=INDEX(B2:B4;MATCH(B7;A2:A4;0))",
        "=MATCH(B7;B2:B4;0)"
      ],
      "e": "MATCH menemukan posisi Tinta (ke-2), lalu INDEX mengambil kode di posisi itu: B02. VLOOKUP hanya bisa mencari di kolom paling kiri tabel.",
      "diagram": 29,
      "correct": 0
    }
  ],
  "minutes": 20,
  "count": 20,
  "subject": "Excel"
}$bank$::jsonb) ON CONFLICT ("id") DO NOTHING;
