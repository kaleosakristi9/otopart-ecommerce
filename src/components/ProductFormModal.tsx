import { useCallback, useEffect, useRef, useState } from 'react';
import { Clipboard, ImagePlus, Trash2, Upload, X } from 'lucide-react';
import { BRAND_OPTIONS } from '../data/seedProducts';
import { Product, ProductBrand, ProductCategory } from '../types/store';
import {
  compressImageToDataUrl,
  estimateDataUrlSizeKB,
  isSupportedImageFile,
} from '../utils/imageCompression';
import { ProductVisual } from './ProductVisual';

interface ProductFormModalProps {
  isOpen: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSave: (product: Product, isEdit: boolean) => void;
}

const CATEGORIES: ProductCategory[] = [
  'Mesin & CVT',
  'Knalpot',
  'Kaki-kaki & Rem',
  'Aksesoris',
];

export function ProductFormModal({
  isOpen,
  editingProduct,
  onClose,
  onSave,
}: ProductFormModalProps) {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState<ProductBrand>('Proper Racing Line');
  const [category, setCategory] = useState<ProductCategory>('Mesin & CVT');
  const [compatibility, setCompatibility] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [image, setImage] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [imageError, setImageError] = useState('');
  const [previewBroken, setPreviewBroken] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setImageError('');
    setPreviewBroken(false);
    setIsDragging(false);
    if (editingProduct) {
      setName(editingProduct.name);
      setBrand(editingProduct.brand);
      setCategory(editingProduct.category);
      setCompatibility(editingProduct.compatibility);
      setPrice(String(editingProduct.price));
      setStock(String(editingProduct.stock));
      setImage(editingProduct.image);
      setUrlInput(
        editingProduct.image.startsWith('data:') || editingProduct.image.startsWith('svg:')
          ? ''
          : editingProduct.image
      );
      setDescription(editingProduct.description);
    } else {
      setName('');
      setBrand('Proper Racing Line');
      setCategory('Mesin & CVT');
      setCompatibility('');
      setPrice('');
      setStock('10');
      setImage('');
      setUrlInput('');
      setDescription('');
    }
  }, [isOpen, editingProduct]);

  const processImageFile = useCallback(async (file: File) => {
    if (!isSupportedImageFile(file)) {
      setImageError('Format tidak didukung. Pilih file JPG, PNG, atau WEBP.');
      return;
    }

    setImageError('');
    setPreviewBroken(false);
    setIsCompressing(true);
    try {
      const compressedDataUrl = await compressImageToDataUrl(file, {
        maxWidth: 600,
        quality: 0.75,
      });
      setImage(compressedDataUrl);
      setUrlInput('');
    } catch (err) {
      setImageError(
        err instanceof Error ? err.message : 'Gagal memproses foto produk.'
      );
    } finally {
      setIsCompressing(false);
    }
  }, []);

  // Support Ctrl+V paste image anywhere while modal is open
  useEffect(() => {
    if (!isOpen) return;

    const handleWindowPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            void processImageFile(file);
            return;
          }
        }
      }
    };

    window.addEventListener('paste', handleWindowPaste);
    return () => window.removeEventListener('paste', handleWindowPaste);
  }, [isOpen, processImageFile]);

  if (!isOpen) return null;

  const isDataUrl = image.startsWith('data:');
  const compressedSizeKB = isDataUrl ? estimateDataUrlSizeKB(image) : 0;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processImageFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processImageFile(file);
    }
  };

  const handleUrlChange = (value: string) => {
    setUrlInput(value);
    setImageError('');
    setPreviewBroken(false);
    setImage(value.trim());
  };

  const handleClearOrResetImage = () => {
    setImage('');
    setUrlInput('');
    setImageError('');
    setPreviewBroken(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedCompat = compatibility.trim();
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (!trimmedName || trimmedName.length < 3) {
      setError('Nama spare part wajib diisi minimal 3 karakter.');
      return;
    }
    if (!trimmedCompat) {
      setError('Kompatibilitas motor wajib diisi.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError('Harga harus berupa angka lebih dari Rp 0.');
      return;
    }
    if (!Number.isFinite(parsedStock) || parsedStock < 0) {
      setError('Stok minimal 0.');
      return;
    }

    const productData: Product = {
      id: editingProduct ? editingProduct.id : `prod-${Date.now()}`,
      sku: editingProduct
        ? editingProduct.sku
        : `${brand.slice(0, 3).toUpperCase()}-${category.slice(0, 3).toUpperCase()}-${String(Date.now()).slice(-3)}`,
      brand,
      name: trimmedName,
      category,
      compatibility: trimmedCompat,
      price: Math.round(parsedPrice),
      stock: Math.floor(parsedStock),
      image: image.trim(),
      description:
        description.trim() ||
        `${trimmedName} original ${brand}, kompatibel untuk ${trimmedCompat}.`,
      specs: editingProduct?.specs ?? [
        { label: 'Merek', value: brand },
        { label: 'Kategori', value: category },
        { label: 'Kompatibilitas', value: trimmedCompat },
      ],
    };

    onSave(productData, Boolean(editingProduct));
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-white/12 bg-[#14171D] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#14171D]/95 px-6 py-4 backdrop-blur-md">
          <h2 id="product-form-title" className="text-lg font-bold text-white">
            {editingProduct ? 'Edit Data Spare Part' : 'Tambah Spare Part Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form produk"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#1B2028] text-zinc-300 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6" noValidate>
          {error && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-300">
              {error}
            </div>
          )}

          {/* LIVE PHOTO PREVIEW + UPLOAD / DRAG-DROP / PASTE */}
          <div className="rounded-xl border border-white/10 bg-[#0B0D10] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-zinc-200">
                Foto Asli Produk (Live Preview)
              </span>
              {image && (
                <div className="flex items-center gap-2">
                  {isDataUrl && (
                    <span
                      data-testid="compressed-size-label"
                      className="font-mono-num text-[11px] font-medium text-emerald-400"
                    >
                      Terkompresi {compressedSizeKB} KB (maks 600px)
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleClearOrResetImage}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/15 bg-[#1B2028] px-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-red-500/40 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus / Ganti Foto</span>
                  </button>
                </div>
              )}
            </div>

            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-12">
              {/* Large Live Preview Box */}
              <div
                data-testid="product-image-preview"
                className="relative aspect-[4/3] overflow-hidden rounded-lg border border-white/10 bg-[#111419] sm:col-span-6"
              >
                <ProductVisual
                  src={image}
                  alt={name.trim() || editingProduct?.name || 'Preview Foto Spare Part'}
                  brand={brand}
                  className="h-full w-full"
                  onImageError={() => setPreviewBroken(true)}
                  onImageLoad={() => setPreviewBroken(false)}
                />
                {previewBroken && image && !image.startsWith('svg:') && (
                  <div className="absolute right-2 bottom-2 left-2 rounded border border-orange-500/40 bg-black/85 px-2.5 py-1.5 text-[11px] text-orange-300">
                    Link gambar gagal dimuat. Upload foto langsung atau tempel URL lain.
                  </div>
                )}
              </div>

              {/* Drag & Drop + File Picker + Ctrl+V Paste */}
              <div className="flex flex-col justify-between gap-3 sm:col-span-6">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed p-4 text-center transition-colors ${
                    isDragging
                      ? 'border-red-500 bg-red-500/10'
                      : 'border-white/20 bg-[#14171D] hover:border-white/35'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    id="prod-photo-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  {isCompressing ? (
                    <p className="text-xs font-medium text-orange-300">
                      Mengompresi gambar...
                    </p>
                  ) : (
                    <>
                      <Upload className="h-6 w-6 text-zinc-400" aria-hidden="true" />
                      <p className="mt-2 text-xs font-semibold text-zinc-200">
                        Drag &amp; drop foto JPG, PNG, atau WEBP
                      </p>
                      <p className="mt-1 flex items-center justify-center gap-1 text-[11px] text-zinc-400">
                        <Clipboard className="h-3 w-3" aria-hidden="true" />
                        <span>Atau tekan Ctrl+V untuk paste gambar</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-md bg-red-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-red-500"
                      >
                        <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Pilih File Foto</span>
                      </button>
                    </>
                  )}
                </div>

                {imageError && (
                  <p className="text-xs font-medium text-red-400">{imageError}</p>
                )}

                <div>
                  <label
                    htmlFor="prod-image"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    URL Gambar Langsung (Opsional)
                  </label>
                  <input
                    id="prod-image"
                    type="url"
                    value={urlInput}
                    onChange={(e) => handleUrlChange(e.target.value)}
                    placeholder="https://contoh.com/foto-produk.jpg"
                    className="mt-1 h-9 w-full rounded-lg border border-white/12 bg-[#14171D] px-3 text-xs text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="prod-name" className="block text-xs font-medium text-zinc-300">
              Nama Spare Part
            </label>
            <input
              id="prod-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: V-Belt Kevlar Racing"
              className="mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#0B0D10] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prod-brand" className="block text-xs font-medium text-zinc-300">
                Brand / Merek
              </label>
              <select
                id="prod-brand"
                value={brand}
                onChange={(e) => setBrand(e.target.value as ProductBrand)}
                className="mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#0B0D10] px-3 text-sm text-white focus:border-red-500 focus:outline-none"
              >
                {BRAND_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="prod-category"
                className="block text-xs font-medium text-zinc-300"
              >
                Kategori
              </label>
              <select
                id="prod-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#0B0D10] px-3 text-sm text-white focus:border-red-500 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="prod-compat"
              className="block text-xs font-medium text-zinc-300"
            >
              Kompatibilitas Motor
            </label>
            <input
              id="prod-compat"
              type="text"
              value={compatibility}
              onChange={(e) => setCompatibility(e.target.value)}
              placeholder="Contoh: Aerox 155 / NMAX / Vario 150"
              className="mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#0B0D10] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prod-price" className="block text-xs font-medium text-zinc-300">
                Harga (Rp)
              </label>
              <input
                id="prod-price"
                type="number"
                min={1000}
                step={500}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="250000"
                className="font-mono-num mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#0B0D10] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prod-stock" className="block text-xs font-medium text-zinc-300">
                Stok Tersedia
              </label>
              <input
                id="prod-stock"
                type="number"
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="10"
                className="font-mono-num mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#0B0D10] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prod-desc" className="block text-xs font-medium text-zinc-300">
              Deskripsi &amp; Spesifikasi Singkat
            </label>
            <textarea
              id="prod-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan material, keunggulan performa, dan detail pemasangan..."
              className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0B0D10] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-lg border border-white/12 bg-[#1B2028] px-4 text-sm font-medium text-zinc-300 hover:text-white"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isCompressing}
              className="h-10 rounded-lg bg-red-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-50"
            >
              {editingProduct ? 'Simpan Perubahan' : 'Simpan Spare Part'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
