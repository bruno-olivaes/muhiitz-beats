export type UserRole = 'admin' | 'customer';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  artistName: string;
  whatsapp: string;
  role: UserRole;
  createdAt: string;
}

export interface SiteSettings {
  id: number;
  brandName: string;
  tagline: string;
  bio: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  logoUrl: string;
  accentColor: string;
  promoBannerActive: boolean;
  promoBannerText: string;
  instagramUrl: string;
  youtubeUrl: string;
  spotifyUrl: string;
  whatsappNumber: string;
  contactEmail: string;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
}

export type BeatStatus = 'draft' | 'published' | 'exclusive_sold';

export interface BeatLicenseOverride {
  beatId: string;
  licenseTierId: string;
  priceCents: number | null;
  isEnabled: boolean;
}

export interface Beat {
  id: string;
  slug: string;
  title: string;
  bpm: number;
  musicalKey: string;
  genre: string;
  mood: string;
  tags: string[];
  durationSec: number;
  coverUrl: string;
  previewAudioUrl: string;
  untaggedMp3Key: string;
  wavKey: string;
  stemsZipKey: string;
  status: BeatStatus;
  isFeatured: boolean;
  playsCount: number;
  overrides?: BeatLicenseOverride[];
  createdAt: string;
  updatedAt: string;
}

export interface LicenseTier {
  id: string;
  name: string;
  slug: string;
  description: string;
  priceCents: number;
  deliversMp3: boolean;
  deliversWav: boolean;
  deliversStems: boolean;
  isExclusive: boolean;
  features: string[];
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BulkDeal {
  id: string;
  name: string;
  buyQuantity: number;
  freeQuantity: number;
  appliesToLicenseIds: string[];
  isActive: boolean;
  createdAt: string;
}

export type CouponDiscountType = 'percent' | 'fixed';

export interface Coupon {
  id: string;
  code: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minOrderCents: number;
  maxUses: number | null;
  usesCount: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
}

export type OrderStatus = 'pending' | 'paid' | 'cancelled' | 'refunded';

export interface OrderItem {
  id: string;
  orderId: string;
  beatId: string;
  licenseTierId: string;
  beatTitle: string;
  beatSlug: string;
  licenseName: string;
  unitPriceCents: number;
  isFreeFromDeal: boolean;
  isExclusive: boolean;
  deliversMp3: boolean;
  deliversWav: boolean;
  deliversStems: boolean;
}

export interface Order {
  id: string;
  userId: string | null;
  buyerEmail: string;
  buyerName: string;
  buyerArtistName: string;
  subtotalCents: number;
  bulkDiscountCents: number;
  couponDiscountCents: number;
  totalCents: number;
  couponId: string | null;
  couponCode: string;
  mpPaymentId: string;
  mpPreferenceId: string;
  paymentMethod: string;
  status: OrderStatus;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
}

export interface CartItemInput {
  beatId: string;
  licenseTierId: string;
}

export interface PricedCartItem {
  beatId: string;
  licenseTierId: string;
  beatTitle: string;
  beatSlug: string;
  coverUrl: string;
  licenseName: string;
  unitPriceCents: number;
  isFreeFromDeal: boolean;
  isExclusive: boolean;
  deliversMp3: boolean;
  deliversWav: boolean;
  deliversStems: boolean;
}

export interface UpsellHint {
  dealName: string;
  remainingToUnlock: number;
  freeQuantity: number;
  eligibleLicenseNames: string[];
}

export interface PricingSummary {
  items: PricedCartItem[];
  subtotalCents: number;
  bulkDiscountCents: number;
  appliedDealName: string | null;
  couponDiscountCents: number;
  appliedCouponCode: string | null;
  couponError: string | null;
  totalCents: number;
  upsellHint: UpsellHint | null;
  validationErrors: string[];
}

export interface DashboardStats {
  totalRevenueCents: number;
  monthlyRevenueCents: number;
  paidOrdersCount: number;
  pendingOrdersCount: number;
  averageTicketCents: number;
  publishedBeatsCount: number;
  exclusiveSoldCount: number;
  totalPlays: number;
  topBeats: Beat[];
  recentOrders: Order[];
}

export type AudioDeliverableFormat = 'mp3' | 'wav' | 'stems';
