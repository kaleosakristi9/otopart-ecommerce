import { Product, ProductBrand, ProductCategory } from '../types/store';

export const DEFAULT_HERO_BANNER_IMAGE =
  '/src/assets/images/hero_motopart_workshop_1796901748055.jpg';

export const BRAND_OPTIONS: ProductBrand[] = [
  'Proper Racing Line',
  'WRC Exhaust',
  'WRX Exhaust',
  'Arumi',
  'Motul',
  'RCB',
];

export const BRAND_BADGE_LABEL: Record<ProductBrand, string> = {
  'Proper Racing Line': 'PROPER',
  'WRC Exhaust': 'WRC',
  'WRX Exhaust': 'WRX',
  Arumi: 'ARUMI',
  Motul: 'MOTUL',
  RCB: 'RCB',
};

export const CATEGORY_DEFAULT_IMAGE: Record<ProductCategory, string> = {
  'Mesin & CVT': '/src/assets/images/part_cvt_roller_pulley_1796901749040.jpg',
  Knalpot: '/src/assets/images/part_titanium_exhaust_1796901747499.jpg',
  'Kaki-kaki & Rem': '/src/assets/images/part_brake_caliper_pads_1796901750497.jpg',
  Aksesoris: 'svg:arumi-footstep',
};

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod-proper-pulley-01',
    sku: 'PRL-CVT-001',
    brand: 'Proper Racing Line',
    name: 'Pulley Rumah Roller CNC Proper Racing Line',
    category: 'Mesin & CVT',
    compatibility: 'Aerox 155 / NMAX',
    price: 385000,
    stock: 12,
    image: '/src/assets/images/part_cvt_roller_pulley_1796901749040.jpg',
    description:
      'Rumah roller CNC billet Proper Racing Line dengan sudut kemiringan 13,8 derajat dan jalur roller interlock yang dikerok presisi. Efektif mendongkrak akselerasi bawah hingga top speed tanpa mengorbankan keawetan v-belt.',
    specs: [
      { label: 'Merek', value: 'Proper Racing Line' },
      { label: 'Derajat Pulley', value: '13.8° CNC High-Angle' },
      { label: 'Material', value: 'Aluminium Alloy Billet Presisi' },
      { label: 'Isi Paket', value: 'Rumah Roller + Kipas Lawan CNC' },
    ],
  },
  {
    id: 'prod-proper-spring-02',
    sku: 'PRL-CVT-002',
    brand: 'Proper Racing Line',
    name: 'Per CVT 1500 RPM & Roller Set 9gr/10gr',
    category: 'Mesin & CVT',
    compatibility: 'Vario 150 / PCX',
    price: 165000,
    stock: 18,
    image: 'svg:cvt-spring-roller',
    description:
      'Paket upgrade transmisi CVT harian maupun touring dari Proper Racing Line. Kombinasi per CVT 1500 RPM berbahan baja SWOSC-V tahan panas dengan roller set silang 9gr dan 10gr untuk tarikan awal yang jauh lebih responsif.',
    specs: [
      { label: 'Merek', value: 'Proper Racing Line' },
      { label: 'Kekerasan Per CVT', value: '1500 RPM (High-Temp Spring Steel)' },
      { label: 'Bobot Roller', value: 'Kombinasi 9 gram & 10 gram (6 pcs)' },
      { label: 'Karakter', value: 'Akselerasi Spontan & Anti-Drop RPM' },
    ],
  },
  {
    id: 'prod-proper-clutch-03',
    sku: 'PRL-CVT-003',
    brand: 'Proper Racing Line',
    name: 'Kampas Ganda Carbon Kevlar',
    category: 'Mesin & CVT',
    compatibility: 'Aerox / NMAX / Vario',
    price: 240000,
    stock: 4,
    image: 'svg:clutch-shoe',
    description:
      'Kampas ganda tapak Carbon Kevlar Proper Racing Line yang dirancang untuk mengatasi gejala gredek saat tarikan awal. Memiliki koefisien gesek tinggi yang stabil meski kondisi ruang CVT bersuhu tinggi.',
    specs: [
      { label: 'Merek', value: 'Proper Racing Line' },
      { label: 'Material Tapak', value: 'Genuine Carbon Kevlar Composite' },
      { label: 'Kompatibilitas Mangkok', value: 'Standar & Mangkok Kartel' },
      { label: 'Keunggulan', value: 'Anti-Selip & Minim Gredek' },
    ],
  },
  {
    id: 'prod-wrc-fullsys-04',
    sku: 'WRC-EXH-004',
    brand: 'WRC Exhaust',
    name: 'Knalpot Racing Full System Standar Racing',
    category: 'Knalpot',
    compatibility: 'Yamaha Aerox 155 / NMAX',
    price: 850000,
    stock: 7,
    image: '/src/assets/images/part_titanium_exhaust_1796901747499.jpg',
    description:
      'Knalpot Full System tipe Standar Racing buatan WRC Exhaust Indonesia. Menggunakan pipa header Stainless Steel 304 las argon rapi dengan karakter suara ngebass adem yang aman untuk penggunaan harian maupun touring.',
    specs: [
      { label: 'Merek', value: 'WRC Exhaust Indonesia' },
      { label: 'Tipe', value: 'Full System Standar Racing' },
      { label: 'Material Header', value: 'Stainless Steel SUS304 Bending' },
      { label: 'Diameter Pipa', value: 'Inlet 26–32 mm / Outlet 38 mm' },
    ],
  },
  {
    id: 'prod-wrc-slipon-05',
    sku: 'WRC-EXH-005',
    brand: 'WRC Exhaust',
    name: 'Knalpot Racing Slip-On Carbon Series',
    category: 'Knalpot',
    compatibility: 'R15 V3 / CBR150R',
    price: 1150000,
    stock: 3,
    image: '/src/assets/images/part_titanium_exhaust_1796901747499.jpg',
    description:
      'Silencer slip-on Carbon Series dari WRC Exhaust Indonesia dengan balutan serat karbon asli dan end-cap presisi. Menawarkan aliran gas buang lebih plong pada putaran atas untuk motor sport 150cc.',
    specs: [
      { label: 'Merek', value: 'WRC Exhaust Indonesia' },
      { label: 'Tipe', value: 'Slip-On 50 mm Carbon Series' },
      { label: 'Material Body', value: 'Stainless Brushed + Real Carbon Fiber' },
      { label: 'Kelengkapan', value: 'Silencer, Mid-Pipe, Per & DB Killer' },
    ],
  },
  {
    id: 'prod-motul-scooter-06',
    sku: 'MTL-OIL-006',
    brand: 'Motul',
    name: 'Oli Mesin Motul Scooter Power LE 10W-30 1L',
    category: 'Mesin & CVT',
    compatibility: 'Full Synthetic Matic',
    price: 135000,
    stock: 28,
    image: 'svg:engine-oil',
    description:
      'Pelumas 100% Full Synthetic Low Emission (LE) yang diformulasikan khusus untuk skuter matic 4-tak modern. Menjaga kebersihan piston, menghemat bahan bakar, dan memberikan perlindungan maksimal di lalu lintas stop-and-go.',
    specs: [
      { label: 'Merek', value: 'Motul' },
      { label: 'Viskositas', value: 'SAE 10W-30 (100% Synthetic)' },
      { label: 'Standar Mutu', value: 'API SN / JASO MB' },
      { label: 'Volume Kemasan', value: '1 Liter (1.000 ml)' },
    ],
  },
  {
    id: 'prod-motul-5100-07',
    sku: 'MTL-OIL-007',
    brand: 'Motul',
    name: 'Oli Mesin Motul 5100 Ester 10W-40 1L',
    category: 'Mesin & CVT',
    compatibility: 'Motor Sport & Bebek',
    price: 160000,
    stock: 24,
    image: 'svg:motul-5100',
    description:
      'Oli mesin Technosynthese berbasis Ester dari Motul yang dirancang untuk motor sport dan bebek berkopling basah. Memberikan perpindahan gigi lebih halus serta menjaga kestabilan viskositas pada suhu mesin tinggi.',
    specs: [
      { label: 'Merek', value: 'Motul' },
      { label: 'Viskositas', value: 'SAE 10W-40 (Ester Technosynthese)' },
      { label: 'Standar Mutu', value: 'API SM / JASO MA2' },
      { label: 'Volume Kemasan', value: '1 Liter (1.000 ml)' },
    ],
  },
  {
    id: 'prod-motul-gear-08',
    sku: 'MTL-OIL-008',
    brand: 'Motul',
    name: 'Oli Gardan / Gear Oil Scooter 150ml',
    category: 'Mesin & CVT',
    compatibility: 'Universal Motor Matic',
    price: 32000,
    stock: 40,
    image: 'svg:gear-oil',
    description:
      'Oli transmisi gardan khusus skuter matic dari Motul dalam kemasan tube corong 150 ml. Melindungi roda gigi reduksi dari keausan ekstrem, menjaga suhu girboks tetap rendah, dan meredam suara dengung.',
    specs: [
      { label: 'Merek', value: 'Motul' },
      { label: 'Viskositas', value: 'SAE 80W-90' },
      { label: 'Standar Mutu', value: 'API GL-4' },
      { label: 'Volume Kemasan', value: '150 ml (Tube Corong Praktis)' },
    ],
  },
  {
    id: 'prod-rcb-radial-09',
    sku: 'RCB-BRK-009',
    brand: 'RCB',
    name: 'Master Rem Radial S1 14mm & Kaliper Rem',
    category: 'Kaki-kaki & Rem',
    compatibility: 'Universal',
    price: 1250000,
    stock: 6,
    image: '/src/assets/images/part_brake_caliper_pads_1796901750497.jpg',
    description:
      'Paket pengereman performa tinggi dari RCB (Racing Boy) seri S1 Radial 14mm dipadukan dengan kaliper CNC forged alloy. Memberikan modulasi pengereman yang sangat presisi, pakem, dan anti-blong saat penggunaan agresif.',
    specs: [
      { label: 'Merek', value: 'RCB (Racing Boy)' },
      { label: 'Diameter Piston Master', value: '14 mm Radial Forged S1' },
      { label: 'Material Kaliper', value: 'Forged Alloy CNC + Anodized Finish' },
      { label: 'Kelengkapan', value: 'Master Rem S1, Tabung Minyak & Kaliper' },
    ],
  },
  {
    id: 'prod-wrx-gp3-10',
    sku: 'WRX-EXH-010',
    brand: 'WRX Exhaust',
    name: 'Knalpot Racing WRX GP3 Stainless Half Blue',
    category: 'Knalpot',
    compatibility: 'CBR150R / R15 V3 / Ninja 250',
    price: 1350000,
    stock: 6,
    image: '/src/assets/images/part_titanium_exhaust_1796901747499.jpg',
    description:
      'Knalpot full system seri GP3 dari WRX Exhaust Indonesia dengan silencer tri-oval sandblast dan finishing ujung Half Blue bakar. Dirancang untuk memaksimalkan torsi menengah hingga RPM atas.',
    specs: [
      { label: 'Merek', value: 'WRX Exhaust Indonesia' },
      { label: 'Seri Silencer', value: 'GP3 K150 Stainless Half Blue' },
      { label: 'Material', value: 'Stainless Steel 304 + Sandblast Titanium Look' },
      { label: 'Kelengkapan', value: 'Header, Silencer, Clamp CNC & Per' },
    ],
  },
  {
    id: 'prod-wrx-oval-11',
    sku: 'WRX-EXH-011',
    brand: 'WRX Exhaust',
    name: 'Knalpot Racing WRX Oval K2 Matic Series',
    category: 'Knalpot',
    compatibility: 'NMAX / Aerox 155 / ADV 160',
    price: 920000,
    stock: 9,
    image: 'svg:wrx-oval',
    description:
      'Knalpot WRX Oval K2 khusus skuter matic 150cc–160cc dengan karakter suara padat bertenaga namun tetap nyaman dipakai harian. Menggunakan las TIG argon presisi serta glasswool serat keramik tahan lama.',
    specs: [
      { label: 'Merek', value: 'WRX Exhaust Indonesia' },
      { label: 'Tipe', value: 'Full System Oval K2 Matic' },
      { label: 'Diameter Leher', value: '26 mm Step 28–32 mm' },
      { label: 'Garansi', value: 'Repack Glasswool Resmi WRX' },
    ],
  },
  {
    id: 'prod-arumi-footstep-12',
    sku: 'ARM-ACC-012',
    brand: 'Arumi',
    name: 'Footstep Underbone CNC Billet Pro Series',
    category: 'Aksesoris',
    compatibility: 'R15 V3 / CBR150R / GSX-R150',
    price: 675000,
    stock: 8,
    image: 'svg:arumi-footstep',
    description:
      'Footstep underbone CNC billet buatan Arumi Moto Parts berbahan aluminium 6061-T6 dengan dual bearing pada tuas persneling dan rem belakang agar perpindahan gigi sangat ringan dan presisi.',
    specs: [
      { label: 'Merek', value: 'Arumi' },
      { label: 'Material', value: 'Aluminium Alloy CNC 6061-T6' },
      { label: 'Bearing Tuas', value: 'Dual Sealed Ball Bearing' },
      { label: 'Posisi Pijakan', value: 'Multi-Step Adjustable 4 Posisi' },
    ],
  },
  {
    id: 'prod-arumi-wheel-13',
    sku: 'ARM-LEG-013',
    brand: 'Arumi',
    name: 'Velg Forged CNC Racing 14 Inch Ringan',
    category: 'Kaki-kaki & Rem',
    compatibility: 'Vario 150 / Aerox 155 / NMAX',
    price: 2150000,
    stock: 4,
    image: '/src/assets/images/part_forged_wheel_rim_1796901750636.jpg',
    description:
      'Sepasang velg racing CNC ringan dari Arumi dengan struktur palang presisi yang mengurangi unsprung weight motor matic secara signifikan untuk handling lebih lincah saat menikung maupun akselerasi.',
    specs: [
      { label: 'Merek', value: 'Arumi' },
      { label: 'Ukuran Ring', value: '14 Inch (Depan 1.85 / Belakang 2.15)' },
      { label: 'Proses Produksi', value: 'CNC Billet Finishing Anodized' },
      { label: 'Bobot', value: 'Ultra-Light Street & Track Spec' },
    ],
  },
];
