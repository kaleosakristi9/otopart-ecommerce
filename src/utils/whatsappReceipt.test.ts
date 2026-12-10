import test from 'node:test';
import assert from 'node:assert/strict';
import { Order } from '../types/store';
import {
  buildWhatsAppShareUrl,
  formatWhatsAppReceiptMessage,
  normalizeWhatsAppNumber,
} from './whatsappReceipt';

const SAMPLE_ORDER: Order = {
  id: 'ord-100',
  invoiceNumber: 'INV-20260007',
  createdAt: '2026-12-10T10:15:00.000Z',
  customerName: 'Bima Pratama',
  customerPhone: '081234567890',
  customerAddress: 'Jl. Antasari No. 21, Jakarta Selatan',
  courier: 'JNE',
  shippingMethod: 'Express',
  shippingCost: 35000,
  subtotal: 550000,
  total: 585000,
  paymentMethod: 'QRIS',
  paymentDetail: 'QRIS Instan',
  status: 'Lunas / Diproses',
  items: [
    {
      productId: 'prod-proper-pulley-01',
      sku: 'PRL-CVT-001',
      brand: 'Proper Racing Line',
      name: 'Pulley Rumah Roller CNC Proper Racing Line',
      image: '',
      unitPrice: 385000,
      quantity: 1,
      subtotal: 385000,
    },
    {
      productId: 'prod-proper-spring-02',
      sku: 'PRL-CVT-002',
      brand: 'Proper Racing Line',
      name: 'Per CVT 1500 RPM & Roller Set 9gr/10gr',
      image: '',
      unitPrice: 165000,
      quantity: 1,
      subtotal: 165000,
    },
  ],
};

test('normalizeWhatsAppNumber converts 08/8 prefixes to 62 and strips formatting', () => {
  assert.equal(normalizeWhatsAppNumber('0812-3456-7890'), '6281234567890');
  assert.equal(normalizeWhatsAppNumber('+62 812 9999 0000'), '6281299990000');
  assert.equal(normalizeWhatsAppNumber('81311223344'), '6281311223344');
  assert.equal(normalizeWhatsAppNumber(''), '');
});

test('formatWhatsAppReceiptMessage includes invoice, status, buyer, items with brand & unit price, totals, and method', () => {
  const msg = formatWhatsAppReceiptMessage(SAMPLE_ORDER);
  assert.ok(msg.includes('*STRUK PEMBAYARAN — MOTOPART STORE*'));
  assert.ok(msg.includes('*No. Invoice:* INV-20260007'));
  assert.ok(msg.includes('*Status:* Lunas / Diproses'));
  assert.ok(msg.includes('Bima Pratama'));
  assert.ok(msg.includes('JNE (Express)'));
  assert.ok(msg.includes('*Pulley Rumah Roller CNC Proper Racing Line* (Proper Racing Line)'));
  assert.ok(msg.includes('1 x Rp 385.000 = Rp 385.000'));
  assert.ok(msg.includes('Subtotal Produk: Rp 550.000'));
  assert.ok(msg.includes('Ongkos Kirim: Rp 35.000'));
  assert.ok(msg.includes('*Total Bayar: Rp 585.000*'));
  assert.ok(msg.includes('Metode Pembayaran: QRIS Instan'));
});

test('buildWhatsAppShareUrl encodes receipt for both targeted Admin WA and open contact share', () => {
  const adminUrl = buildWhatsAppShareUrl(SAMPLE_ORDER, '0812-9988-7766');
  assert.ok(adminUrl.startsWith('https://wa.me/6281299887766?text='));
  assert.ok(adminUrl.includes(encodeURIComponent('INV-20260007')));

  const openUrl = buildWhatsAppShareUrl(SAMPLE_ORDER);
  assert.ok(openUrl.startsWith('https://wa.me/?text='));
  assert.ok(openUrl.includes(encodeURIComponent('*Total Bayar: Rp 585.000*')));
});
