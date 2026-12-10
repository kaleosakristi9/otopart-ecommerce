import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Search, Wrench } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { HeroBanner } from './components/HeroBanner';
import { Navbar } from './components/Navbar';
import { OrderHistoryModal } from './components/OrderHistoryModal';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ToastContainer } from './components/ToastContainer';
import { BRAND_OPTIONS, DEFAULT_HERO_BANNER_IMAGE } from './data/seedProducts';
import {
  AppMode,
  CartItem,
  FilterBrand,
  FilterCategory,
  Order,
  OrderStatus,
  Product,
  ShippingMethod,
  ToastMessage,
  ToastType,
} from './types/store';
import {
  loadCart,
  loadOrders,
  loadProducts,
  loadStoreSettings,
  resetProductsToSeed,
  saveCart,
  saveOrders,
  saveProducts,
  saveStoreSettings,
} from './utils/storage';
import {
  addToCart,
  applyOrderStockDeduction,
  filterProducts,
  removeFromCart,
  updateCartQuantity,
} from './utils/storeLogic';

const FILTER_CATEGORIES: FilterCategory[] = [
  'Semua',
  'Mesin & CVT',
  'Knalpot',
  'Kaki-kaki & Rem',
  'Aksesoris',
];

export default function App() {
  const [mode, setMode] = useState<AppMode>('storefront');
  const [products, setProducts] = useState<Product[]>(() => loadProducts());
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());
  const [adminWhatsapp, setAdminWhatsapp] = useState<string>(
    () => loadStoreSettings().adminWhatsapp
  );
  const [heroBannerImage, setHeroBannerImage] = useState<string>(
    () => loadStoreSettings().heroBannerImage
  );

  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('Semua');
  const [selectedBrand, setSelectedBrand] = useState<FilterBrand>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('Reguler');

  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const catalogRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    saveProducts(products);
  }, [products]);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    saveStoreSettings({ adminWhatsapp, heroBannerImage });
  }, [adminWhatsapp, heroBannerImage]);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const filteredProducts = useMemo(
    () =>
      filterProducts(products, {
        category: selectedCategory,
        brand: selectedBrand,
        search: searchQuery,
      }),
    [products, selectedCategory, selectedBrand, searchQuery]
  );

  const totalCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const activeDetailProduct = useMemo(
    () =>
      detailProduct
        ? products.find((p) => p.id === detailProduct.id) ?? detailProduct
        : null,
    [detailProduct, products]
  );

  const handleAddToCart = (product: Product, qtyToAdd = 1) => {
    const result = addToCart(cart, products, product.id, qtyToAdd);
    if (result.status === 'out_of_stock') {
      showToast('Stok produk habis.', 'warning');
      return;
    }
    if (result.status === 'max_reached') {
      showToast(`Jumlah di keranjang sudah mencapai batas stok (${product.stock}).`, 'warning');
      return;
    }
    if (result.status === 'added') {
      setCart(result.cart);
      showToast('Berhasil ditambahkan ke keranjang', 'success');
    }
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart((prev) => updateCartQuantity(prev, products, productId, delta));
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => removeFromCart(prev, productId));
    showToast('Produk dihapus dari keranjang.', 'info');
  };

  const handleClearCart = () => {
    setCart([]);
    showToast('Keranjang belanja dikosongkan.', 'info');
  };

  const handleCreatePendingOrder = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
  };

  const handleConfirmOrderPayment = (orderId: string) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder) return;

    const confirmedStatus: OrderStatus =
      targetOrder.paymentMethod === 'COD' ? 'COD - Diproses' : 'Lunas / Diproses';

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: confirmedStatus } : o))
    );
    setProducts((prev) => applyOrderStockDeduction(prev, targetOrder.items));
    setCart([]);
    showToast(
      `Pembayaran ${targetOrder.invoiceNumber} berhasil dikonfirmasi!`,
      'success'
    );
  };

  const handleSaveAdminProduct = (savedProduct: Product, isEdit: boolean) => {
    if (isEdit) {
      setProducts((prev) =>
        prev.map((p) => (p.id === savedProduct.id ? savedProduct : p))
      );
      showToast(`Produk "${savedProduct.name}" berhasil diperbarui.`, 'success');
    } else {
      setProducts((prev) => [savedProduct, ...prev]);
      showToast(`Spare part "${savedProduct.name}" berhasil ditambahkan.`, 'success');
    }
  };

  const handleDeleteAdminProduct = (productId: string) => {
    const target = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    showToast(
      target ? `"${target.name}" berhasil dihapus.` : 'Produk berhasil dihapus.',
      'info'
    );
  };

  const handleResetProducts = () => {
    const fresh = resetProductsToSeed();
    setProducts(fresh);
    setCart([]);
    showToast('Data katalog berhasil dikembalikan ke pengaturan awal.', 'info');
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    showToast(`Status pesanan diubah menjadi "${status}".`, 'success');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0D10] text-zinc-100">
      <Navbar
        mode={mode}
        onToggleMode={setMode}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={totalCartCount}
        orderCount={orders.length}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenOrders={() => setIsOrdersOpen(true)}
      />

      {mode === 'admin' ? (
        <div className="flex-1">
          <AdminDashboard
            products={products}
            orders={orders}
            adminWhatsapp={adminWhatsapp}
            heroBannerImage={heroBannerImage}
            onUpdateAdminWhatsapp={(phone) => {
              setAdminWhatsapp(phone);
              showToast('Nomor WhatsApp Admin Toko berhasil disimpan.', 'success');
            }}
            onUpdateHeroBanner={(imageUrl) => {
              setHeroBannerImage(imageUrl);
              showToast('Gambar Hero Banner berhasil disimpan.', 'success');
            }}
            onResetHeroBanner={() => {
              setHeroBannerImage(DEFAULT_HERO_BANNER_IMAGE);
              showToast('Gambar Hero Banner dikembalikan ke default.', 'info');
            }}
            onSaveProduct={handleSaveAdminProduct}
            onDeleteProduct={handleDeleteAdminProduct}
            onResetProducts={handleResetProducts}
            onUpdateOrderStatus={handleUpdateOrderStatus}
          />
        </div>
      ) : (
        <main className="flex-1">
          <HeroBanner
            bannerImage={heroBannerImage}
            onExploreCatalog={() => {
              catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
          />

          {/* Catalog Section */}
          <section
            ref={catalogRef}
            id="katalog"
            className="mx-auto max-w-7xl px-4 py-10 sm:px-6"
            aria-label="Katalog Spare Part Motor"
          >
            {/* Mobile Search + Category Filter Toolbar */}
            <div className="flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Katalog Spare Part &amp; Aksesoris
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Menampilkan{' '}
                  <span className="font-mono-num font-semibold text-zinc-200">
                    {filteredProducts.length}
                  </span>{' '}
                  dari {products.length} produk tersedia
                </p>
              </div>

              {/* Mobile search input */}
              <div className="md:hidden">
                <label htmlFor="mobile-search" className="sr-only">
                  Cari spare part atau tipe motor
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
                    aria-hidden="true"
                  />
                  <input
                    id="mobile-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari knalpot, roller CVT, NMAX..."
                    className="h-10 w-full rounded-lg border border-white/10 bg-[#14171D] pr-4 pl-10 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Category Filter Tabs */}
              <div
                className="flex flex-wrap items-center gap-1.5 rounded-lg border border-white/10 bg-[#14171D] p-1"
                role="group"
                aria-label="Filter Kategori Produk"
              >
                {FILTER_CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`h-9 shrink-0 whitespace-nowrap rounded-md px-3.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-red-600 text-white'
                          : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Brand Filter Bar */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-zinc-400">Filter Brand:</span>
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Filter Brand Produk"
              >
                {(['Semua', ...BRAND_OPTIONS] as FilterBrand[]).map((brand) => {
                  const active = selectedBrand === brand;
                  return (
                    <button
                      key={brand}
                      type="button"
                      onClick={() => setSelectedBrand(brand)}
                      className={`h-8 shrink-0 whitespace-nowrap rounded-md border px-3 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-orange-500/60 bg-orange-500/15 text-orange-300'
                          : 'border-white/10 bg-[#14171D] text-zinc-300 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {brand === 'Semua' ? 'Semua Brand' : brand}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Product Grid */}
            {filteredProducts.length === 0 ? (
              <div className="mt-10 flex flex-col items-center justify-center rounded-xl border border-white/10 bg-[#14171D] px-6 py-16 text-center">
                <Wrench className="h-10 w-10 text-zinc-500" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-bold text-white">
                  Spare Part Tidak Ditemukan
                </h3>
                <p className="mt-1.5 max-w-md text-sm text-zinc-400">
                  Tidak ada produk yang cocok dengan kata kunci, kategori, atau brand yang dipilih.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('Semua');
                    setSelectedBrand('Semua');
                    setSearchQuery('');
                  }}
                  className="mt-6 h-10 rounded-lg bg-red-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-red-500"
                >
                  Tampilkan Semua Produk
                </button>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onViewDetail={setDetailProduct}
                    onAddToCart={(item) => handleAddToCart(item, 1)}
                  />
                ))}
              </div>
            )}
          </section>
        </main>
      )}

      {/* Clean Footer */}
      <footer className="border-t border-white/10 bg-[#0E1116]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-zinc-400 sm:px-6">
          <p className="font-medium text-zinc-300">
            MotoPart Store — Pusat Spare Part &amp; Aksesoris Motor Performa
          </p>
          <p>Pengiriman Seluruh Indonesia · Garansi Kecocokan Komponen</p>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={activeDetailProduct}
        onClose={() => setDetailProduct(null)}
        onAddToCart={(product, qty) => handleAddToCart(product, qty)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        products={products}
        shippingMethod={shippingMethod}
        onShippingMethodChange={setShippingMethod}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        products={products}
        shippingMethod={shippingMethod}
        onShippingMethodChange={setShippingMethod}
        existingOrderCount={orders.length}
        adminWhatsapp={adminWhatsapp}
        onCreatePendingOrder={handleCreatePendingOrder}
        onConfirmOrderPayment={handleConfirmOrderPayment}
        onOpenOrderHistory={() => setIsOrdersOpen(true)}
        onShowToast={showToast}
      />

      <OrderHistoryModal
        isOpen={isOrdersOpen}
        onClose={() => setIsOrdersOpen(false)}
        orders={orders}
        adminWhatsapp={adminWhatsapp}
        onShowToast={showToast}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
