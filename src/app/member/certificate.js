import qrcode from 'qrcode-generator';
import background from './certificate.webp';
const muat = (s) =>
  new Promise((r, x) => {
    const i = new Image();
    i.onload = () => r(i);
    i.onerror = x;
    i.src = s;
  });
const aset = Promise.all([
  muat(background),
  document.fonts.load('400 30px Ser'),
  document.fonts.load('600 80px Ser'),
]);
function gambar(cv, d, bg) {
  const g = cv.getContext('2d'),
    z = cv.width / 1536;
  g.setTransform(z, 0, 0, z, 0, 0);
  g.drawImage(bg, 0, 0, 1536, 1024);
  const T = (t, x, y, w, u, max, sp = 0) => {
    g.fillStyle = '#050505';
    g.textAlign = 'center';
    do {
      g.font = `${w} ${u}px Ser,Georgia,serif`;
      if ('letterSpacing' in g) g.letterSpacing = sp + 'px';
      u -= 1;
    } while (g.measureText(t).width > max && u > 20);
    g.fillText(t, x, y, max);
    g.strokeStyle = '#050505';
    g.lineWidth = w > 500 ? 1.1 : 0.45;
    g.strokeText(t, x, y, max);
  };
  T('Nomor: ' + d.no, 769, 305, 400, 30.5, 620, 0.6);
  T(d.nama, 784, 490, 600, 89, 840, -2.4);
  T(`Atas partisipasinya mengikuti tes ${d.subject} secara online`, 769, 587, 400, 32.5, 980, 0.35);
  T(`tanggal ${d.tgl} yang diselenggarakan oleh Eduwikan.id`, 769, 630, 400, 32.5, 980, 0.1);
  T(`dengan score ${d.skor} dan predikat ${d.pred}.`, 769, 672, 400, 32.5, 980, 0.1);
  const q = qrcode(0, 'M');
  q.addData(d.url);
  q.make();
  const n = q.getModuleCount(),
    m = Math.max(1, Math.floor((143 * z) / n)),
    x = Math.round(1282.5 * z - (n * m) / 2),
    y = Math.round(820 * z - (n * m) / 2);
  g.setTransform(1, 0, 0, 1, 0, 0);
  // A four-module quiet zone keeps the frame clear of the QR.
  g.fillStyle = '#fff';
  g.fillRect(x - 4 * m, y - 4 * m, (n + 8) * m, (n + 8) * m);
  g.fillStyle = '#000';
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect(x + c * m, y + r * m, m, m);
}
export async function drawCertificate(d, url) {
  const [bg] = await aset;
  const c = document.createElement('canvas');
  c.width = 3072;
  c.height = 2048;
  gambar(c, { ...d, url }, bg);
  return c;
}
