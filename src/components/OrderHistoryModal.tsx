import { useState } from 'react';
import { ChevronLeft, History, Receipt, X } from 'lucide-react';
import { Order } from '../types/store';
import { formatRupiah } from '../utils/storeLogic';
import { formatInvoiceDateTime } from '../utils/whatsappReceipt';
import { OrderReceiptView } from './OrderReceiptView';

interface OrderHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: Order[];
  adminWhatsapp: string;
  onShowToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function OrderHistoryModal({
  isOpen,
  onClose,
  orders,
  adminWhatsapp,
  onShowToast,
}: OrderHistoryModalProps) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-history-title"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-white/12 bg-[#14171D] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            {selectedOrder ? (
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Kembali ke daftar riwayat pesanan"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#1B2028] text-zinc-300 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <History className="h-5 w-5 text-orange-400" aria-hidden="true" />
            )}
            <h2 id="order-history-title" className="text-lg font-bold text-white">
              {selectedOrder
                ? `Struk ${selectedOrder.invoiceNumber}`
                : 'Riwayat Pesanan Anda'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedOrder(null);
              onClose();
            }}
            aria-label="Tutup riwayat pesanan"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#1B2028] text-zinc-300 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {selectedOrder ? (
            <OrderReceiptView
              order={selectedOrder}
              adminWhatsapp={adminWhatsapp}
              onShowToast={onShowToast}
              testId="history-order-receipt"
            />
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <Receipt className="h-10 w-10 text-zinc-500" aria-hidden="true" />
              <p className="mt-4 text-base font-semibold text-white">
                Belum Ada Riwayat Transaksi
              </p>
              <p className="mt-1 max-w-sm text-sm text-zinc-400">
                Invoice pesanan yang sudah Anda buat akan muncul di sini dan tersimpan otomatis
                di browser.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0B0D10] p-4 transition-colors hover:border-white/20"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <span className="font-mono-num font-semibold text-white">
                        {order.invoiceNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatInvoiceDateTime(order.createdAt)}</span>
                    </div>
                    <p className="mt-1 text-sm text-zinc-200">
                      {order.items.length} jenis barang · {order.paymentDetail}
                    </p>
                    <p
                      className={`mt-1 text-xs font-semibold ${
                        order.status === 'Menunggu Pembayaran'
                          ? 'text-orange-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      Status: {order.status}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono-num text-base font-bold text-white">
                      {formatRupiah(order.total)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="h-9 rounded-lg border border-white/12 bg-[#1B2028] px-3.5 text-xs font-semibold text-zinc-200 transition-colors hover:text-white"
                    >
                      Lihat Struk
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
