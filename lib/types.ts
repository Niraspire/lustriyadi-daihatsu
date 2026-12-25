import type { PromotionStatus, SuggestionStatus } from "@/lib/validation";

export interface SiteSettings {
  salesName: string | null;
  salesBio: string | null;
  salesEmail: string | null;
  profileImageUrl: string | null;
  heroTitle: string | null;
  heroDescription: string | null;
  heroImageUrl: string | null;
  logoUrl: string | null;
  whatsappNumber: string | null;
  whatsappMessage: string | null;
  serviceArea: string | null;
  instagramUrl: string | null;
  facebookUrl: string | null;
  youtubeUrl: string | null;
  tiktokUrl: string | null;
  updatedAt: string | null;
}

export interface VehicleVariantItem {
  name: string;
  priceIdr?: number | null;
  priceLabel?: string | null;
}

export interface VehicleVideoItem {
  url: string;
  title?: string | null;
  mimeType?: string | null;
}

export interface AdminUserItem {
  id: string;
  username: string;
  role: "admin" | "superadmin";
  isActive: boolean;
  failedLoginAttempts: number;
  lockedUntil: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VehicleItem {
  id: string;
  name: string;
  category: string | null;
  variant: string | null;
  description: string | null;
  priceLabel: string | null;
  priceFromIdr?: number | null;
  imageUrl: string | null;
  galleryImages?: string[];
  videos?: VehicleVideoItem[];
  productionYear?: number | null;
  engineCapacity?: string | null;
  engineSpec?: string | null;
  fuelType?: string | null;
  transmission?: string | null;
  seatingCapacity?: string | null;
  dimensions?: string | null;
  exteriorFeatures?: string | null;
  interiorFeatures?: string | null;
  safetyFeatures?: string | null;
  availableColors?: string | null;
  variants?: VehicleVariantItem[];
  soldCount: number;
  isPublished: boolean;
  isPinned: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface PromotionItem {
  id: string;
  title: string;
  description: string | null;
  posterUrl: string | null;
  startsAt: string | null;
  endsAt: string | null;
  serviceArea: string | null;
  terms: string | null;
  isPublished: boolean;
  sortOrder: number;
  status: PromotionStatus;
  updatedAt: string;
  appliesToAllVehicles?: boolean;
  vehicleNames?: string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
}

export interface GalleryItem {
  id: string;
  title: string | null;
  imageUrl: string;
  altText: string | null;
  isPublished: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface TestimonialItem {
  id: string;
  customerName: string;
  content: string;
  isPublished: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface HeroSlideItem {
  id: string;
  mediaType: "image" | "video";
  mediaUrl: string;
  caption: string | null;
  altText: string | null;
  isPublished: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface SuggestionItem {
  id: string;
  senderName: string;
  message: string;
  status: SuggestionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MonthlySaleItem {
  saleMonth: string; // YYYY-MM-01
  unitsSold: number;
}

/** Aggregate page views (not unique visitors), keyed to Jakarta calendar days. */
export interface VisitStats {
  today: number;
  thisMonth: number;
}

export interface ActionResult {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
}

export const EMPTY_SETTINGS: SiteSettings = {
  salesName: null,
  salesBio: null,
  salesEmail: null,
  profileImageUrl: null,
  heroTitle: null,
  heroDescription: null,
  heroImageUrl: null,
  logoUrl: null,
  whatsappNumber: null,
  whatsappMessage: null,
  serviceArea: null,
  instagramUrl: null,
  facebookUrl: null,
  youtubeUrl: null,
  tiktokUrl: null,
  updatedAt: null,
};

export const MAX_PINNED_VEHICLES = 5;
export const MAX_VEHICLES = 5;
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_VIDEO_UPLOAD_BYTES = 50 * 1024 * 1024;
export const MAX_VEHICLE_IMAGES = 15;
export const MAX_VEHICLE_VIDEOS = 6;
