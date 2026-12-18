import { ArrowUpRight, CheckCircle2, FolderOpen, Lock } from 'lucide-react';
import { PRODUCTS } from '../../data/eduwikanData';
import { PRODUCT_DRIVE_LINKS, PRODUCT_IMAGES } from '../../data/memberDummyData';

const ACCESS_PRODUCTS = PRODUCTS.slice(0, 4);

export function DashboardAccessTab({ member, onCheckoutProduct }) {
  return (
    <div className="space-y-6 animate-fade-slide">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-edu-ink">Akses Produk</h1>
        <p className="mt-1 text-xs text-edu-slate sm:text-sm">
          Produk yang sudah dibeli dapat langsung dibuka materinya. Produk yang belum dimiliki
          terkunci dan dapat dibeli kapan saja.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {ACCESS_PRODUCTS.map((product) => {
          const isUnlocked = member.unlockedProductIds.includes(product.id);
          const accessUrl = PRODUCT_DRIVE_LINKS[product.id];

          if (isUnlocked) {
            return (
              <a
                key={product.id}
                href={accessUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col overflow-hidden rounded-3xl border border-edu-ocean/15 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-float"
              >
                <div className="relative h-48 overflow-hidden bg-edu-ocean-soft">
                  <img
                    src={PRODUCT_IMAGES[product.id]}
                    alt={product.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-edu-ocean-deep/75 via-edu-ocean-deep/15 to-transparent" />
                  <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-edu-sun px-3 py-1 text-[11px] font-extrabold text-edu-ink shadow-sm">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Sudah Dibeli</span>
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h2 className="text-lg font-bold text-edu-ink group-hover:text-edu-ocean transition-colors">
                      {product.title}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-edu-slate">
                      {product.subtitle}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-edu-ocean/10 pt-4">
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-edu-ocean">
                      <FolderOpen className="h-4 w-4" />
                      <span>Buka Materi Sekarang</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-edu-ocean transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </a>
            );
          }

          return (
            <div
              key={product.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
            >
              <div className="relative h-48 overflow-hidden bg-gray-100">
                <img
                  src={PRODUCT_IMAGES[product.id]}
                  alt={product.title}
                  className="h-full w-full object-cover grayscale opacity-75"
                />
                <div className="absolute inset-0 bg-gray-900/45 flex items-center justify-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/95 text-gray-800 shadow-lg">
                    <Lock className="h-6 w-6" />
                  </div>
                </div>
                <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-gray-900/80 px-3 py-1 text-[11px] font-bold text-white">
                  <Lock className="h-3 w-3" />
                  <span>Terkunci</span>
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div className="grayscale">
                  <h2 className="text-lg font-bold text-gray-800">{product.title}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
                    {product.subtitle}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                  <span className="text-[11px] font-semibold text-gray-400">
                    Belum dimiliki
                  </span>
                  <button
                    type="button"
                    onClick={() => onCheckoutProduct(product)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-edu-ocean px-5 py-2 text-xs font-bold text-white transition-all hover:bg-edu-sun hover:text-edu-ink"
                  >
                    <span>Dapatkan Akses</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
