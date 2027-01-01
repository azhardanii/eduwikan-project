// A complete page that passes checkLesson once the sample links are real. The browser test runs it.
export const LESSON_EXAMPLE = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>JUDUL MATERI</title>
<style>
  * { box-sizing: border-box }
  body { margin: 0; font: 16px/1.6 system-ui, sans-serif; color: #10243f; background: #f5f8fc }
  header, main { max-width: 900px; margin: auto; padding: 20px }
  [data-bagian] { scroll-margin-top: 16px }
  [data-topik] { margin: 16px 0; padding: 20px; background: #fff; border-radius: 12px }
  [hidden] { display: none !important }
  input[type=search] { width: 100%; min-height: 44px; padding: 10px 14px; font-size: 16px }
  button, .unduh { display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; margin: 0 8px 12px 0; border: 0; border-radius: 8px; background: #0a2a5c; color: #fff; font: inherit; text-decoration: none; cursor: pointer }
  pre { overflow-x: auto; padding: 12px; background: #eaf1fb }
  img { max-width: 100%; height: auto }
</style>
</head>
<body>
<header>
  <h1>JUDUL MATERI</h1>
  <input type="search" id="q" placeholder="Cari materi" aria-label="Cari materi">
</header>
<main>
  <section data-bagian="NAMA BAGIAN PERTAMA">
    <h2>NAMA BAGIAN PERTAMA</h2>
    <article data-topik="JUDUL TOPIK PERTAMA">
      <h3>JUDUL TOPIK PERTAMA</h3>
      <p>Penjelasan topik.</p>
      <pre><code>Contoh atau rumus</code></pre>
      <button type="button" data-video="LINK_YOUTUBE">Tonton video</button>
      <a class="unduh" href="LINK_UNDUHAN" target="_blank" rel="noopener">Unduh latihan</a>
      <div data-progress></div>
    </article>
  </section>
  <p id="kosong" hidden>Materi tidak ditemukan.</p>
</main>
<script>
  document.querySelector('#q').addEventListener('input', function () {
    const kata = this.value.trim().toLowerCase();
    document.querySelectorAll('[data-topik]').forEach((t) => { t.hidden = !t.textContent.toLowerCase().includes(kata); });
    document.querySelectorAll('[data-bagian]').forEach((b) => { b.hidden = !b.querySelector('[data-topik]:not([hidden])'); });
    document.querySelector('#kosong').hidden = !!document.querySelector('[data-topik]:not([hidden])');
  });
</script>
</body>
</html>`;

const RULES = `ATURAN WAJIB
Sistem Eduwikan membaca penanda di bawah ini untuk membuat sidebar, centang progres, dan pemutar video. Jika satu penanda hilang atau salah tulis, fiturnya mati.

1. BAGIAN. Bungkus setiap bagian dengan <section data-bagian="Nama bagian">. Nama ini tampil di sidebar. Setiap nama harus unik, singkat, tidak kosong, dan sama dengan judul <h2> di dalamnya. Jangan menaruh bagian di dalam bagian lain.
2. TOPIK. Di dalam bagian, bungkus setiap topik dengan <article data-topik="Judul topik">. Setiap bagian punya minimal satu topik. Judul tidak boleh kembar di bagian yang sama. Jangan menaruh topik di luar bagian atau di dalam topik lain.
3. PROGRES. Di akhir setiap topik, tulis <div data-progress></div> dan biarkan kosong. Sistem mengisinya dengan centang "Sudah dipelajari". Jangan membuat checkbox, persentase, atau penyimpanan progres sendiri.
4. VIDEO. Tulis <button type="button" data-video="https://youtu.be/...">Tonton video</button> dengan link YouTube asli. Jangan memakai iframe, pemutar sendiri, atau onclick untuk video.
5. LINK DAN UNDUHAN. Tulis <a href="https://..." target="_blank" rel="noopener">Nama file</a> dengan alamat lengkap. Jangan memakai href="#", alamat relatif seperti "file.xlsx", atau tombol tanpa fungsi.
6. JANGAN MENGARANG LINK. Pakai hanya link yang ada di bahan saya. Jika sebuah topik tidak punya video atau unduhan, hapus tombolnya. Setelah selesai, sebutkan topik mana yang belum punya link.
7. HTML STATIS. Semua bagian dan topik harus tertulis langsung di HTML. Jangan membuatnya lewat JavaScript, JSON, atau <template>.
8. TAB, SLIDE, ATAU AKORDEON. Semua bagian sebaiknya terlihat di satu halaman. Jika bagian disembunyikan, tombol yang membukanya wajib punya data-buka="Nama bagian" yang sama persis. Untuk akordeon pakai <details>. Semua topik di dalam bagian harus terlihat setelah bagiannya dibuka.
9. PENCARIAN. Sediakan satu <input type="search" id="q">. Saat diisi, sembunyikan topik yang tidak cocok dengan atribut hidden. Saat dikosongkan, tampilkan semuanya lagi.
10. SATU FILE. Semua CSS dan JavaScript ada di dalam file. Jangan memakai skrip CDN, Tailwind CDN, React, import, fetch, form, alert, localStorage, atau cookie. Gambar harus https:// atau data:.
11. HP DULU. Harus rapi di lebar 320px tanpa geser ke samping. Teks minimal 16px, tombol minimal tinggi 44px, kontras teks jelas.

YANG BEBAS
Warna, font, susunan kartu, ilustrasi, dan gaya boleh kamu rancang sendiri. Penanda data-bagian, data-topik, data-progress, data-video, dan id="q" tidak boleh diubah namanya.

KERANGKA YANG BENAR
Ganti semua teks berhuruf besar. Ulangi section dan article sesuai isi materi.

${LESSON_EXAMPLE}

PERIKSA SEBELUM MENGIRIM
- Setiap data-bagian unik dan punya minimal satu data-topik.
- Setiap data-topik punya tepat satu <div data-progress></div> yang kosong.
- Semua data-video berisi link YouTube asli dan semua href berisi alamat https:// asli.
- Tidak ada teks contoh seperti LINK_YOUTUBE atau LINK_UNDUHAN yang tersisa.
- Tidak ada <script src>, iframe, fetch, atau localStorage.
- Semua materi dari bahan saya masuk. Jangan dipotong, diringkas menjadi "dan seterusnya", atau diganti komentar.
Perbaiki dulu jika ada yang belum sesuai.

HASIL
Kirim satu file lengkap bernama materi.html. Jika tidak bisa mengirim file, tulis seluruh kode dalam satu blok kode, dari <!doctype html> sampai </html>.`;

export const newPrompt = () => `Buatkan satu halaman materi belajar interaktif berbahasa Indonesia untuk platform Eduwikan.

${RULES}

BAHAN MATERI SAYA
Judul: [isi judul]
Gaya tampilan: [isi, atau tulis "bebas"]
Isi materi, link video, dan link unduhan tiap topik:
[tempel di sini]`;

export const repairPrompt = (problems = []) => `Perbaiki file HTML materi yang saya lampirkan supaya semua fiturnya terbaca oleh platform Eduwikan.

Pertahankan seluruh isi, urutan, tampilan, judul topik, link, dan video yang sudah ada. Ubah hanya yang perlu supaya sesuai aturan. Jangan mengganti kata pada judul topik, karena progres member tersimpan berdasarkan judul itu. Jika isi dibuat lewat JavaScript atau JSON, tulis ulang menjadi HTML statis tanpa mengurangi isinya.
Jika ada tautan dengan href="latihan/..." dan atribut download, salin apa adanya bersama <h3> dan <code> di topiknya. Itu latihan Excel otomatis milik Eduwikan.
${problems.length ? '\nMASALAH YANG DITEMUKAN SISTEM\n' + problems.map((p) => '- ' + p).join('\n') + '\n' : ''}
${RULES}

FILE SAYA
[lampirkan file .html atau tempel kodenya di sini]`;

/** AI chats often wrap the page in a code block or add a sentence around it. */
export function extractHtml(text) {
  const start = text.search(/<!doctype html|<html[\s>]/i);
  const end = text.toLowerCase().lastIndexOf('</html>');
  return start < 0 || end < start ? '' : text.slice(start, end + 7);
}
