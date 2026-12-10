import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { CartItem, Product, ShippingMethod } from '../types/store';
import { calculateCartTotals, formatRupiah, SHIPPING_RATES } from '../utils/storeLogic';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  shippingMethod: ShippingMethod;
  onShippingMethodChange: (method: ShippingMethod) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  products,
  shippingMethod,
  onShippingMethodChange,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const totals = calculateCartTotals(cart, products, shippingMethod);
  const resolvedItems = cart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      if (!product) return null;
      return { entry, product };
    })
    .filter((item): item is { entry: CartItem; product: Product } => item !== null);

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/12 bg-[#12151B] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-red-500" aria-hidden="true" />
            <h2 id="cart-drawer-title" className="text-lg font-bold text-white">
              Keranjang Belanja
            </h2>
            <span className="font-mono-num text-xs text-zinc-400">
              ({totals.totalItems} item)
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang belanja"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#1B2028] text-zinc-300 transition-colors hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {resolvedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-white/10 bg-[#181C24]">
                <ShoppingBag className="h-6 w-6 text-zinc-500" aria-hidden="true" />
              </div>
              <p className="mt-4 text-base font-semibold text-white">
                Keranjang Belanja Kosong
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-zinc-400">
                Tambahkan spare part motor pilihan Anda dari katalog untuk melanjutkan ke
                pembayaran.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 h-10 rounded-lg bg-red-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-red-500"
              >
                Jelajahi Katalog
              </button>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-white/8">
              {resolvedItems.map(({ entry, product }) => {
                const maxReached = entry.quantity >= product.stock;
                const itemSubtotal = product.price * entry.quantity;
                return (
                  <div
                    key={product.id}
                    data-testid={`cart-item-${product.id}`}
                    className="flex gap-3.5 py-4 first:pt-0"
                  >
                    <ProductVisual
                      src={product.image}
                      alt={product.name}
                      brand={product.brand}
                      compact
                      className="h-20 w-20 shrink-0 rounded-lg border border-white/10"
                    />
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-white">
                            {product.name}
                          </h3>
                          <p className="font-mono-num mt-0.5 text-xs text-zinc-400">
                            {formatRupiah(product.price)} / unit
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          aria-label={`Hapus ${product.name} dari keranjang`}
                          className="shrink-0 rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="flex items-center rounded-md border border-white/12 bg-[#0B0D10]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, -1)}
                            aria-label={`Kurangi jumlah ${product.name}`}
                            className="flex h-8 w-8 items-center justify-center text-zinc-300 transition-colors hover:text-white"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="font-mono-num w-8 text-center text-xs font-semibold text-white">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={maxReached}
                            onClick={() => onUpdateQty(product.id, 1)}
                            aria-label={`Tambah jumlah ${product.name}`}
                            className="flex h-8 w-8 items-center justify-center text-zinc-300 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="font-mono-num block text-sm font-bold text-white">
                            {formatRupiah(itemSubtotal)}
                          </span>
                          {maxReached && (
                            <span className="text-[11px] text-orange-400">
                              Maks. stok ({product.stock})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Drawer Footer Summary */}
        {resolvedItems.length > 0 && (
          <div className="border-t border-white/10 bg-[#0E1116] p-5">
            {/* Shipping Method Selector */}
            <div>
              <label
                htmlFor="cart-shipping-method"
                className="block text-xs font-medium text-zinc-300"
              >
                Pilihan Layanan Pengiriman
              </label>
              <select
                id="cart-shipping-method"
                value={shippingMethod}
                onChange={(e) => onShippingMethodChange(e.target.value as ShippingMethod)}
                className="mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#161A22] px-3 text-sm text-zinc-100 focus:border-red-500 focus:outline-none"
              >
                {(Object.keys(SHIPPING_RATES) as ShippingMethod[]).map((key) => {
                  const rate = SHIPPING_RATES[key];
                  return (
                    <option key={key} value={key}>
                      {rate.label} ({rate.eta}) — {formatRupiah(rate.cost)}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="mt-4 space-y-2 border-t border-white/10 pt-3 text-sm">
              <div className="flex items-center justify-between text-zinc-300">
                <span>Subtotal Produk</span>
                <span className="font-mono-num font-medium text-white">
                  {formatRupiah(totals.subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-zinc-300">
                <span>Ongkos Kirim ({shippingMethod})</span>
                <span className="font-mono-num font-medium text-white">
                  {formatRupiah(totals.shippingCost)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-base font-bold text-white">
                <span>Total Keseluruhan</span>
                <span data-testid="cart-grand-total" className="font-mono-num text-orange-400">
                  {formatRupiah(totals.total)}
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClearCart}
                className="h-11 shrink-0 whitespace-nowrap rounded-lg border border-white/12 bg-[#161A22] px-4 text-xs font-semibold text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
              >
                Kosongkan Keranjang
              </button>
              <button
                type="button"
                onClick={onProceedToCheckout}
                className="h-11 flex-1 whitespace-nowrap rounded-lg bg-red-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-500"
              >
                Lanjut ke Pembayaran
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
