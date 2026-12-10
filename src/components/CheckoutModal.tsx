import { useEffect, useMemo, useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  QrCode,
  Smartphone,
  Truck,
  X,
} from 'lucide-react';
import {
  BankOption,
  CartItem,
  CourierName,
  EWalletOption,
  Order,
  PaymentMethodType,
  Product,
  ShippingMethod,
} from '../types/store';
import {
  buildOrderItems,
  calculateCartTotals,
  formatCountdown,
  formatRupiah,
  generateInvoiceNumber,
  generateVirtualAccount,
  SHIPPING_RATES,
  ShippingFormErrors,
  validateShippingForm,
} from '../utils/storeLogic';
import { OrderReceiptView } from './OrderReceiptView';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  shippingMethod: ShippingMethod;
  onShippingMethodChange: (method: ShippingMethod) => void;
  existingOrderCount: number;
  adminWhatsapp: string;
  onCreatePendingOrder: (order: Order) => void;
  onConfirmOrderPayment: (orderId: string) => void;
  onOpenOrderHistory: () => void;
  onShowToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

type CheckoutStage = 'form' | 'waiting' | 'invoice';

function QrisMatrixSvg({ seed }: { seed: string }) {
  // Deterministic 13x13 QR-like visual matrix from invoice seed
  const cells = useMemo(() => {
    const grid: boolean[] = [];
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    for (let r = 0; r < 13; r++) {
      for (let c = 0; c < 13; c++) {
        const inTopLeft = r < 4 && c < 4;
        const inTopRight = r < 4 && c >= 9;
        const inBottomLeft = r >= 9 && c < 4;
        if (inTopLeft || inTopRight || inBottomLeft) {
          const lr = r >= 9 ? r - 9 : r;
          const lc = c >= 9 ? c - 9 : c;
          const border = lr === 0 || lr === 3 || lc === 0 || lc === 3;
          const center = lr >= 1 && lr <= 2 && lc >= 1 && lc <= 2;
          grid.push(border || center);
        } else {
          const v = Math.abs((hash + r * 31 + c * 17) ^ (r * c + 7));
          grid.push(v % 2 === 0);
        }
      }
    }
    return grid;
  }, [seed]);

  return (
    <div className="inline-block rounded-xl bg-white p-3 shadow-lg">
      <svg viewBox="0 0 130 130" className="h-40 w-40" role="img" aria-label="Kode QRIS Dinamis">
        <rect width="130" height="130" fill="#ffffff" />
        {cells.map((filled, idx) => {
          if (!filled) return null;
          const r = Math.floor(idx / 13);
          const c = idx % 13;
          return <rect key={idx} x={c * 10} y={r * 10} width="10" height="10" fill="#0B0D10" />;
        })}
      </svg>
    </div>
  );
}

export function CheckoutModal({
  isOpen,
  onClose,
  cart,
  products,
  shippingMethod,
  onShippingMethodChange,
  existingOrderCount,
  adminWhatsapp,
  onCreatePendingOrder,
  onConfirmOrderPayment,
  onOpenOrderHistory,
  onShowToast,
}: CheckoutModalProps) {
  const [stage, setStage] = useState<CheckoutStage>('form');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [courier, setCourier] = useState<CourierName>('JNE');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('VA');
  const [selectedBank, setSelectedBank] = useState<BankOption>('BCA');
  const [selectedEWallet, setSelectedEWallet] = useState<EWalletOption>('GoPay');
  const [ewalletPhone, setEwalletPhone] = useState('');
  const [errors, setErrors] = useState<ShippingFormErrors>({});

  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(900); // 15 minutes

  useEffect(() => {
    if (!isOpen) {
      setStage('form');
      setErrors({});
      setActiveOrder(null);
      setSecondsLeft(900);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || stage !== 'waiting') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, stage]);

  if (!isOpen) return null;

  const totals = calculateCartTotals(cart, products, shippingMethod);

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateShippingForm({
      customerName,
      customerPhone,
      customerAddress,
      courier,
      paymentMethod,
      ewalletPhone,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const orderItems = buildOrderItems(cart, products);
    if (orderItems.length === 0) {
      onShowToast('Keranjang kosong atau stok tidak mencukupi.', 'warning');
      return;
    }

    const now = new Date();
    const invoiceNumber = generateInvoiceNumber(now, existingOrderCount);
    const vaNumber =
      paymentMethod === 'VA'
        ? generateVirtualAccount(selectedBank, customerPhone)
        : undefined;

    const paymentDetail =
      paymentMethod === 'VA'
        ? `Virtual Account ${selectedBank}`
        : paymentMethod === 'QRIS'
          ? 'QRIS Instan'
          : paymentMethod === 'EWALLET'
            ? `E-Wallet ${selectedEWallet}`
            : 'COD (Bayar di Tempat)';

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      invoiceNumber,
      createdAt: now.toISOString(),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      courier,
      shippingMethod,
      shippingCost: totals.shippingCost,
      subtotal: totals.subtotal,
      total: totals.total,
      paymentMethod,
      paymentDetail,
      vaNumber,
      ewalletPhone: paymentMethod === 'EWALLET' ? ewalletPhone.trim() : undefined,
      status: 'Menunggu Pembayaran',
      items: orderItems,
    };

    onCreatePendingOrder(newOrder);
    setActiveOrder(newOrder);
    setSecondsLeft(900);
    setStage('waiting');
  };

  const handleCopyVa = async (vaCode: string) => {
    try {
      await navigator.clipboard.writeText(vaCode);
      onShowToast('Nomor Virtual Account berhasil disalin.', 'success');
    } catch {
      onShowToast(`Nomor VA: ${vaCode}`, 'info');
    }
  };

  const handleConfirmPayment = () => {
    if (!activeOrder) return;
    const confirmedStatus =
      activeOrder.paymentMethod === 'COD' ? 'COD - Diproses' : 'Lunas / Diproses';
    onConfirmOrderPayment(activeOrder.id);
    setActiveOrder({ ...activeOrder, status: confirmedStatus });
    setStage('invoice');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-white/12 bg-[#14171D] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#14171D]/95 px-6 py-4 backdrop-blur-md">
          <div>
            <h2 id="checkout-modal-title" className="text-lg font-bold text-white">
              {stage === 'form' && 'Pengiriman & Metode Pembayaran'}
              {stage === 'waiting' && 'Menunggu Pembayaran'}
              {stage === 'invoice' && 'Struk Pembayaran Digital'}
            </h2>
            <p className="text-xs text-zinc-400">
              {stage === 'form' && 'Lengkapi alamat pengiriman dan pilih metode pembayaran'}
              {stage === 'waiting' &&
                `Invoice ${activeOrder?.invoiceNumber ?? ''} · Selesaikan sebelum batas waktu berakhir`}
              {stage === 'invoice' &&
                `Transaksi berhasil tercatat · ${activeOrder?.invoiceNumber ?? ''}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela checkout"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#1B2028] text-zinc-300 transition-colors hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* STAGE 1: SHIPPING & PAYMENT FORM */}
        {stage === 'form' && (
          <form onSubmit={handleSubmitForm} className="space-y-6 p-6" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Nama Lengkap
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setErrors((prev) => ({ ...prev, customerName: undefined }));
                  }}
                  placeholder="Contoh: Dimas Pratama"
                  className="mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#0B0D10] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                />
                {errors.customerName && (
                  <p className="mt-1 text-xs text-red-400">{errors.customerName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Nomor WhatsApp
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    setErrors((prev) => ({ ...prev, customerPhone: undefined }));
                  }}
                  placeholder="Contoh: 081234567890"
                  className="mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#0B0D10] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                />
                {errors.customerPhone && (
                  <p className="mt-1 text-xs text-red-400">{errors.customerPhone}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="checkout-address"
                className="block text-xs font-medium text-zinc-300"
              >
                Alamat Lengkap Pengiriman
              </label>
              <textarea
                id="checkout-address"
                rows={2}
                value={customerAddress}
                onChange={(e) => {
                  setCustomerAddress(e.target.value);
                  setErrors((prev) => ({ ...prev, customerAddress: undefined }));
                }}
                placeholder="Nama jalan, nomor rumah, RT/RW, kecamatan, kota, dan kode pos"
                className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0B0D10] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
              />
              {errors.customerAddress && (
                <p className="mt-1 text-xs text-red-400">{errors.customerAddress}</p>
              )}
            </div>

            {/* Courier & Service */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="checkout-courier"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Pilihan Ekspedisi
                </label>
                <select
                  id="checkout-courier"
                  value={courier}
                  onChange={(e) => setCourier(e.target.value as CourierName)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#0B0D10] px-3 text-sm text-white focus:border-red-500 focus:outline-none"
                >
                  <option value="JNE">JNE</option>
                  <option value="J&T">J&amp;T Express</option>
                  <option value="SiCepat">SiCepat</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="checkout-service"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Layanan Ongkos Kirim
                </label>
                <select
                  id="checkout-service"
                  value={shippingMethod}
                  onChange={(e) => onShippingMethodChange(e.target.value as ShippingMethod)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#0B0D10] px-3 text-sm text-white focus:border-red-500 focus:outline-none"
                >
                  {(Object.keys(SHIPPING_RATES) as ShippingMethod[]).map((method) => (
                    <option key={method} value={method}>
                      {SHIPPING_RATES[method].label} — {formatRupiah(SHIPPING_RATES[method].cost)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="border-t border-white/10 pt-5">
              <p className="text-sm font-semibold text-white">Pilih Metode Pembayaran</p>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {(
                  [
                    { id: 'VA', label: 'Transfer Bank / VA', icon: CreditCard },
                    { id: 'QRIS', label: 'QRIS (Instan)', icon: QrCode },
                    { id: 'EWALLET', label: 'E-Wallet', icon: Smartphone },
                    { id: 'COD', label: 'COD (Di Tempat)', icon: Banknote },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = paymentMethod === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPaymentMethod(item.id)}
                      className={`flex flex-col items-start gap-2 rounded-lg border p-3 text-left transition-colors ${
                        active
                          ? 'border-red-500 bg-red-500/12 text-white'
                          : 'border-white/10 bg-[#0B0D10] text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${active ? 'text-red-400' : 'text-zinc-400'}`}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold leading-tight">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Sub-options */}
              {paymentMethod === 'VA' && (
                <div className="mt-4 rounded-lg border border-white/10 bg-[#0B0D10] p-4">
                  <p className="text-xs font-medium text-zinc-300">Pilih Bank Virtual Account</p>
                  <div className="mt-2.5 grid grid-cols-4 gap-2">
                    {(['BCA', 'Mandiri', 'BNI', 'BRI'] as BankOption[]).map((bank) => (
                      <button
                        key={bank}
                        type="button"
                        onClick={() => setSelectedBank(bank)}
                        className={`h-9 rounded-md border text-xs font-semibold transition-colors ${
                          selectedBank === bank
                            ? 'border-orange-500 bg-orange-500/15 text-orange-300'
                            : 'border-white/10 bg-[#14171D] text-zinc-300 hover:border-white/20'
                        }`}
                      >
                        {bank}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {paymentMethod === 'QRIS' && (
                <div className="mt-4 rounded-lg border border-white/10 bg-[#0B0D10] p-4 text-xs text-zinc-300">
                  Kode QRIS dinamis akan dibuat otomatis dengan nominal pas{' '}
                  <span className="font-mono-num font-semibold text-white">
                    {formatRupiah(totals.total)}
                  </span>{' '}
                  setelah Anda membuat pesanan.
                </div>
              )}

              {paymentMethod === 'EWALLET' && (
                <div className="mt-4 space-y-3 rounded-lg border border-white/10 bg-[#0B0D10] p-4">
                  <p className="text-xs font-medium text-zinc-300">Pilih Penyedia E-Wallet</p>
                  <div className="grid grid-cols-4 gap-2">
                    {(['GoPay', 'OVO', 'DANA', 'ShopeePay'] as EWalletOption[]).map((ew) => (
                      <button
                        key={ew}
                        type="button"
                        onClick={() => setSelectedEWallet(ew)}
                        className={`h-9 rounded-md border text-xs font-semibold transition-colors ${
                          selectedEWallet === ew
                            ? 'border-orange-500 bg-orange-500/15 text-orange-300'
                            : 'border-white/10 bg-[#14171D] text-zinc-300 hover:border-white/20'
                        }`}
                      >
                        {ew}
                      </button>
                    ))}
                  </div>
                  <div>
                    <label
                      htmlFor="ewallet-phone"
                      className="block text-xs font-medium text-zinc-300"
                    >
                      Nomor HP Terdaftar ({selectedEWallet})
                    </label>
                    <input
                      id="ewallet-phone"
                      type="tel"
                      value={ewalletPhone}
                      onChange={(e) => {
                        setEwalletPhone(e.target.value);
                        setErrors((prev) => ({ ...prev, ewalletPhone: undefined }));
                      }}
                      placeholder="08xxxxxxxxxx"
                      className="mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#14171D] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                    />
                    {errors.ewalletPhone && (
                      <p className="mt-1 text-xs text-red-400">{errors.ewalletPhone}</p>
                    )}
                  </div>
                </div>
              )}

              {paymentMethod === 'COD' && (
                <div className="mt-4 flex items-start gap-3 rounded-lg border border-white/10 bg-[#0B0D10] p-4 text-xs text-zinc-300">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" aria-hidden="true" />
                  <p>
                    Pembayaran dilakukan secara tunai langsung kepada kurir {courier} saat paket
                    spare part tiba di alamat Anda.
                  </p>
                </div>
              )}
            </div>

            {/* Order Total Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <div>
                <p className="text-xs text-zinc-400">
                  Total Tagihan ({totals.totalItems} item + Ongkir {shippingMethod})
                </p>
                <p className="font-mono-num text-xl font-bold text-orange-400">
                  {formatRupiah(totals.total)}
                </p>
              </div>
              <button
                type="submit"
                className="h-11 rounded-lg bg-red-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-red-500"
              >
                Buat Pesanan &amp; Lanjut Bayar
              </button>
            </div>
          </form>
        )}

        {/* STAGE 2: WAITING FOR PAYMENT */}
        {stage === 'waiting' && activeOrder && (
          <div className="space-y-6 p-6">
            {/* Countdown Banner */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-orange-500/30 bg-orange-500/10 px-5 py-4">
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-orange-400" aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-orange-200">
                    Batas Waktu Pembayaran
                  </p>
                  <p className="text-sm font-semibold text-white">
                    Selesaikan pembayaran Anda sebelum waktu habis
                  </p>
                </div>
              </div>
              <span
                data-testid="payment-countdown"
                className="font-mono-num text-2xl font-bold text-orange-300"
              >
                {formatCountdown(secondsLeft)}
              </span>
            </div>

            {/* Payment Instructions Box */}
            <div className="rounded-xl border border-white/10 bg-[#0B0D10] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div>
                  <span className="text-xs text-zinc-400">Metode Pembayaran</span>
                  <p className="text-base font-bold text-white">{activeOrder.paymentDetail}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-zinc-400">Total yang Harus Dibayar</span>
                  <p className="font-mono-num text-xl font-bold text-orange-400">
                    {formatRupiah(activeOrder.total)}
                  </p>
                </div>
              </div>

              {activeOrder.paymentMethod === 'VA' && activeOrder.vaNumber && (
                <div className="mt-5 space-y-3">
                  <p className="text-xs text-zinc-400">Nomor Virtual Account</p>
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/12 bg-[#14171D] px-4 py-3">
                    <span
                      data-testid="va-number-display"
                      className="font-mono-num text-xl font-bold tracking-wider text-white"
                    >
                      {activeOrder.vaNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyVa(activeOrder.vaNumber!)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/15 bg-[#1B2028] px-3 text-xs font-semibold text-zinc-200 transition-colors hover:text-white"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Salin Kode</span>
                    </button>
                  </div>
                  <ol className="list-inside list-decimal space-y-1 text-xs leading-relaxed text-zinc-400">
                    <li>Buka aplikasi Mobile Banking atau ATM sesuai bank tujuan.</li>
                    <li>Pilih menu Transfer Virtual Account dan masukkan nomor di atas.</li>
                    <li>Periksa nominal tagihan dan konfirmasi transaksi Anda.</li>
                  </ol>
                </div>
              )}

              {activeOrder.paymentMethod === 'QRIS' && (
                <div className="mt-5 flex flex-col items-center text-center">
                  <QrisMatrixSvg seed={`${activeOrder.invoiceNumber}-${activeOrder.total}`} />
                  <p className="mt-3 text-sm font-semibold text-white">
                    Scan QRIS dengan GoPay, OVO, DANA, ShopeePay, atau Mobile Banking
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    Nominal tagihan{' '}
                    <span className="font-mono-num font-semibold text-white">
                      {formatRupiah(activeOrder.total)}
                    </span>{' '}
                    otomatis terdeteksi pada kode QR di atas.
                  </p>
                </div>
              )}

              {activeOrder.paymentMethod === 'EWALLET' && (
                <div className="mt-5 space-y-2 text-sm text-zinc-300">
                  <p>
                    Permintaan pembayaran telah dikirim ke nomor{' '}
                    <span className="font-mono-num font-semibold text-white">
                      {activeOrder.ewalletPhone}
                    </span>
                    .
                  </p>
                  <p className="text-xs text-zinc-400">
                    Buka aplikasi {activeOrder.paymentDetail.replace('E-Wallet ', '')} di
                    ponsel Anda dan masukkan PIN untuk menyelesaikan pembayaran sebesar{' '}
                    <span className="font-mono-num font-semibold text-white">
                      {formatRupiah(activeOrder.total)}
                    </span>
                    .
                  </p>
                </div>
              )}

              {activeOrder.paymentMethod === 'COD' && (
                <div className="mt-5 space-y-2 text-sm text-zinc-300">
                  <p>
                    Pesanan COD Anda siap diproses untuk pengiriman via{' '}
                    <span className="font-semibold text-white">
                      {activeOrder.courier} ({activeOrder.shippingMethod})
                    </span>
                    .
                  </p>
                  <p className="text-xs text-zinc-400">
                    Siapkan uang tunai sejumlah{' '}
                    <span className="font-mono-num font-semibold text-white">
                      {formatRupiah(activeOrder.total)}
                    </span>{' '}
                    saat kurir tiba di alamat tujuan.
                  </p>
                </div>
              )}
            </div>

            {/* Confirm Payment Button */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-zinc-400">
                Stok barang akan otomatis terpotong setelah pembayaran dikonfirmasi.
              </p>
              <button
                type="button"
                onClick={handleConfirmPayment}
                className="h-11 rounded-lg bg-red-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-red-500"
              >
                Simulasi Konfirmasi Pembayaran / Saya Sudah Bayar
              </button>
            </div>
          </div>
        )}

        {/* STAGE 3: DIGITAL INVOICE / RECEIPT */}
        {stage === 'invoice' && activeOrder && (
          <div className="space-y-6 p-6">
            <div className="flex items-start gap-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
              <CheckCircle2
                className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
              <div>
                <p className="text-base font-bold text-white">
                  Pembayaran Dikonfirmasi — {activeOrder.status}
                </p>
                <p className="mt-0.5 text-xs text-zinc-300">
                  Pesanan Anda telah dicatat. Stok spare part telah diperbarui dan keranjang
                  belanja dikosongkan.
                </p>
              </div>
            </div>

            {/* Digital Receipt Card + WhatsApp Sharing */}
            <OrderReceiptView
              order={activeOrder}
              adminWhatsapp={adminWhatsapp}
              onShowToast={onShowToast}
              testId="digital-invoice"
            />

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOrderHistory();
                }}
                className="h-10 rounded-lg border border-white/15 bg-[#1B2028] px-4 text-sm font-medium text-zinc-200 transition-colors hover:text-white"
              >
                Lihat Riwayat Pesanan
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-10 rounded-lg bg-red-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-red-500"
              >
                Kembali Belanja
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
