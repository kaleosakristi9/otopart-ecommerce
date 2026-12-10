import { History, Search, ShieldCheck, ShoppingCart, Store } from 'lucide-react';
import { AppMode } from '../types/store';

interface NavbarProps {
  mode: AppMode;
  onToggleMode: (mode: AppMode) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  cartCount: number;
  orderCount: number;
  onOpenCart: () => void;
  onOpenOrders: () => void;
}

export function Navbar({
  mode,
  onToggleMode,
  searchQuery,
  onSearchChange,
  cartCount,
  orderCount,
  onOpenCart,
  onOpenOrders,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B0D10]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:gap-8">
        {/* Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onToggleMode('storefront');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-white sm:text-2xl"
        >
          MotoPart <span className="text-red-500">Store</span>
        </a>

        {/* Real-time Search Bar (Desktop Storefront) */}
        {mode === 'storefront' ? (
          <div className="hidden max-w-md flex-1 md:block">
            <label htmlFor="desktop-search" className="sr-only">
              Cari spare part atau tipe motor
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
                aria-hidden="true"
              />
              <input
                id="desktop-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari Proper, WRC, WRX, Arumi, Motul, RCB..."
                className="h-10 w-full rounded-lg border border-white/10 bg-[#14171D] pr-4 pl-10 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
              />
            </div>
          </div>
        ) : (
          <div className="hidden flex-1 md:block" />
        )}

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            onClick={onOpenOrders}
            aria-label={`Riwayat Pesanan${orderCount > 0 ? `, ${orderCount} transaksi` : ''}`}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 bg-[#14171D] px-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/20 hover:bg-[#1B2028] sm:gap-2 sm:px-3.5 sm:text-sm"
          >
            <History className="h-4 w-4 text-orange-400" aria-hidden="true" />
            <span className="hidden sm:inline">Riwayat Pesanan</span>
            {orderCount > 0 && (
              <span className="font-mono-num text-xs text-zinc-300">({orderCount})</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onToggleMode(mode === 'storefront' ? 'admin' : 'storefront')}
            className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold transition-colors sm:gap-2 sm:px-3.5 sm:text-sm ${
              mode === 'admin'
                ? 'border-orange-500/40 bg-orange-500/15 text-orange-300 hover:bg-orange-500/25'
                : 'border-white/10 bg-[#14171D] text-zinc-200 hover:border-white/20 hover:bg-[#1B2028]'
            }`}
          >
            {mode === 'admin' ? (
              <>
                <Store className="h-4 w-4" aria-hidden="true" />
                <span className="sm:hidden">Toko</span>
                <span className="hidden sm:inline">Mode Pembeli</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4 text-red-400" aria-hidden="true" />
                <span className="sm:hidden">Admin</span>
                <span className="hidden sm:inline">Mode Admin</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Keranjang Belanja, ${cartCount} barang`}
            data-testid="cart-button"
            className="relative inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-red-600 px-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-500 sm:gap-2 sm:px-4"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Keranjang</span>
            <span
              data-testid="cart-badge"
              className="font-mono-num inline-flex min-w-[22px] items-center justify-center rounded-md bg-black/35 px-1.5 py-0.5 text-xs font-bold text-white"
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
