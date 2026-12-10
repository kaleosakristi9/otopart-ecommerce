import test from 'node:test';
import assert from 'node:assert/strict';
import { BRAND_OPTIONS, DEFAULT_HERO_BANNER_IMAGE, SEED_PRODUCTS } from '../data/seedProducts';
import {
  addToCart,
  applyOrderStockDeduction,
  calculateCartTotals,
  computeAdminStats,
  filterProducts,
  formatCountdown,
  formatRupiah,
  generateInvoiceNumber,
  generateVirtualAccount,
  removeFromCart,
  updateCartQuantity,
  validateShippingForm,
} from './storeLogic';
import { CartItem, Order } from '../types/store';

test('formatRupiah formats Indonesian currency cleanly', () => {
  assert.equal(formatRupiah(385000), 'Rp 385.000');
  assert.equal(formatRupiah(1250000), 'Rp 1.250.000');
});

test('BRAND_OPTIONS and SEED_PRODUCTS exclude TDR and include Arumi & WRX Exhaust', () => {
  assert.ok(!BRAND_OPTIONS.includes('TDR' as never));
  assert.ok(BRAND_OPTIONS.includes('Arumi'));
  assert.ok(BRAND_OPTIONS.includes('WRX Exhaust'));
  assert.ok(SEED_PRODUCTS.every((p) => (p.brand as string) !== 'TDR'));
  assert.ok(SEED_PRODUCTS.some((p) => p.brand === 'Arumi'));
  assert.ok(SEED_PRODUCTS.some((p) => p.brand === 'WRX Exhaust'));
  assert.ok(DEFAULT_HERO_BANNER_IMAGE.includes('hero_motopart_workshop'));
});

test('filterProducts filters by category, brand, and search query', () => {
  const knalpotOnly = filterProducts(SEED_PRODUCTS, {
    category: 'Knalpot',
    brand: 'Semua',
    search: '',
  });
  assert.equal(knalpotOnly.length, 4);
  assert.ok(knalpotOnly.every((p) => p.category === 'Knalpot'));

  const motulOnly = filterProducts(SEED_PRODUCTS, {
    category: 'Semua',
    brand: 'Motul',
    search: '',
  });
  assert.equal(motulOnly.length, 3);
  assert.ok(motulOnly.every((p) => p.brand === 'Motul'));

  const arumiOnly = filterProducts(SEED_PRODUCTS, {
    category: 'Semua',
    brand: 'Arumi',
    search: '',
  });
  assert.equal(arumiOnly.length, 2);
  assert.ok(arumiOnly.every((p) => p.brand === 'Arumi'));

  const wrxOnly = filterProducts(SEED_PRODUCTS, {
    category: 'Semua',
    brand: 'WRX Exhaust',
    search: '',
  });
  assert.equal(wrxOnly.length, 2);
  assert.ok(wrxOnly.every((p) => p.brand === 'WRX Exhaust'));

  const searchRcb = filterProducts(SEED_PRODUCTS, {
    category: 'Semua',
    brand: 'Semua',
    search: 'rcb',
  });
  assert.equal(searchRcb.length, 1);
  assert.equal(searchRcb[0].brand, 'RCB');
});

test('addToCart merges duplicates, caps at stock, and rejects out-of-stock items', () => {
  let cart: CartItem[] = [];
  const firstProduct = SEED_PRODUCTS[0]; // stock 12

  const res1 = addToCart(cart, SEED_PRODUCTS, firstProduct.id, 1);
  assert.equal(res1.status, 'added');
  assert.equal(res1.cart.length, 1);
  assert.equal(res1.cart[0].quantity, 1);

  const res2 = addToCart(res1.cart, SEED_PRODUCTS, firstProduct.id, 2);
  assert.equal(res2.status, 'added');
  assert.equal(res2.cart.length, 1);
  assert.equal(res2.cart[0].quantity, 3);

  // Exceed stock cap
  const res3 = addToCart(res2.cart, SEED_PRODUCTS, firstProduct.id, 30);
  assert.equal(res3.status, 'added');
  assert.equal(res3.cart[0].quantity, firstProduct.stock);

  // At stock cap already
  const res4 = addToCart(res3.cart, SEED_PRODUCTS, firstProduct.id, 1);
  assert.equal(res4.status, 'max_reached');

  // Out-of-stock item (synthetic stock === 0)
  const outOfStockCatalog = [{ ...firstProduct, id: 'oos-1', stock: 0 }];
  const resOut = addToCart([], outOfStockCatalog, 'oos-1', 1);
  assert.equal(resOut.status, 'out_of_stock');
});

test('updateCartQuantity and removeFromCart update quantities and remove zeroed items', () => {
  const item = SEED_PRODUCTS[1];
  let cart: CartItem[] = [{ productId: item.id, quantity: 2 }];

  cart = updateCartQuantity(cart, SEED_PRODUCTS, item.id, -1);
  assert.equal(cart[0].quantity, 1);

  cart = updateCartQuantity(cart, SEED_PRODUCTS, item.id, -1);
  assert.equal(cart.length, 0);

  cart = [{ productId: item.id, quantity: 3 }];
  cart = removeFromCart(cart, item.id);
  assert.equal(cart.length, 0);
});

test('calculateCartTotals computes subtotal, shipping cost, and grand total', () => {
  const p1 = SEED_PRODUCTS[0]; // 385.000
  const p2 = SEED_PRODUCTS[5]; // 135.000
  const cart: CartItem[] = [
    { productId: p1.id, quantity: 1 },
    { productId: p2.id, quantity: 2 },
  ];

  const totals = calculateCartTotals(cart, SEED_PRODUCTS, 'Express');
  assert.equal(totals.totalItems, 3);
  assert.equal(totals.subtotal, 385000 + 270000);
  assert.equal(totals.shippingCost, 35000);
  assert.equal(totals.total, 655000 + 35000);

  const emptyTotals = calculateCartTotals([], SEED_PRODUCTS, 'Reguler');
  assert.equal(emptyTotals.total, 0);
  assert.equal(emptyTotals.shippingCost, 0);
});

test('applyOrderStockDeduction reduces product stock without going below zero', () => {
  const target = SEED_PRODUCTS[2]; // stock 4
  const updated = applyOrderStockDeduction(SEED_PRODUCTS, [
    { productId: target.id, quantity: 3 },
  ]);
  assert.equal(updated.find((p) => p.id === target.id)?.stock, 1);

  const clamped = applyOrderStockDeduction(updated, [
    { productId: target.id, quantity: 10 },
  ]);
  assert.equal(clamped.find((p) => p.id === target.id)?.stock, 0);
});

test('generateVirtualAccount, generateInvoiceNumber, and formatCountdown produce valid outputs', () => {
  const va = generateVirtualAccount('BCA', '081234567890');
  assert.equal(va, '880834567890');

  const inv = generateInvoiceNumber(new Date('2026-12-10T00:00:00Z'), 4);
  assert.equal(inv, 'INV-20260005');

  assert.equal(formatCountdown(905), '15:05');
  assert.equal(formatCountdown(0), '00:00');
});

test('validateShippingForm validates required fields and e-wallet phone', () => {
  const invalid = validateShippingForm({
    customerName: '',
    customerPhone: '123',
    customerAddress: 'pendek',
    courier: 'JNE',
    paymentMethod: 'EWALLET',
    ewalletPhone: '',
  });
  assert.ok(invalid.customerName);
  assert.ok(invalid.customerPhone);
  assert.ok(invalid.customerAddress);
  assert.ok(invalid.ewalletPhone);

  const valid = validateShippingForm({
    customerName: 'Budi Santoso',
    customerPhone: '081234567890',
    customerAddress: 'Jl. Kebon Jeruk No. 45, Jakarta Barat',
    courier: 'SiCepat',
    paymentMethod: 'QRIS',
  });
  assert.deepEqual(valid, {});
});

test('computeAdminStats aggregates catalog stock, low stock, and paid revenue', () => {
  const orders: Order[] = [
    {
      id: 'ord-1',
      invoiceNumber: 'INV-20260001',
      createdAt: new Date().toISOString(),
      customerName: 'Andi',
      customerPhone: '081299998888',
      customerAddress: 'Jl. Merdeka No 10, Bandung',
      courier: 'JNE',
      shippingMethod: 'Reguler',
      shippingCost: 18000,
      subtotal: 385000,
      total: 403000,
      paymentMethod: 'VA',
      paymentDetail: 'Virtual Account BCA',
      status: 'Lunas / Diproses',
      items: [],
    },
    {
      id: 'ord-2',
      invoiceNumber: 'INV-20260002',
      createdAt: new Date().toISOString(),
      customerName: 'Riko',
      customerPhone: '081355556666',
      customerAddress: 'Jl. Sudirman No 22, Surabaya',
      courier: 'J&T',
      shippingMethod: 'Express',
      shippingCost: 35000,
      subtotal: 165000,
      total: 200000,
      paymentMethod: 'QRIS',
      paymentDetail: 'QRIS Instan',
      status: 'Menunggu Pembayaran',
      items: [],
    },
  ];

  const stats = computeAdminStats(SEED_PRODUCTS, orders);
  assert.equal(stats.totalProductTypes, 13);
  assert.equal(stats.lowStockCount, 3); // stocks 4, 3, and 4 are < 5
  assert.equal(stats.totalPaidRevenue, 403000);
});
