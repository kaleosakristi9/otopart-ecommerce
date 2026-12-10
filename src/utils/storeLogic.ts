import {
  BankOption,
  CartItem,
  CourierName,
  FilterBrand,
  FilterCategory,
  Order,
  OrderItem,
  Product,
  ShippingMethod,
} from '../types/store';

export const SHIPPING_RATES: Record<ShippingMethod, { label: string; eta: string; cost: number }> = {
  Reguler: { label: 'Reguler', eta: '2-4 hari kerja', cost: 18000 },
  Express: { label: 'Express (Next Day)', eta: '1-2 hari kerja', cost: 35000 },
  Kargo: { label: 'Kargo Spare Part Berat', eta: '3-6 hari kerja', cost: 55000 },
};

export const BANK_VA_PREFIX: Record<BankOption, string> = {
  BCA: '8808',
  Mandiri: '89508',
  BNI: '8277',
  BRI: '88810',
};

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rp ${safe.toLocaleString('id-ID')}`;
}

export function filterProducts(
  products: Product[],
  options: { category: FilterCategory; brand?: FilterBrand; search: string }
): Product[] {
  const query = options.search.trim().toLowerCase();
  const brandFilter = options.brand ?? 'Semua';
  return products.filter((product) => {
    const matchesCategory =
      options.category === 'Semua' || product.category === options.category;
    if (!matchesCategory) return false;

    const matchesBrand = brandFilter === 'Semua' || product.brand === brandFilter;
    if (!matchesBrand) return false;

    if (!query) return true;
    return (
      product.name.toLowerCase().includes(query) ||
      product.brand.toLowerCase().includes(query) ||
      product.compatibility.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      product.sku.toLowerCase().includes(query)
    );
  });
}

export interface AddToCartResult {
  cart: CartItem[];
  addedQuantity: number;
  status: 'added' | 'out_of_stock' | 'max_reached' | 'not_found';
}

export function addToCart(
  cart: CartItem[],
  products: Product[],
  productId: string,
  qtyToAdd = 1
): AddToCartResult {
  const product = products.find((p) => p.id === productId);
  if (!product) {
    return { cart, addedQuantity: 0, status: 'not_found' };
  }
  if (product.stock <= 0) {
    return { cart, addedQuantity: 0, status: 'out_of_stock' };
  }

  const normalizedAdd = Math.max(1, Math.floor(qtyToAdd));
  const existing = cart.find((item) => item.productId === productId);
  const currentQty = existing ? existing.quantity : 0;

  if (currentQty >= product.stock) {
    return { cart, addedQuantity: 0, status: 'max_reached' };
  }

  const nextQty = Math.min(product.stock, currentQty + normalizedAdd);
  const actualAdded = nextQty - currentQty;

  if (existing) {
    return {
      cart: cart.map((item) =>
        item.productId === productId ? { ...item, quantity: nextQty } : item
      ),
      addedQuantity: actualAdded,
      status: 'added',
    };
  }

  return {
    cart: [...cart, { productId, quantity: nextQty }],
    addedQuantity: actualAdded,
    status: 'added',
  };
}

export function updateCartQuantity(
  cart: CartItem[],
  products: Product[],
  productId: string,
  delta: number
): CartItem[] {
  const product = products.find((p) => p.id === productId);
  if (!product) {
    return cart.filter((item) => item.productId !== productId);
  }

  return cart
    .map((item) => {
      if (item.productId !== productId) return item;
      const nextQty = Math.min(product.stock, item.quantity + delta);
      return { ...item, quantity: nextQty };
    })
    .filter((item) => item.quantity > 0);
}

export function removeFromCart(cart: CartItem[], productId: string): CartItem[] {
  return cart.filter((item) => item.productId !== productId);
}

export interface CartTotals {
  totalItems: number;
  subtotal: number;
  shippingCost: number;
  total: number;
}

export function calculateCartTotals(
  cart: CartItem[],
  products: Product[],
  shippingMethod: ShippingMethod
): CartTotals {
  let totalItems = 0;
  let subtotal = 0;

  for (const item of cart) {
    const product = products.find((p) => p.id === item.productId);
    if (!product || item.quantity <= 0) continue;
    const validQty = Math.min(item.quantity, product.stock > 0 ? product.stock : item.quantity);
    totalItems += validQty;
    subtotal += product.price * validQty;
  }

  const shippingCost = totalItems > 0 ? SHIPPING_RATES[shippingMethod].cost : 0;
  return {
    totalItems,
    subtotal,
    shippingCost,
    total: subtotal + shippingCost,
  };
}

export function buildOrderItems(cart: CartItem[], products: Product[]): OrderItem[] {
  const items: OrderItem[] = [];
  for (const entry of cart) {
    const product = products.find((p) => p.id === entry.productId);
    if (!product || entry.quantity <= 0) continue;
    const quantity = Math.min(entry.quantity, Math.max(0, product.stock));
    if (quantity <= 0) continue;
    items.push({
      productId: product.id,
      sku: product.sku,
      brand: product.brand,
      name: product.name,
      image: product.image,
      unitPrice: product.price,
      quantity,
      subtotal: product.price * quantity,
    });
  }
  return items;
}

export function applyOrderStockDeduction(
  products: Product[],
  items: Pick<OrderItem, 'productId' | 'quantity'>[]
): Product[] {
  const qtyByProduct = new Map<string, number>();
  for (const item of items) {
    qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) ?? 0) + item.quantity);
  }

  return products.map((product) => {
    const purchased = qtyByProduct.get(product.id);
    if (!purchased) return product;
    return {
      ...product,
      stock: Math.max(0, product.stock - purchased),
    };
  });
}

export function generateVirtualAccount(bank: BankOption, phone: string): string {
  const prefix = BANK_VA_PREFIX[bank];
  const digits = phone.replace(/\D/g, '');
  const tail = digits.slice(-8).padStart(8, '0');
  return `${prefix}${tail}`;
}

export function generateInvoiceNumber(date: Date, existingOrderCount: number): string {
  const year = date.getFullYear();
  const sequence = String(existingOrderCount + 1).padStart(4, '0');
  return `INV-${year}${sequence}`;
}

export interface ShippingFormInput {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  courier: CourierName;
  paymentMethod: 'VA' | 'QRIS' | 'EWALLET' | 'COD';
  ewalletPhone?: string;
}

export interface ShippingFormErrors {
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  ewalletPhone?: string;
}

export function validateShippingForm(input: ShippingFormInput): ShippingFormErrors {
  const errors: ShippingFormErrors = {};

  if (!input.customerName.trim() || input.customerName.trim().length < 2) {
    errors.customerName = 'Nama lengkap wajib diisi (minimal 2 karakter).';
  }

  const cleanPhone = input.customerPhone.replace(/\D/g, '');
  if (cleanPhone.length < 9 || cleanPhone.length > 15) {
    errors.customerPhone = 'Nomor WhatsApp harus terdiri dari 9–15 digit angka.';
  }

  if (!input.customerAddress.trim() || input.customerAddress.trim().length < 10) {
    errors.customerAddress = 'Alamat pengiriman wajib diisi lengkap (minimal 10 karakter).';
  }

  if (input.paymentMethod === 'EWALLET') {
    const cleanEwallet = (input.ewalletPhone ?? '').replace(/\D/g, '');
    if (cleanEwallet.length < 9 || cleanEwallet.length > 15) {
      errors.ewalletPhone = 'Nomor HP E-Wallet wajib diisi (9–15 digit angka).';
    }
  }

  return errors;
}

export interface AdminStats {
  totalProductTypes: number;
  totalStockUnits: number;
  lowStockCount: number;
  totalPaidRevenue: number;
}

export function computeAdminStats(products: Product[], orders: Order[]): AdminStats {
  const totalProductTypes = products.length;
  const totalStockUnits = products.reduce((sum, p) => sum + Math.max(0, p.stock), 0);
  const lowStockCount = products.filter((p) => p.stock < 5).length;

  const paidStatuses = new Set(['Lunas / Diproses', 'COD - Diproses', 'Dikirim', 'Selesai']);
  const totalPaidRevenue = orders
    .filter((order) => paidStatuses.has(order.status))
    .reduce((sum, order) => sum + order.total, 0);

  return {
    totalProductTypes,
    totalStockUnits,
    lowStockCount,
    totalPaidRevenue,
  };
}

export function formatCountdown(secondsLeft: number): string {
  const clamped = Math.max(0, Math.floor(secondsLeft));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
