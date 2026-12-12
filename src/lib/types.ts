export type Language = 'en' | 'ur';

export interface MenuItemVariant {
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  nameUr?: string;
  subtitle?: string;
  category: string;
  description: string;
  descriptionUr?: string;
  price: number;
  currency: string;
  unit: string;
  image: string;
  available: boolean;
  preOrderRequired: boolean;
  preOrderNotice: string;
  variants: MenuItemVariant[];
  tags: string[];
  rating?: number;
  reviewCount?: number;
  updatedAt: string;
}

export interface CustomerReview {
  id: string;
  authorName: string;
  rating: number;
  dishName?: string;
  comment: string;
  source: 'website' | 'google';
  approved: boolean;
  createdAt: string;
}

export type DeliveryFeePolicy = 'NEEDS_CONFIRMATION' | 'FREE' | 'FLAT' | 'THRESHOLD';

export interface OpeningHourRule {
  day: string;
  open: string;
  close: string;
  closed?: boolean;
}

export interface BusinessSettings {
  name: string;
  displayName: string;
  tagline: string;
  description: string;
  logoPath: string;
  addressFull: string;
  addressDisplay: string;
  area: string;
  city: string;
  province: string;
  country: string;
  mapUrl: string;
  addressStatus: string;
  phoneDisplay: string;
  phoneE164: string;
  whatsappNumber: string;
  whatsappChatUrl: string;
  whatsappCatalogueUrl: string;
  email: string;
  instagramUrl: string;
  facebookUrl: string;
  deliveryAvailable: boolean;
  pickupAvailable: boolean;
  estimatedDeliveryMinutes: number;
  deliveryAreas: string[];
  deliveryFeePolicy: DeliveryFeePolicy;
  flatDeliveryFee: number | null;
  freeDeliveryAbove: number | null;
  minimumOrder: number | null;
  openingHours: OpeningHourRule[];
  serviceNotes: string;
  customerNote: string;
  orderConfirmationNote: string;
  currency: string;
  primaryColour: string;
  secondaryColour: string;
  googleRating: number | null;
  googleReviewCount: number | null;
  catalogueLastVerified: string | null;
  updatedAt: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'completed'
  | 'cancelled';

export type FulfilmentType = 'delivery' | 'pickup';

export interface OrderItem {
  menuItemId: string;
  itemNameSnapshot: string;
  unitPriceSnapshot: number;
  quantity: number;
  selectedVariant: string | null;
  lineTotal: number;
}

export interface Order {
  id: string;
  trackingToken: string;
  createdAt: string;
  updatedAt: string;
  customerName: string;
  customerPhone: string;
  fulfilmentType: FulfilmentType;
  deliveryArea?: string;
  deliveryAddress: string;
  preferredTime?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number | null;
  total: number;
  currency: string;
  estimatedDeliveryMinutes: number;
  estimatedReadyAt: string;
  notes: string;
  adminNotes?: string;
  status: OrderStatus;
}

export interface PublicOrderView {
  id: string;
  createdAt: string;
  updatedAt: string;
  customerName: string;
  customerPhoneMasked: string;
  fulfilmentType: FulfilmentType;
  deliveryArea?: string;
  deliveryAddressSummary: string;
  preferredTime?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number | null;
  total: number;
  currency: string;
  estimatedDeliveryMinutes: number;
  estimatedReadyAt: string;
  notes: string;
  status: OrderStatus;
}

export interface StorefrontPayload {
  business: BusinessSettings;
  menu: MenuItem[];
  categories: string[];
  reviews: CustomerReview[];
}

export interface DatabaseState {
  settings: BusinessSettings;
  menu: MenuItem[];
  orders: Order[];
  reviews: CustomerReview[];
}
