import { DEFAULT_HERO_BANNER_IMAGE, SEED_PRODUCTS } from '../data/seedProducts';
import { CartItem, Order, Product, StoreSettings } from '../types/store';

const LEGACY_PRODUCTS_KEY = 'motopart_products_v2';

const STORAGE_KEYS = {
  PRODUCTS: 'motopart_products_v3',
  CART: 'motopart_cart_v2',
  ORDERS: 'motopart_orders_v1',
  SETTINGS: 'motopart_settings_v1',
} as const;

export const DEFAULT_SETTINGS: StoreSettings = {
  adminWhatsapp: '6281234567890',
  heroBannerImage: DEFAULT_HERO_BANNER_IMAGE,
};

function safeReadJSON<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed;
  } catch {
    return fallback;
  }
}

function safeWriteJSON<T>(key: string, value: T): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors safely
  }
}

function sanitizeProductsList(list: Product[]): Product[] {
  return list.filter((p) => (p.brand as string) !== 'TDR');
}

export function loadProducts(): Product[] {
  const stored = safeReadJSON<Product[] | null>(STORAGE_KEYS.PRODUCTS, null);
  if (Array.isArray(stored) && stored.length > 0) {
    return sanitizeProductsList(stored);
  }

  // Migrate v2 stored products safely (strip TDR, append newly introduced Arumi/WRX Exhaust items)
  const legacy = safeReadJSON<Product[] | null>(LEGACY_PRODUCTS_KEY, null);
  if (Array.isArray(legacy) && legacy.length > 0) {
    const cleanedLegacy = sanitizeProductsList(legacy);
    const existingIds = new Set(cleanedLegacy.map((p) => p.id));
    const missingSeed = SEED_PRODUCTS.filter((p) => !existingIds.has(p.id));
    const migrated = [...cleanedLegacy, ...missingSeed];
    safeWriteJSON(STORAGE_KEYS.PRODUCTS, migrated);
    return migrated;
  }

  safeWriteJSON(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
  return SEED_PRODUCTS;
}

export function saveProducts(products: Product[]): void {
  safeWriteJSON(STORAGE_KEYS.PRODUCTS, sanitizeProductsList(products));
}

export function resetProductsToSeed(): Product[] {
  safeWriteJSON(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS);
  return SEED_PRODUCTS;
}

export function loadCart(): CartItem[] {
  const stored = safeReadJSON<CartItem[]>(STORAGE_KEYS.CART, []);
  return Array.isArray(stored) ? stored : [];
}

export function saveCart(cart: CartItem[]): void {
  safeWriteJSON(STORAGE_KEYS.CART, cart);
}

export function loadOrders(): Order[] {
  const stored = safeReadJSON<Order[]>(STORAGE_KEYS.ORDERS, []);
  return Array.isArray(stored) ? stored : [];
}

export function saveOrders(orders: Order[]): void {
  safeWriteJSON(STORAGE_KEYS.ORDERS, orders);
}

export function loadStoreSettings(): StoreSettings {
  const stored = safeReadJSON<Partial<StoreSettings> | null>(STORAGE_KEYS.SETTINGS, null);
  return {
    adminWhatsapp:
      stored && typeof stored.adminWhatsapp === 'string' && stored.adminWhatsapp.trim()
        ? stored.adminWhatsapp.trim()
        : DEFAULT_SETTINGS.adminWhatsapp,
    heroBannerImage:
      stored && typeof stored.heroBannerImage === 'string' && stored.heroBannerImage.trim()
        ? stored.heroBannerImage.trim()
        : DEFAULT_SETTINGS.heroBannerImage,
  };
}

export function saveStoreSettings(settings: StoreSettings): void {
  safeWriteJSON(STORAGE_KEYS.SETTINGS, settings);
}
