export type CategorySlug = 'handmade' | 'digital' | 'resin' | 'lippan';

export type ArtworkKey =
  // Handmade (18)
  | 'working-model'
  | 'demo-model'
  | 'gift-hamper'
  | 'minimal-decor-file'
  | 'heavy-decor-file'
  | 'poster'
  | 'cards'
  | 'artificial-bouquets'
  | 'canvas-painting'
  | 'customised-journals'
  | 'customised-banners'
  | 'wedding-hampers'
  | 'handmade-magazines'
  | 'customised-ring-platter'
  | 'keychains'
  | 'mystery-accessory-jars'
  | 'bag-charms'
  | 'letters-envelopes'
  // Digital (10)
  | 'ppt'
  | 'flyers'
  | 'pamphlets'
  | 'digital-cards'
  | 'ebook-cover'
  | 'digital-scrapbook'
  | 'infographics'
  | 'e-magazines'
  | 'brand-websites'
  | 'brand-social-media'
  // Resin (12)
  | 'earrings'
  | 'pendants'
  | 'bookmarks'
  | 'bracelet'
  | 'keyrings'
  | 'preserving-moments-hampers'
  | 'resin-coasters'
  | 'resin-photo-frames'
  | 'resin-name-plates'
  | 'resin-wallart'
  | 'trinket-tray'
  | 'paper-weights'
  // Lippan Design (6)
  | 'lippan-diya-holders'
  | 'lippan-wall-decor'
  | 'lippan-photo-frames'
  | 'lippan-tilak-platter'
  | 'lippan-rangoli'
  | 'lippan-chauki';

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: CategorySlug;
  badge?: string;
  isDigital: boolean;
  artwork: ArtworkKey;
  description: string;
  details: string[];
  leadTime: string;
  dimensionsOrFormat: string;
  sku: string;
  stock: number;
}

export interface CategoryMeta {
  slug: CategorySlug;
  name: string;
  shortTitle: string;
  eyebrow: string;
  tagline: string;
  description: string;
  highlights: string[];
  itemCount: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  customDescription: string;
}

export interface Address {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  passwordHash: string;
  createdAt: string;
  savedAddress?: Address;
}

export type OrderStatus =
  | 'Pending Review'
  | 'Quoted'
  | 'Confirmed'
  | 'Rejected'
  | 'Declined'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Completed';

export type PaymentMethod = 'upi' | 'card';

export interface OrderItem {
  productId: string;
  name: string;
  category: CategorySlug;
  quantity: number;
  artwork: ArtworkKey;
  isDigital: boolean;
  customDescription: string;
}

export interface SpinReward {
  id: string;
  userId: string;
  discountPercent: number;
  wonAt: string;
  status: 'available' | 'reserved' | 'redeemed';
  orderId?: string;
}

export interface OrderQuote {
  itemsPrice: number;
  shippingFee: number;
  discountPercent?: number;
  discountAmount?: number;
  spinRewardId?: string;
  total: number;
  adminNote: string;
  estimatedDelivery: string;
  quotedAt: string;
  /** @deprecated Legacy free shipping reward (kept for old orders). */
  freeShippingRewardApplied?: boolean;
  /** @deprecated Legacy waived shipping fee (kept for old orders). */
  waivedShippingFee?: number;
}

export interface StudioSettings {
  studioName: string;
  tagline: string;
  contactEmail: string;
  defaultShippingFee: number;
  physicalLeadTime: string;
  digitalLeadTime: string;
  acceptingOrders: boolean;
  announcement: string;
  streakEnabled: boolean;
  streakTargetOrders: number;
}

export type AdminSection =
  | 'overview'
  | 'orders'
  | 'messages'
  | 'products'
  | 'customers'
  | 'settings';

export type ChatSender = 'user' | 'admin';

export interface ChatAttachment {
  type: 'image';
  name: string;
  dataUrl: string;
}

export interface ChatReaction {
  emoji: string;
  by: ChatSender;
}

export interface ChatMessage {
  id: string;
  userId: string;
  sender: ChatSender;
  text: string;
  createdAt: string;
  deliveredAt?: string;
  readAt?: string;
  orderId?: string;
  replyToId?: string;
  attachment?: ChatAttachment;
  reactions?: ChatReaction[];
  deleted?: boolean;
  isSample?: boolean;
}

export interface ChatConversationMeta {
  userId: string;
  pinned?: boolean;
  muted?: boolean;
  lastClearedAt?: string;
}

export interface ChatTypingState {
  [userId: string]: {
    user?: number;
    admin?: number;
  };
}

export type ReviewStamp = 'rose' | 'daisy' | 'heart' | 'blossom';

export interface OrderReview {
  rating: number;
  moodTag?: string;
  message: string;
  stampChoice: ReviewStamp;
  submittedAt: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  items: OrderItem[];
  giftWrap: boolean;
  orderDescription: string;
  preferredDeadline?: string;
  hasPhysicalItems: boolean;
  contactEmail: string;
  contactPhone: string;
  shippingAddress?: Address;
  quote?: OrderQuote;
  rejectionReason?: string;
  customerNote?: string;
  paymentMethod?: PaymentMethod;
  paymentLabel?: string;
  utrNumber?: string;
  advanceAmount?: number;
  remainingAmount?: number;
  balancePaid?: boolean;
  balancePaymentMethod?: PaymentMethod;
  balancePaymentLabel?: string;
  balanceUtrNumber?: string;
  balancePaidAt?: string;
  confirmedAt?: string;
  estimatedDelivery: string;
  review?: OrderReview;
  spinRewardId?: string;
  discountPercent?: number;
  discountAmount?: number;
  /** @deprecated Legacy free shipping reward (kept for old orders). */
  freeShippingRewardApplied?: boolean;
  isSample?: boolean;
}

export type ViewRoute =
  | { name: 'home' }
  | { name: 'category'; category: CategorySlug | 'all' }
  | { name: 'checkout' }
  | { name: 'order-success'; orderId: string }
  | { name: 'profile'; tab: 'profile' | 'placed' | 'completed' }
  | { name: 'admin'; section?: AdminSection };
