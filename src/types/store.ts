export type ProductCategory = 'Mesin & CVT' | 'Knalpot' | 'Kaki-kaki & Rem' | 'Aksesoris';

export type FilterCategory = 'Semua' | ProductCategory;

export type ProductBrand =
  | 'Proper Racing Line'
  | 'WRC Exhaust'
  | 'WRX Exhaust'
  | 'Arumi'
  | 'Motul'
  | 'RCB';

export type FilterBrand = 'Semua' | ProductBrand;

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  sku: string;
  brand: ProductBrand;
  name: string;
  category: ProductCategory;
  compatibility: string;
  price: number;
  stock: number;
  image: string;
  description: string;
  specs?: ProductSpec[];
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type ShippingMethod = 'Reguler' | 'Express' | 'Kargo';

export type CourierName = 'JNE' | 'J&T' | 'SiCepat';

export type PaymentMethodType = 'VA' | 'QRIS' | 'EWALLET' | 'COD';

export type BankOption = 'BCA' | 'Mandiri' | 'BNI' | 'BRI';

export type EWalletOption = 'GoPay' | 'OVO' | 'DANA' | 'ShopeePay';

export type OrderStatus =
  | 'Menunggu Pembayaran'
  | 'Lunas / Diproses'
  | 'COD - Diproses'
  | 'Dikirim'
  | 'Selesai';

export interface OrderItem {
  productId: string;
  sku: string;
  brand?: ProductBrand | string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface StoreSettings {
  adminWhatsapp: string;
  heroBannerImage: string;
}

export interface Order {
  id: string;
  invoiceNumber: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  courier: CourierName;
  shippingMethod: ShippingMethod;
  shippingCost: number;
  subtotal: number;
  total: number;
  paymentMethod: PaymentMethodType;
  paymentDetail: string;
  vaNumber?: string;
  ewalletPhone?: string;
  status: OrderStatus;
  items: OrderItem[];
}

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}

export type AppMode = 'storefront' | 'admin';
