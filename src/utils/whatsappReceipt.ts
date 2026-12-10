import { Order } from '../types/store';
import { formatRupiah } from './storeLogic';

export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function formatInvoiceDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatWhatsAppReceiptMessage(order: Order): string {
  const dateText = formatInvoiceDateTime(order.createdAt);
  const itemLines = order.items
    .map((item, idx) => {
      const brandLabel = item.brand ? ` (${item.brand})` : '';
      return `${idx + 1}. *${item.name}*${brandLabel}\n   ${item.quantity} x ${formatRupiah(item.unitPrice)} = ${formatRupiah(item.subtotal)}`;
    })
    .join('\n');

  const lines = [
    '*STRUK PEMBAYARAN — MOTOPART STORE*',
    '--------------------------------',
    `*No. Invoice:* ${order.invoiceNumber}`,
    `*Tanggal:* ${dateText}`,
    `*Status:* ${order.status}`,
    '',
    '*Data Pembeli & Pengiriman*',
    `Nama: ${order.customerName}`,
    `No. WhatsApp: ${order.customerPhone}`,
    `Alamat: ${order.customerAddress}`,
    `Ekspedisi: ${order.courier} (${order.shippingMethod})`,
    '',
    '*Daftar Pesanan Spare Part*',
    itemLines,
    '',
    '*Rincian Pembayaran*',
    `Subtotal Produk: ${formatRupiah(order.subtotal)}`,
    `Ongkos Kirim: ${formatRupiah(order.shippingCost)}`,
    `*Total Bayar: ${formatRupiah(order.total)}*`,
    `Metode Pembayaran: ${order.paymentDetail}`,
    '--------------------------------',
    'Terima kasih telah berbelanja di MotoPart Store.',
  ];

  return lines.join('\n');
}

export function buildWhatsAppShareUrl(order: Order, targetPhone?: string): string {
  const encoded = encodeURIComponent(formatWhatsAppReceiptMessage(order));
  const normalizedTarget = targetPhone ? normalizeWhatsAppNumber(targetPhone) : '';
  if (normalizedTarget.length >= 9) {
    return `https://wa.me/${normalizedTarget}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}
