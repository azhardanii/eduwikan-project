const escape = (value) => String(value).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');

export function verificationPage(res, status, data) {
  const valid = status === 200;
  const heading = valid
    ? 'Sertifikat terverifikasi'
    : status === 404
      ? 'Sertifikat tidak ditemukan'
      : 'Verifikasi tertunda';
  const message = valid
    ? 'Cocokkan nama, nomor, dan hasil di bawah ini dengan sertifikat yang Anda terima.'
    : status === 404
      ? 'Kode ini tidak cocok dengan sertifikat yang diterbitkan Eduwikan. Pindai ulang kode QR pada dokumen asli atau minta tautan dari pemilik sertifikat.'
      : 'Data sertifikat belum bisa diperiksa. Muat ulang halaman ini beberapa saat lagi.';
  const field = (label, value) => `<div><dt>${label}</dt><dd>${escape(value)}</dd></div>`;
  res
    .status(status)
    .set({
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
      'Content-Security-Policy':
        "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'",
    })
    .type('html').send(`<!doctype html>
<html lang="id"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="/favicon.ico" sizes="32x32 48x48">
<link rel="icon" type="image/png" href="/images/logo-eduwikan.png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<title>${heading} · Eduwikan</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f0f5fb;color:#102b50;font:16px/1.5 system-ui,sans-serif}
main{width:min(92%,610px);margin:clamp(20px,6vh,70px) auto}
header,footer{display:flex;align-items:center;justify-content:space-between;gap:10px}
a{display:flex;align-items:center;gap:9px;font-size:16px;font-weight:850;text-decoration:none;color:#102b50}
header span,footer,dt,p{color:#516883;font-size:14px}
article{background:white;border:1px solid #dae4f0;box-shadow:0 12px 45px #112e5810;border-radius:20px;overflow:hidden;margin:20px 0}
section{padding:clamp(20px,5vw,34px)}
.banner{background:radial-gradient(ellipse at right bottom,#126078,transparent 70%),#0c2851;color:white;border-bottom:4px solid #ffd32a}
svg{display:block;width:48px;height:48px}
h1{font-size:clamp(22px,5vw,31px);letter-spacing:-.035em;line-height:1.2;margin:15px 0 8px}
p{margin:0;color:#e5effd;max-width:54ch;line-height:1.6}
dl{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:18px}
dl div:nth-child(-n+3){grid-column:1/-1}
dl div:nth-child(3){border-block:1px solid #dee6f0;padding:18px 0}
dd{font-size:17px;font-weight:650;overflow-wrap:anywhere;margin:3px 0 0}
dl div:first-child dd{font-size:24px;line-height:1.25}
dl div:nth-child(3) dd{font:600 16px/1.5 ui-monospace,monospace}
footer{font-size:13px;flex-wrap:wrap}
@media(max-width:450px){header span{font-size:12px}dd{font-size:16px}dl{gap:14px}}
</style></head>
<body><main>
<header><a href="/"><img src="/images/logo-eduwikan.png" alt="" width="38" height="38">EDUWIKAN</a><span>Verifikasi sertifikat</span></header>
<article><section class="banner">
<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path fill="${valid ? '#75edc1' : '#ffda70'}" d="M24 2 43 9v12c0 12-9 20-19 25C14 41 5 33 5 21V9Z"/><path stroke="#0c2851" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="${valid ? 'M15 23l6 6 12-13' : 'M24 14v10m0 7v.1'}"/></svg>
<h1>${heading}</h1><p>${message}</p></section>
${
  valid
    ? `<section><dl>
${field('Nama penerima', data.nama)}
${field('Kuis', data.title)}
${field('Nomor sertifikat', data.no)}
${field('Materi', data.subject)}
${field('Tanggal terbit', data.tgl)}
${field('Skor', data.skor + ' / 100')}
${field('Predikat', data.pred)}
</dl></section>`
    : ''
}</article>
<footer><span>Eduwikan.id</span><span>Penerbit · Eduwikan</span></footer>
</main></body></html>`);
}
