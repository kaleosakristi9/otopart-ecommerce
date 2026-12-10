import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  ClipboardList,
  Eye,
  Image as ImageIcon,
  ImagePlus,
  MessageCircle,
  Package,
  Pencil,
  RotateCcw,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { DEFAULT_HERO_BANNER_IMAGE, SEED_PRODUCTS } from '../data/seedProducts';
import { Order, OrderStatus, Product } from '../types/store';
import { compressImageToDataUrl, isSupportedImageFile } from '../utils/imageCompression';
import { computeAdminStats, formatRupiah } from '../utils/storeLogic';
import { normalizeWhatsAppNumber } from '../utils/whatsappReceipt';
import { ConfirmDialog } from './ConfirmDialog';
import { ProductFormModal } from './ProductFormModal';
import { ProductVisual } from './ProductVisual';

interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  adminWhatsapp: string;
  heroBannerImage: string;
  onUpdateAdminWhatsapp: (phone: string) => void;
  onUpdateHeroBanner: (imageUrl: string) => void;
  onResetHeroBanner: () => void;
  onSaveProduct: (product: Product, isEdit: boolean) => void;
  onDeleteProduct: (productId: string) => void;
  onResetProducts: () => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
}

type AdminTab = 'products' | 'orders';

export function AdminDashboard({
  products,
  orders,
  adminWhatsapp,
  heroBannerImage,
  onUpdateAdminWhatsapp,
  onUpdateHeroBanner,
  onResetHeroBanner,
  onSaveProduct,
  onDeleteProduct,
  onResetProducts,
  onUpdateOrderStatus,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [waInput, setWaInput] = useState(adminWhatsapp);
  const [waError, setWaError] = useState('');

  const [heroUrlInput, setHeroUrlInput] = useState(heroBannerImage);
  const [heroPreviewSrc, setHeroPreviewSrc] = useState(heroBannerImage);
  const [heroPreviewBroken, setHeroPreviewBroken] = useState(false);
  const [heroError, setHeroError] = useState('');
  const [isHeroCompressing, setIsHeroCompressing] = useState(false);
  const heroFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setHeroUrlInput(heroBannerImage);
    setHeroPreviewSrc(heroBannerImage);
    setHeroPreviewBroken(false);
  }, [heroBannerImage]);

  const handleSaveAdminWa = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeWhatsAppNumber(waInput);
    if (normalized.length < 9 || normalized.length > 15) {
      setWaError('Nomor WhatsApp Admin harus 9–15 digit angka (contoh: 081234567890).');
      return;
    }
    setWaError('');
    setWaInput(normalized);
    onUpdateAdminWhatsapp(normalized);
  };

  const handleLivePreviewHero = () => {
    const trimmed = heroUrlInput.trim();
    if (!trimmed) {
      setHeroError('Masukkan URL gambar atau upload foto Hero Banner terlebih dahulu.');
      return;
    }
    setHeroError('');
    setHeroPreviewBroken(false);
    setHeroPreviewSrc(trimmed);
  };

  const handleHeroFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!isSupportedImageFile(file)) {
      setHeroError('Format gambar harus JPG, PNG, atau WEBP.');
      return;
    }
    setHeroError('');
    setIsHeroCompressing(true);
    try {
      const compressed = await compressImageToDataUrl(file, {
        maxWidth: 1200,
        quality: 0.78,
      });
      setHeroUrlInput(compressed);
      setHeroPreviewSrc(compressed);
      setHeroPreviewBroken(false);
    } catch (err) {
      setHeroError(err instanceof Error ? err.message : 'Gagal memproses gambar Hero Banner.');
    } finally {
      setIsHeroCompressing(false);
    }
  };

  const handleSaveHeroBanner = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = heroUrlInput.trim();
    if (!trimmed) {
      setHeroError('URL gambar Hero Banner tidak boleh kosong.');
      return;
    }
    setHeroError('');
    setHeroPreviewSrc(trimmed);
    onUpdateHeroBanner(trimmed);
  };

  const handleResetHeroBannerClick = () => {
    setHeroError('');
    setHeroPreviewBroken(false);
    setHeroUrlInput(DEFAULT_HERO_BANNER_IMAGE);
    setHeroPreviewSrc(DEFAULT_HERO_BANNER_IMAGE);
    onResetHeroBanner();
  };

  const stats = computeAdminStats(products, orders);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header & Primary Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white">
            Panel Admin MotoPart Store
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Kelola katalog spare part, stok gudang, serta status pengiriman pesanan masuk.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsResetDialogOpen(true)}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-white/12 bg-[#14171D] px-4 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Data</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setIsFormOpen(true);
            }}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-red-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-red-500 sm:text-sm"
          >
            <span>+ Tambah Spare Part</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Strip (4 Cards) */}
      <section
        aria-label="Ringkasan Statistik Toko"
        className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="rounded-xl border border-white/10 bg-[#14171D] p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Total Jenis Produk</span>
            <Package className="h-4 w-4 text-zinc-400" aria-hidden="true" />
          </div>
          <p
            data-testid="stat-product-types"
            className="font-mono-num mt-3 text-2xl font-bold text-white"
          >
            {stats.totalProductTypes}
          </p>
          <p className="mt-1 text-xs text-zinc-400">SKU aktif di katalog</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#14171D] p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Total Stok Barang</span>
            <Boxes className="h-4 w-4 text-zinc-400" aria-hidden="true" />
          </div>
          <p
            data-testid="stat-total-stock"
            className="font-mono-num mt-3 text-2xl font-bold text-white"
          >
            {stats.totalStockUnits}
          </p>
          <p className="mt-1 text-xs text-zinc-400">Unit tersedia siap kirim</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#14171D] p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Stok Menipis (&lt; 5)</span>
            <AlertTriangle className="h-4 w-4 text-orange-400" aria-hidden="true" />
          </div>
          <p
            data-testid="stat-low-stock"
            className="font-mono-num mt-3 text-2xl font-bold text-orange-400"
          >
            {stats.lowStockCount}
          </p>
          <p className="mt-1 text-xs text-zinc-400">Perlu restock segera</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#14171D] p-5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Total Pendapatan Lunas</span>
            <TrendingUp className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          </div>
          <p
            data-testid="stat-paid-revenue"
            className="font-mono-num mt-3 text-2xl font-bold text-emerald-400"
          >
            {formatRupiah(stats.totalPaidRevenue)}
          </p>
          <p className="mt-1 text-xs text-zinc-400">Dari transaksi terkonfirmasi</p>
        </div>
      </section>

      {/* Admin WhatsApp Store Setting */}
      <section
        aria-label="Pengaturan WhatsApp Admin Toko"
        className="mt-4 rounded-xl border border-white/10 bg-[#14171D] p-4"
      >
        <form
          onSubmit={handleSaveAdminWa}
          className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
          noValidate
        >
          <div className="flex-1">
            <label
              htmlFor="admin-wa-input"
              className="flex items-center gap-2 text-xs font-semibold text-zinc-200"
            >
              <MessageCircle className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span>Nomor WhatsApp Admin Toko (Tujuan Konfirmasi Struk Pembeli)</span>
            </label>
            <input
              id="admin-wa-input"
              type="tel"
              value={waInput}
              onChange={(e) => {
                setWaInput(e.target.value);
                setWaError('');
              }}
              placeholder="Contoh: 081234567890 atau 6281234567890"
              className="font-mono-num mt-1.5 h-9 w-full max-w-md rounded-lg border border-white/12 bg-[#0B0D10] px-3 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
            {waError && <p className="mt-1 text-xs text-red-400">{waError}</p>}
          </div>

          <button
            type="submit"
            className="h-9 shrink-0 whitespace-nowrap rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/25"
          >
            Simpan Nomor WA
          </button>
        </form>
      </section>

      {/* Hero Banner Background Image Setting */}
      <section
        aria-label="Pengaturan Gambar Hero Banner"
        className="mt-4 rounded-xl border border-white/10 bg-[#14171D] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <ImageIcon className="h-4 w-4 text-orange-400" aria-hidden="true" />
              <span>Pengaturan Gambar Hero Banner</span>
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Tempel URL gambar atau upload foto lokal (otomatis terkompresi) untuk memperbarui
              latar belakang banner halaman depan.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetHeroBannerClick}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/12 bg-[#0B0D10] px-3.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembalikan Gambar Default</span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <form onSubmit={handleSaveHeroBanner} className="space-y-3 lg:col-span-6" noValidate>
            <div>
              <label
                htmlFor="hero-banner-url-input"
                className="block text-xs font-medium text-zinc-300"
              >
                URL Gambar Hero Banner
              </label>
              <input
                id="hero-banner-url-input"
                type="url"
                value={heroUrlInput.startsWith('data:') ? '' : heroUrlInput}
                onChange={(e) => {
                  setHeroUrlInput(e.target.value);
                  setHeroError('');
                }}
                placeholder={
                  heroUrlInput.startsWith('data:')
                    ? 'Menggunakan foto upload terkompresi (tempel URL baru untuk mengganti)'
                    : 'https://contoh.com/banner-motor.jpg'
                }
                className="mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#0B0D10] px-3.5 text-xs text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
              />
              {heroError && <p className="mt-1 text-xs text-red-400">{heroError}</p>}
            </div>

            <input
              ref={heroFileInputRef}
              id="hero-banner-file-input"
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              onChange={handleHeroFileUpload}
              className="sr-only"
            />

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleLivePreviewHero}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-[#1B2028] px-3.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Live Preview</span>
              </button>

              <button
                type="button"
                disabled={isHeroCompressing}
                onClick={() => heroFileInputRef.current?.click()}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-orange-500/35 bg-orange-500/10 px-3.5 text-xs font-semibold text-orange-300 transition-colors hover:bg-orange-500/20 disabled:opacity-50"
              >
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isHeroCompressing ? 'Mengompresi...' : 'Upload Foto Lokal'}</span>
              </button>

              <button
                type="submit"
                disabled={isHeroCompressing}
                className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-lg bg-red-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-50"
              >
                Simpan Hero Banner
              </button>
            </div>
          </form>

          {/* Live Preview Banner Box */}
          <div className="lg:col-span-6">
            <p className="mb-1.5 text-xs font-medium text-zinc-400">
              Pratinjau Keterbacaan Banner (Live Preview)
            </p>
            <div
              data-testid="admin-hero-preview"
              className="relative h-44 w-full overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#171B24] via-[#101319] to-[#0B0D10]"
            >
              {!heroPreviewBroken && heroPreviewSrc ? (
                <img
                  src={heroPreviewSrc}
                  alt="Pratinjau Gambar Hero Banner"
                  referrerPolicy="no-referrer"
                  onLoad={() => setHeroPreviewBroken(false)}
                  onError={() => setHeroPreviewBroken(true)}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : null}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0E1116] via-[#0E1116]/75 to-[#0E1116]/30"
                aria-hidden="true"
              />
              <div className="relative z-10 flex h-full flex-col justify-center p-5">
                <span className="text-[11px] font-semibold text-orange-400">
                  Harian &amp; Spesifikasi Balap
                </span>
                <p className="font-display mt-1 max-w-xs text-lg leading-tight font-bold text-white">
                  Upgrade Performa Motor Dengan Part Presisi
                </p>
                <span className="mt-3 inline-flex w-fit items-center rounded bg-red-600 px-3 py-1 text-[11px] font-semibold text-white">
                  Lihat Katalog Spare Part
                </span>
              </div>
              {heroPreviewBroken && (
                <div className="absolute right-3 bottom-3 left-3 z-20 rounded border border-orange-500/40 bg-black/85 px-3 py-1.5 text-[11px] text-orange-300">
                  Link gambar gagal dimuat. Storefront akan memakai gambar default aman.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Admin Navigation Tabs */}
      <div
        className="mt-8 flex flex-wrap items-center gap-2 border-b border-white/10 pb-3"
        role="tablist"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'products'}
          onClick={() => setActiveTab('products')}
          className={`inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition-colors ${
            activeTab === 'products'
              ? 'bg-red-600 text-white'
              : 'bg-[#14171D] text-zinc-300 hover:bg-[#1B2028] hover:text-white'
          }`}
        >
          <Package className="h-4 w-4" aria-hidden="true" />
          <span>Kelola Produk ({products.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'orders'}
          onClick={() => setActiveTab('orders')}
          className={`inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition-colors ${
            activeTab === 'orders'
              ? 'bg-red-600 text-white'
              : 'bg-[#14171D] text-zinc-300 hover:bg-[#1B2028] hover:text-white'
          }`}
        >
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
          <span>Daftar Pesanan Masuk ({orders.length})</span>
        </button>
      </div>

      {/* TAB 1: PRODUCTS CRUD TABLE */}
      {activeTab === 'products' && (
        <section className="mt-6 overflow-hidden rounded-xl border border-white/10 bg-[#14171D]">
          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Package className="h-10 w-10 text-zinc-500" aria-hidden="true" />
              <p className="mt-3 text-base font-semibold text-white">
                Belum Ada Spare Part di Katalog
              </p>
              <p className="mt-1 text-sm text-zinc-400">
                Tambahkan produk baru atau klik Reset Data untuk memulihkan katalog awal.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-[#0E1116] text-xs font-semibold text-zinc-400">
                    <th className="px-5 py-3.5">Produk</th>
                    <th className="px-4 py-3.5">Brand</th>
                    <th className="px-4 py-3.5">Kategori</th>
                    <th className="px-4 py-3.5">Kompatibilitas</th>
                    <th className="px-4 py-3.5 text-right">Harga</th>
                    <th className="px-4 py-3.5 text-right">Stok</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      data-testid={`admin-product-row-${product.id}`}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3.5">
                          <ProductVisual
                            src={product.image}
                            alt={product.name}
                            brand={product.brand}
                            compact
                            className="h-12 w-14 shrink-0 rounded-md border border-white/10"
                          />
                          <div>
                            <p className="font-semibold text-white">{product.name}</p>
                            <p className="font-mono-num text-xs text-zinc-400">{product.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-orange-300">
                        {product.brand}
                      </td>
                      <td className="px-4 py-3.5 text-zinc-300">{product.category}</td>
                      <td className="px-4 py-3.5 text-zinc-300">{product.compatibility}</td>
                      <td className="font-mono-num px-4 py-3.5 text-right font-semibold text-white">
                        {formatRupiah(product.price)}
                      </td>
                      <td className="font-mono-num px-4 py-3.5 text-right">
                        <span
                          className={`font-semibold ${
                            product.stock === 0
                              ? 'text-red-400'
                              : product.stock < 5
                                ? 'text-orange-400'
                                : 'text-emerald-400'
                          }`}
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(product);
                              setIsFormOpen(true);
                            }}
                            aria-label={`Edit ${product.name}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/12 bg-[#1B2028] px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeletingProduct(product)}
                            aria-label={`Hapus ${product.name}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-red-500/25 bg-red-500/10 px-3 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: INCOMING ORDERS TABLE */}
      {activeTab === 'orders' && (
        <section className="mt-6 overflow-hidden rounded-xl border border-white/10 bg-[#14171D]">
          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ClipboardList className="h-10 w-10 text-zinc-500" aria-hidden="true" />
              <p className="mt-3 text-base font-semibold text-white">
                Belum Ada Pesanan Masuk
              </p>
              <p className="mt-1 max-w-sm text-sm text-zinc-400">
                Transaksi yang dibuat dari Mode Pembeli akan tampil di tabel ini untuk diproses.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-[#0E1116] text-xs font-semibold text-zinc-400">
                    <th className="px-5 py-3.5">No. Invoice</th>
                    <th className="px-4 py-3.5">Pembeli</th>
                    <th className="px-4 py-3.5">Daftar Item</th>
                    <th className="px-4 py-3.5">Pembayaran</th>
                    <th className="px-4 py-3.5 text-right">Total Bayar</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Aksi Pengiriman</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      data-testid={`admin-order-row-${order.invoiceNumber}`}
                      className="transition-colors hover:bg-white/[0.02]"
                    >
                      <td className="font-mono-num px-5 py-3.5 font-semibold text-white">
                        {order.invoiceNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-white">{order.customerName}</p>
                        <p className="text-xs text-zinc-400">
                          {order.customerPhone} · {order.courier}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-zinc-300">
                        {order.items.map((item) => (
                          <div key={item.productId}>
                            {item.name} (x{item.quantity})
                          </div>
                        ))}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-zinc-300">
                        {order.paymentDetail}
                      </td>
                      <td className="font-mono-num px-4 py-3.5 text-right font-semibold text-white">
                        {formatRupiah(order.total)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`text-xs font-semibold ${
                            order.status === 'Menunggu Pembayaran'
                              ? 'text-orange-400'
                              : order.status === 'Selesai'
                                ? 'text-emerald-400'
                                : 'text-sky-400'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          {order.status !== 'Dikirim' && order.status !== 'Selesai' && (
                            <button
                              type="button"
                              onClick={() => onUpdateOrderStatus(order.id, 'Dikirim')}
                              className="h-8 rounded-md border border-sky-500/30 bg-sky-500/10 px-3 text-xs font-semibold text-sky-300 transition-colors hover:bg-sky-500/20"
                            >
                              Dikirim
                            </button>
                          )}
                          {order.status !== 'Selesai' && (
                            <button
                              type="button"
                              onClick={() => onUpdateOrderStatus(order.id, 'Selesai')}
                              className="h-8 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
                            >
                              Selesai
                            </button>
                          )}
                          {order.status === 'Selesai' && (
                            <span className="text-xs text-zinc-500">Tuntas</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Add / Edit Modal */}
      <ProductFormModal
        isOpen={isFormOpen}
        editingProduct={editingProduct}
        onClose={() => {
          setIsFormOpen(false);
          setEditingProduct(null);
        }}
        onSave={onSaveProduct}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingProduct)}
        title="Hapus Spare Part?"
        message={`Yakin ingin menghapus spare part ini? "${deletingProduct?.name ?? ''}" akan dihapus permanen dari katalog.`}
        confirmLabel="Ya, Hapus"
        onCancel={() => setDeletingProduct(null)}
        onConfirm={() => {
          if (deletingProduct) {
            onDeleteProduct(deletingProduct.id);
            setDeletingProduct(null);
          }
        }}
      />

      {/* Reset Catalog Confirmation */}
      <ConfirmDialog
        isOpen={isResetDialogOpen}
        title="Reset Data Katalog?"
        message={`Semua perubahan produk akan dikembalikan ke ${SEED_PRODUCTS.length} data spare part bawaan MotoPart Store.`}
        confirmLabel="Ya, Reset Data"
        onCancel={() => setIsResetDialogOpen(false)}
        onConfirm={() => {
          onResetProducts();
          setIsResetDialogOpen(false);
        }}
      />
    </main>
  );
}
