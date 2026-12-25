export type PromotionStatus = "draft" | "upcoming" | "active" | "expired";

export type SuggestionStatus = "new" | "read" | "done";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-\d{2}$/;

export function isValidUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

export function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export function optionalText(value: unknown, maxLength: number): string | null {
  const cleaned = cleanText(value, maxLength);
  return cleaned.length > 0 ? cleaned : null;
}

export function parseNonNegativeInt(
  value: unknown,
  fallback = 0,
  max = 1_000_000
): number {
  const num = typeof value === "number" ? value : Number(String(value ?? "").trim());
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.min(Math.floor(num), max);
}

export function parseSortOrder(value: unknown): number {
  const num = typeof value === "number" ? value : Number(String(value ?? "").trim());
  if (!Number.isFinite(num)) return 0;
  return Math.max(-9999, Math.min(9999, Math.trunc(num)));
}

const LOCAL_UPLOAD_RE =
  /^\/uploads\/(vehicles|promotions|gallery|hero|settings)\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i;

export function isLocalUploadPath(value: string): boolean {
  return LOCAL_UPLOAD_RE.test(value);
}

export function isValidHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function optionalHttpsUrl(value: unknown): {
  value: string | null;
  error: string | null;
} {
  const raw = cleanText(value, 1000);
  if (!raw) return { value: null, error: null };
  if (!isValidHttpsUrl(raw)) {
    return { value: null, error: "URL harus diawali https:// dan valid." };
  }
  return { value: raw, error: null };
}

export function optionalMediaUrl(value: unknown): {
  value: string | null;
  error: string | null;
} {
  const raw = cleanText(value, 1000);
  if (!raw) return { value: null, error: null };
  if (!isValidHttpsUrl(raw) && !isLocalUploadPath(raw)) {
    return {
      value: null,
      error: "URL media harus berupa path /uploads/... atau URL https:// yang valid.",
    };
  }
  return { value: raw, error: null };
}

export function optionalEmail(value: unknown): {
  value: string | null;
  error: string | null;
} {
  const raw = cleanText(value, 160);
  if (!raw) return { value: null, error: null };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) {
    return { value: null, error: "Format email tidak valid." };
  }
  return { value: raw, error: null };
}

export function parseOptionalDate(value: unknown): {
  value: string | null;
  error: string | null;
} {
  const raw = cleanText(value, 20);
  if (!raw) return { value: null, error: null };
  if (!DATE_RE.test(raw)) {
    return { value: null, error: "Format tanggal harus YYYY-MM-DD." };
  }
  const parsed = new Date(`${raw}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== raw) {
    return { value: null, error: "Tanggal tidak valid." };
  }
  return { value: raw, error: null };
}

export function isValidDateRange(
  startsAt: string | null,
  endsAt: string | null
): boolean {
  if (!startsAt || !endsAt) return true;
  return endsAt >= startsAt;
}

export function parseMonthKey(value: unknown): string | null {
  const raw = cleanText(value, 10);
  if (!MONTH_RE.test(raw)) return null;
  const month = Number(raw.slice(5, 7));
  if (month < 1 || month > 12) return null;
  return `${raw}-01`;
}

export function getJakartaDateString(date = new Date()): string {
  // Format YYYY-MM-DD in Asia/Jakarta so promo expiry matches local Purwokerto date.
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function getPromotionStatus(
  promo: {
    isPublished: boolean;
    startsAt: string | null;
    endsAt: string | null;
  },
  today: string
): PromotionStatus {
  if (!promo.isPublished) return "draft";
  if (promo.startsAt && promo.startsAt > today) return "upcoming";
  if (promo.endsAt && promo.endsAt < today) return "expired";
  return "active";
}

export function normalizeWhatsappDigits(raw: string | null | undefined): string {
  const digits = String(raw ?? "").replace(/\D/g, "");
  if (digits.length < 8) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

export function buildWhatsappUrl(
  rawNumber: string | null | undefined,
  message?: string | null
): string | null {
  const digits = normalizeWhatsappDigits(rawNumber);
  if (!digits) return null;
  const base = `https://wa.me/${digits}`;
  const trimmed = message?.trim();
  if (!trimmed) return base;
  return `${base}?text=${encodeURIComponent(trimmed)}`;
}

export function formatIndonesianDate(dateStr: string | null): string {
  if (!dateStr) return "";
  const parsed = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function formatMonthLabel(dateStr: string): string {
  const parsed = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("id-ID", {
    month: "short",
    timeZone: "UTC",
  }).format(parsed);
}

export function formatMonthYear(dateStr: string): string {
  const parsed = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function detectImageMime(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

export function buildSocialEmbedUrl(
  platform: "instagram" | "facebook",
  permalink: string
): string | null {
  if (!isValidHttpsUrl(permalink)) return null;
  const parsed = new URL(permalink);
  const host = parsed.hostname.toLowerCase();

  if (platform === "instagram") {
    if (host !== "instagram.com" && host !== "www.instagram.com") return null;
    const match = parsed.pathname.match(/^\/(p|reel|tv)\/([A-Za-z0-9_-]+)/);
    if (!match) return null;
    return `https://www.instagram.com/${match[1]}/${match[2]}/embed/captioned/`;
  }

  if (
    host !== "facebook.com" &&
    host !== "www.facebook.com" &&
    host !== "m.facebook.com" &&
    host !== "fb.watch"
  ) {
    return null;
  }
  return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
    parsed.toString()
  )}&show_text=false`;
}

export function isBlobStorageUrl(url: string | null | undefined): url is string {
  if (!url || !isValidHttpsUrl(url)) return false;
  try {
    return new URL(url).hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}

export function isSafeMediaUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return isValidHttpsUrl(url) || isLocalUploadPath(url);
}
