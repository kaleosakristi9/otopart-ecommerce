import { Copy, ExternalLink, MessageCircle, Receipt, Share2 } from 'lucide-react';
import { Order } from '../types/store';
import { formatRupiah } from '../utils/storeLogic';
import {
  buildWhatsAppShareUrl,
  formatInvoiceDateTime,
  formatWhatsAppReceiptMessage,
  normalizeWhatsAppNumber,
} from '../utils/whatsappReceipt';

interface OrderReceiptViewProps {
  order: Order;
  adminWhatsapp: string;
  onShowToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  testId?: string;
}

export function OrderReceiptView({
  order,
  adminWhatsapp,
  onShowToast,
  testId,
}: OrderReceiptViewProps) {
  const formattedDate = formatInvoiceDateTime(order.createdAt);
  const normalizedAdmin = normalizeWhatsAppNumber(adminWhatsapp);
  const adminWaUrl = buildWhatsAppShareUrl(order, normalizedAdmin);
  const openWaUrl = buildWhatsAppShareUrl(order);

  const handleCopySummary = async () => {
    const text = formatWhatsAppReceiptMessage(order);
    try {
      await navigator.clipboard.writeText(text);
      onShowToast('Ringkasan struk berhasil disalin.', 'success');
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (copied) {
          onShowToast('Ringkasan struk berhasil disalin.', 'success');
          return;
        }
      } catch {
        // Ignore fallback failure and show manual instruction toast below
      }
      onShowToast('Ringkasan struk siap disalin manual.', 'info');
    }
  };

  return (
    <div className="space-y-4">
      <div
        data-testid={testId}
        className="rounded-xl border border-white/12 bg-[#0B0D10] p-5"
      >
        {/* Top Row: Invoice, Timestamp & Status */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <Receipt className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
              <span>Nomor Invoice</span>
            </div>
            <p className="font-mono-num mt-1 text-lg font-bold text-white">
              {order.invoiceNumber}
            </p>
            <p className="mt-0.5 text-xs text-zinc-400">{formattedDate}</p>
          </div>
          <div className="sm:text-right">
            <span className="text-xs text-zinc-400">Status Pembayaran &amp; Pesanan</span>
            <p
              className={`mt-1 text-sm font-semibold ${
                order.status === 'Menunggu Pembayaran'
                  ? 'text-orange-400'
                  : 'text-emerald-400'
              }`}
            >
              {order.status}
            </p>
          </div>
        </div>

        {/* Buyer & Shipping Info */}
        <div className="mt-4 grid grid-cols-1 gap-3 border-b border-white/10 pb-4 text-xs sm:grid-cols-2">
          <div>
            <span className="text-zinc-400">Data Pembeli &amp; Alamat</span>
            <p className="mt-1 font-semibold text-white">
              {order.customerName} · {order.customerPhone}
            </p>
            <p className="mt-0.5 leading-relaxed text-zinc-300">
              {order.customerAddress}
            </p>
          </div>
          <div className="sm:text-right">
            <span className="text-zinc-400">Ekspedisi &amp; Metode Pembayaran</span>
            <p className="mt-1 font-semibold text-white">
              {order.courier} ({order.shippingMethod})
            </p>
            <p className="mt-0.5 text-zinc-300">{order.paymentDetail}</p>
          </div>
        </div>

        {/* Itemized Spare Parts */}
        <div className="mt-4">
          <p className="text-xs font-medium text-zinc-400">Daftar Item Spare Part</p>
          <div className="mt-2 divide-y divide-white/8">
            {order.items.map((item) => (
              <div
                key={item.productId}
                className="flex items-start justify-between gap-4 py-2.5 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium text-white">{item.name}</p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {item.brand ? `${item.brand} · ` : ''}
                    <span className="font-mono-num">
                      {item.quantity} x {formatRupiah(item.unitPrice)}
                    </span>
                  </p>
                </div>
                <span className="font-mono-num shrink-0 font-semibold text-white">
                  {formatRupiah(item.subtotal)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Cost Summary */}
        <div className="mt-3 space-y-1.5 border-t border-white/10 pt-3 text-sm">
          <div className="flex justify-between text-zinc-400">
            <span>Subtotal Produk</span>
            <span className="font-mono-num text-zinc-200">
              {formatRupiah(order.subtotal)}
            </span>
          </div>
          <div className="flex justify-between text-zinc-400">
            <span>Ongkos Kirim ({order.courier})</span>
            <span className="font-mono-num text-zinc-200">
              {formatRupiah(order.shippingCost)}
            </span>
          </div>
          <div className="flex justify-between border-t border-white/10 pt-2 text-base font-bold text-white">
            <span>Total Bayar</span>
            <span className="font-mono-num text-orange-400">
              {formatRupiah(order.total)}
            </span>
          </div>
        </div>
      </div>

      {/* Share to WhatsApp & Copy Receipt Actions */}
      <div className="rounded-xl border border-emerald-500/25 bg-[#0E1412] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-emerald-300">
              Bagikan Struk ke WhatsApp
            </p>
            <p className="mt-0.5 text-xs text-zinc-400">
              Kirim konfirmasi ke Admin Toko ({normalizedAdmin || 'Belum diatur'}) atau
              teruskan ke kontak pilihan Anda.
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <a
            href={adminWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              onShowToast(
                'Tautan WhatsApp konfirmasi ke Admin Toko dibuka.',
                'success'
              )
            }
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Kirim ke WhatsApp Admin</span>
            <ExternalLink className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
          </a>

          <a
            href={openWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              onShowToast('Tautan WhatsApp untuk membagikan struk dibuka.', 'info')
            }
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>Bagikan / Teruskan ke WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-[#1B2028] px-4 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Salin Ringkasan</span>
          </button>
        </div>
      </div>
    </div>
  );
}
