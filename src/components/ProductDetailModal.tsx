import { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { Product } from '../types/store';
import { formatRupiah } from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  if (!product) return null;

  const isOutOfStock = product.stock <= 0;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-white/12 bg-[#14171D] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail produk"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#0B0D10]/80 text-zinc-300 transition-colors hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Image */}
          <div className="bg-[#111419] md:col-span-5">
            <ProductVisual
              src={product.image}
              alt={product.name}
              brand={product.brand}
              className="aspect-[4/3] h-full w-full md:aspect-auto md:min-h-[320px]"
            />
          </div>

          {/* Info & Purchase Module */}
          <div className="flex flex-col justify-between p-6 md:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                <span className="font-semibold text-white">{product.brand}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-orange-400">
                  {product.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">{product.sku}</span>
              </div>

              <h2
                id="detail-modal-title"
                className="mt-2 text-xl font-bold leading-snug text-white sm:text-2xl"
              >
                {product.name}
              </h2>

              <p className="mt-1.5 text-sm text-zinc-400">
                Kompatibilitas:{' '}
                <span className="font-medium text-zinc-200">{product.compatibility}</span>
              </p>

              <div className="mt-4 flex items-baseline justify-between border-y border-white/10 py-3">
                <span className="font-mono-num text-2xl font-bold text-white">
                  {formatRupiah(product.price)}
                </span>
                <span
                  className={`font-mono-num text-xs font-semibold ${
                    isOutOfStock
                      ? 'text-red-400'
                      : product.stock < 5
                        ? 'text-orange-400'
                        : 'text-emerald-400'
                  }`}
                >
                  {isOutOfStock ? 'Stok Habis' : `Tersedia ${product.stock} unit`}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                {product.description}
              </p>

              {product.specs && product.specs.length > 0 && (
                <dl className="mt-5 divide-y divide-white/8 rounded-lg border border-white/10 bg-[#0E1116] px-4">
                  {product.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-center justify-between gap-4 py-2.5 text-xs"
                    >
                      <dt className="text-zinc-400">{spec.label}</dt>
                      <dd className="text-right font-medium text-zinc-100">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            {/* Qty + Add CTA */}
            <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
              <div className="flex items-center rounded-lg border border-white/12 bg-[#0E1116]">
                <button
                  type="button"
                  disabled={isOutOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah beli"
                  className="flex h-11 w-10 items-center justify-center text-zinc-300 transition-colors hover:text-white disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span
                  data-testid="detail-qty-value"
                  className="font-mono-num w-10 text-center text-sm font-semibold text-white"
                >
                  {isOutOfStock ? 0 : quantity}
                </span>
                <button
                  type="button"
                  disabled={isOutOfStock || quantity >= product.stock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Tambah jumlah beli"
                  className="flex h-11 w-10 items-center justify-center text-zinc-300 transition-colors hover:text-white disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => {
                  onAddToCart(product, quantity);
                  onClose();
                }}
                className={`inline-flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 text-sm font-semibold transition-colors ${
                  isOutOfStock
                    ? 'cursor-not-allowed bg-zinc-800 text-zinc-500'
                    : 'bg-red-600 text-white hover:bg-red-500'
                }`}
              >
                {isOutOfStock ? 'Stok Habis' : '+ Tambah ke Keranjang'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
