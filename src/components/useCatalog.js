import { useEffect, useState } from 'react';
import { navigate } from '../router';

/** Products on sale: null while loading, false when the catalog cannot be reached. */
export function useCatalog() {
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
  return products;
}

// Members go straight to the payment popup. Everyone else signs in first and then lands there.
export const buyProduct = (product) =>
  navigate(product.available ? '/login?buy=' + encodeURIComponent(product.id) : '/dashboard/p/' + product.id);

/** The browser looks for #produk before the page is drawn, so scroll again afterwards. */
export function useHashScroll() {
  useEffect(() => {
    if (/^#[\w-]+$/.test(location.hash)) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);
}

/** Says why no products are shown yet. */
export const catalogMessage = (products) =>
  products === null
    ? 'Memuat produk…'
    : products === false
      ? 'Katalog belum bisa dimuat. Coba muat ulang halaman.'
      : products.length
        ? ''
        : 'Belum ada produk yang dijual.';
