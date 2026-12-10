import { Eye } from 'lucide-react';
import { BRAND_BADGE_LABEL } from '../data/seedProducts';
import { Product } from '../types/store';
import { formatRupiah } from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  onViewDetail: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({ product, onViewDetail, onAddToCart }: ProductCardProps) {
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock < 5;
  const brandLabel = BRAND_BADGE_LABEL[product.brand] ?? product.brand;

  return (
    <article
      data-testid={`product-card-${product.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#14171D] transition-transform duration-200 hover:-translate-y-0.5 hover:border-white/20"
    >
      {/* 4:3 Product Image + Brand Badge */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#111419]">
        <ProductVisual
          src={product.image}
          alt={product.name}
          brand={product.brand}
          className="h-full w-full"
        />
        <span
          data-testid={`brand-badge-${product.id}`}
          className="font-mono-num absolute top-3 left-3 rounded border border-white/20 bg-[#0B0D10]/85 px-2 py-0.5 text-[11px] font-bold tracking-wider text-zinc-100 backdrop-blur-sm"
        >
          {brandLabel}
        </span>
        {isOutOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-[1px]">
            <span className="border border-white/20 bg-black/80 px-3 py-1 text-xs font-semibold tracking-wider text-zinc-200">
              Stok Habis
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        {/* Clean Unboxed Metadata */}
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <span className="font-medium text-orange-400">{product.category}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{product.compatibility}</span>
        </div>

        <h3 className="mt-2 line-clamp-2 text-base font-semibold leading-snug text-white">
          {product.name}
        </h3>

        <div className="mt-4 flex items-baseline justify-between gap-2 pt-2">
          <span className="font-mono-num text-lg font-bold text-white">
            {formatRupiah(product.price)}
          </span>
          <span
            className={`font-mono-num text-xs font-medium ${
              isOutOfStock
                ? 'text-red-400'
                : isLowStock
                  ? 'text-orange-400'
                  : 'text-zinc-400'
            }`}
          >
            {isOutOfStock ? 'Stok: 0' : `Stok: ${product.stock}`}
          </span>
        </div>

        {/* Actions */}
        <div className="mt-4 flex items-center gap-2.5 border-t border-white/8 pt-4">
          <button
            type="button"
            onClick={() => onViewDetail(product)}
            aria-label={`Detail ${product.name}`}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-white/12 bg-[#1B2028] px-3.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Detail</span>
          </button>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => onAddToCart(product)}
            className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors ${
              isOutOfStock
                ? 'cursor-not-allowed bg-zinc-800 text-zinc-500'
                : 'bg-red-600 text-white hover:bg-red-500'
            }`}
          >
            <span>{isOutOfStock ? 'Stok Habis' : '+ Tambah ke Keranjang'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
