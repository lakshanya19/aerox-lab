export type ShoeMaterial =
  | 'carbon-mesh'
  | 'matte-leather'
  | 'engineered-knit'
  | 'ballistic-nylon';

export type ShoeSilhouette =
  | 'runner'
  | 'street'
  | 'court'
  | 'minimal'
  | 'collab';

export interface ShoeColorConfig {
  upper: string;
  sole: string;
  laces: string;
  logo: string;
  heel: string;
  sidePanel: string;
  material: ShoeMaterial;
}

export interface ColorwayPreset {
  name: string;
  config: ShoeColorConfig;
}

export interface ProductSpecs {
  weight: string;
  drop: string;
  cushion: string;
  plate: string;
  traction: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  title: string;
  comment: string;
  verified: boolean;
  size: string;
  date: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  accentColor: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  categoryId: string;
  categoryName: string;
  silhouette: ShoeSilhouette;
  priceInr: number;
  compareAtInr?: number;
  description: string;
  specs: ProductSpecs;
  materialsInfo: string;
  defaultConfig: ShoeColorConfig;
  colorways: ColorwayPreset[];
  sizesStock: Record<string, number>;
  isFeatured: boolean;
  isTrending: boolean;
  isBestSeller: boolean;
  isLimitedDrop: boolean;
  dropEndsAt?: string;
  popularity: number;
  createdAt: string;
  fallbackImage?: string;
  heroModelImage?: string;
  angleImages?: {
    side?: string;
    front?: string;
    front34?: string;
    medial?: string;
    back34?: string;
    top?: string;
    heel?: string;
    sole?: string;
  };
  modelUrl?: string;
  reviews: Review[];
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  priceInr: number;
  currency?: 'INR' | 'EUR';
  image?: string;
  size: string;
  quantity: number;
  config: ShoeColorConfig;
  silhouette: ShoeSilhouette;
  isCustom?: boolean;
  customLabel?: string;
}

export interface SavedDesign {
  id: string;
  name: string;
  productId: string;
  silhouette: ShoeSilhouette;
  config: ShoeColorConfig;
  createdAt: string;
}

export interface DiscountCode {
  id: string;
  code: string;
  percentOff: number;
  minOrderInr: number;
  active: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: CartItem[];
  subtotalInr: number;
  discountInr: number;
  shippingInr: number;
  totalInr: number;
  couponCode?: string;
  paymentMethod: 'razorpay' | 'cod';
  paymentStatus: 'pending' | 'awaiting_verification' | 'paid' | 'failed';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  orderStatus: 'processing' | 'crafting' | 'shipped' | 'delivered';
  createdAt: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  ordersCount: number;
  totalSpentInr: number;
  lastOrderAt: string;
}

export type ActivePage =
  | 'home'
  | 'showroom'
  | 'customise'
  | 'product'
  | 'checkout'
  | 'admin';

export const UK_SIZES = [
  'UK 3',
  'UK 4',
  'UK 5',
  'UK 6',
  'UK 7',
  'UK 8',
  'UK 9',
  'UK 10',
  'UK 11',
  'UK 12',
] as const;
