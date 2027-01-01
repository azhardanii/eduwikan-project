const isFull = (url) => /^(https?:|data:|blob:|\/\/)/i.test(url);

/** What an uploaded landing page is called and what will not work once it is online. */
export function checkLanding(source, fileName, mayarUrl) {
  const page = new DOMParser().parseFromString(source, 'text/html');
  const mayarPath = mayarUrl?.split('?')[0].replace(/\/+$/, '');
  const buy = [...page.querySelectorAll('[data-beli], a[href]')].some((el) => {
    const href = el.getAttribute('href')?.trim() || '';
    return el.matches('[data-beli]') || /^#beli$/i.test(href) || (mayarPath && href.split('?')[0].replace(/\/+$/, '') === mayarPath);
  });
  const files = [...page.querySelectorAll('img[src], script[src], link[rel~="stylesheet"][href], video[src], source[src]')]
    .map((el) => (el.getAttribute('src') || el.getAttribute('href')).trim())
    .filter((url) => url && !isFull(url));
  return {
    title: (page.title.replace(/\s+/g, ' ').trim() || fileName.replace(/\.html?$/i, '')).slice(0, 240),
    notes: [
      files.length &&
        `${files.length} gambar atau berkas tidak akan muncul karena tidak ikut terunggah: ${files.slice(0, 3).join(', ')}${files.length > 3 ? ', dan lainnya' : ''}. Pakai link gambar https:// atau gabungkan gambarnya ke dalam file HTML.`,
      !buy && 'File ini belum punya tombol beli, jadi sistem menampilkan tombol Beli di bagian bawah layar.',
    ].filter(Boolean),
  };
}
