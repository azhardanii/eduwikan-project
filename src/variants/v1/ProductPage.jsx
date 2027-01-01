import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, ShoppingBag } from 'lucide-react';
import { linkProps } from '../../router';
import { formatRupiah } from '../../data/appData';
import { ACCESS_TYPES } from '../../data/catalog';
import { Footer, Navbar, buyProduct } from './V1Page';

const HOME_TITLE = 'Eduwikan.id: Belajar Excel, Template Bisnis & Persiapan Karier';

function Missing({ failed }) {
  return (
    <section className="mx-auto max-w-[720px] px-5 pb-24 pt-40 text-center">
      <h1 className="text-3xl font-extrabold tracking-tight">
        {failed ? 'Produk belum bisa dimuat' : 'Halaman tidak ditemukan'}
      </h1>
      <p className="mt-3 text-lg text-ew-muted">
        {failed
          ? 'Periksa koneksi internetmu, lalu muat ulang halaman ini.'
          : 'Alamatnya mungkin salah ketik, atau produknya sudah tidak dijual.'}
      </p>
      <a
        {...linkProps('/#produk')}
        className="mt-7 inline-flex min-h-12 items-center justify-center rounded-2xl bg-ew-navy px-7 py-3.5 font-bold text-white hover:bg-ew-navy-deep"
      >
        Lihat semua produk
      </a>
    </section>
  );
}

function Detail({ product, others }) {
  const { title, brand, tagline, price, features, contents, available } = product;
  const lines = product.description.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && l !== tagline);
  // Mayar products take their feature lines from the description, so show those once and in order.
  const points = features.every((f) => lines.includes(f.trim())) ? [] : features;
  const about = lines.filter((l) => !points.includes(l));
  const buy = (
    <button
      type="button"
      onClick={() => buyProduct(product)}
      className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-ew-yellow px-6 py-3.5 text-base font-bold text-ew-ink hover:bg-ew-yellow-hover"
    >
      <ShoppingBag className="h-5 w-5" aria-hidden="true" />
      {available ? 'Beli sekarang' : 'Lihat di dashboard'}
    </button>
  );
  return (
    <>
      <section className="bg-ew-navy pb-14 pt-32 text-white sm:pb-20 sm:pt-40">
        <div className="mx-auto grid max-w-[1216px] items-end gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_380px]">
          <div className="min-w-0">
            <p className="font-semibold text-ew-yellow">{brand}</p>
            <h1 className="mt-3 break-words text-[34px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-5xl lg:text-[56px]">
              {title}
            </h1>
            {tagline && <p className="mt-5 max-w-[620px] text-lg leading-relaxed text-white/85">{tagline}</p>}
          </div>
          <div className="rounded-3xl bg-white/10 p-6">
            <p className="text-4xl font-extrabold tracking-tight">{formatRupiah(price)}</p>
            <p className="mt-1 text-[15px] text-white/80">Sekali bayar</p>
            <div className="mt-5">{buy}</div>
            <p className="mt-4 text-sm leading-relaxed text-white/80">
              Masuk dengan Google, lalu bayar. Materi terbuka setelah pembayaran lunas.
            </p>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-[1216px] gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-20">
        {(points.length > 0 || about.length > 0) && (
          <div className="min-w-0">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Tentang produk ini</h2>
            {points.length > 0 && (
              <ul className="mt-6 space-y-3">
                {points.map((f) => (
                  <li key={f} className="flex gap-3 text-[17px] leading-relaxed">
                    <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-ew-navy" aria-hidden="true" />
                    <span className="min-w-0 break-words">{f}</span>
                  </li>
                ))}
              </ul>
            )}
            {about.map((line, i) => (
              <p key={i} className="mt-4 break-words text-[17px] leading-relaxed text-ew-muted">
                {line}
              </p>
            ))}
          </div>
        )}
        {contents.length > 0 && (
          <div className="min-w-0">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Yang kamu dapatkan</h2>
            <ul className="mt-6 divide-y divide-ew-line border-y border-ew-line">
              {contents.map((c, i) => (
                <li key={i} className="flex items-baseline justify-between gap-4 py-4">
                  <span className="min-w-0 break-words text-[17px] font-semibold">{c.title}</span>
                  <span className="shrink-0 text-sm text-ew-muted">
                    {c.type === 'career' ? 'Alat bantu' : ACCESS_TYPES[c.type]?.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
      {others.length > 0 && (
        <section className="bg-ew-bg py-14 sm:py-20">
          <div className="mx-auto max-w-[1216px] px-5 sm:px-8">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Produk lain</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {others.map((p) => (
                <li key={p.id}>
                  <a
                    {...linkProps('/' + p.slug)}
                    className="flex h-full min-h-16 items-center justify-between gap-4 rounded-2xl border border-ew-line bg-white p-5 hover:border-ew-navy"
                  >
                    <span className="min-w-0">
                      <span className="block break-words font-bold">{p.title}</span>
                      <span className="mt-1 block text-ew-muted">{formatRupiah(p.price)}</span>
                    </span>
                    <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <div className="sticky bottom-0 z-40 flex items-center gap-4 border-t border-ew-line bg-white px-5 py-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden">
        <p className="shrink-0 text-lg font-extrabold">{formatRupiah(price)}</p>
        {buy}
      </div>
    </>
  );
}

export function ProductPage({ slug, onOpenLogin }) {
  const [products, setProducts] = useState(null);
  useEffect(() => {
    let active = true;
    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : Promise.reject(Error('Catalog unavailable'))))
      .then((rows) => active && setProducts(rows))
      .catch(() => active && setProducts(false));
    return () => {
      active = false;
    };
  }, []);
  const product = products && products.find((p) => p.slug === slug.toLowerCase() || p.id === slug);
  useEffect(() => {
    if (product) document.title = product.title + ' | Eduwikan';
    return () => {
      document.title = HOME_TITLE;
    };
  }, [product]);
  return (
    <div className="min-h-screen bg-white font-sans text-ew-ink">
      <Navbar onOpenLogin={onOpenLogin} home="/" />
      <main className="min-h-[70vh]">
        {products === null ? (
          <p role="status" className="pb-24 pt-40 text-center">
            Memuat produk…
          </p>
        ) : product ? (
          <Detail key={product.id} product={product} others={products.filter((p) => p !== product)} />
        ) : (
          <Missing failed={products === false} />
        )}
      </main>
      <Footer onOpenLogin={onOpenLogin} home="/" />
    </div>
  );
}
