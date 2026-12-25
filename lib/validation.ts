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
  /^\/uploads\/(vehicles|promotions|gallery|hero|settings)\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|mp4|webm|mov)$/i;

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

export function formatRupiah(value: number | null | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    return "";
  }
  const rounded = Math.round(value);
  return `Rp${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

export function formatIndonesianNumber(value: number): string {
  if (!Number.isSafeInteger(value) || value < 0) return "";

  const underOneThousand = (number: number): string => {
    const units = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"];
    if (number < 10) return units[number];
    if (number === 10) return "sepuluh";
    if (number === 11) return "sebelas";
    if (number < 20) return `${underOneThousand(number - 10)} belas`;
    if (number < 100) {
      return `${units[Math.floor(number / 10)]} puluh${number % 10 ? ` ${units[number % 10]}` : ""}`;
    }
    if (number < 200) return `seratus${number % 100 ? ` ${underOneThousand(number % 100)}` : ""}`;
    return `${units[Math.floor(number / 100)]} ratus${number % 100 ? ` ${underOneThousand(number % 100)}` : ""}`;
  };

  const scales = [
    { value: 1_000_000_000_000, name: "triliun" },
    { value: 1_000_000_000, name: "miliar" },
    { value: 1_000_000, name: "juta" },
    { value: 1_000, name: "ribu" },
  ];

  for (const scale of scales) {
    if (value >= scale.value) {
      const prefix = scale.value === 1_000
        ? (Math.floor(value / scale.value) === 1 ? "se" : underOneThousand(Math.floor(value / scale.value)))
        : underOneThousand(Math.floor(value / scale.value));
      const remainder = value % scale.value;
      return `${prefix} ${scale.name}${remainder ? ` ${formatIndonesianNumber(remainder)}` : ""}`;
    }
  }

  return underOneThousand(value);
}

export function formatRupiahWithWords(value: number | null | undefined): string {
  const formatted = formatRupiah(value);
  if (!formatted || typeof value !== "number") return formatted;
  const words = formatIndonesianNumber(Math.round(value));
  return words ? `${formatted} (${words})` : formatted;
}

export function formatIndonesianPriceInput(value: unknown): string {
  const parsed = parseOptionalPriceIdr(value);
  if (parsed.value === null) return "";
  return parsed.value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function parseOptionalPriceIdr(value: unknown): {
  value: number | null;
  error: string | null;
} {
  if (value === null || value === undefined) return { value: null, error: null };
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value < 0 || value > 100_000_000_000) {
      return { value: null, error: "Harga OTR harus berupa angka valid." };
    }
    return { value: Math.round(value), error: null };
  }
  const raw = String(value).trim();
  if (!raw) return { value: null, error: null };
  const cleaned = raw.replace(/^(rp\.?\s*)/i, "").replace(/[.,\s_]/g, "");
  if (!/^\d+$/.test(cleaned)) {
    return { value: null, error: "Harga OTR harus berupa angka Rupiah yang valid." };
  }
  const parsed = Number(cleaned);
  if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > 100_000_000_000) {
    return { value: null, error: "Nominal harga OTR di luar batas yang didukung." };
  }
  return { value: parsed, error: null };
}

export function parseOptionalProductionYear(value: unknown): {
  value: number | null;
  error: string | null;
} {
  if (value === null || value === undefined) return { value: null, error: null };
  const raw = String(value).trim();
  if (!raw) return { value: null, error: null };
  if (!/^\d{4}$/.test(raw)) {
    return { value: null, error: "Tahun produksi harus berupa 4 digit angka (contoh: 2026)." };
  }
  const year = Number(raw);
  if (year < 1990 || year > 2100) {
    return { value: null, error: "Tahun produksi harus di antara 1990 sampai 2100." };
  }
  return { value: year, error: null };
}

export function parseVehicleGalleryUrls(value: unknown): {
  value: string[];
  error: string | null;
} {
  if (value === null || value === undefined) return { value: [], error: null };
  if (!Array.isArray(value)) {
    return { value: [], error: "Daftar foto kendaraan tidak valid." };
  }
  if (value.length > 15) {
    return { value: [], error: "Maksimal 15 foto per kendaraan." };
  }
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of value) {
    const check = optionalMediaUrl(item);
    if (check.error) {
      return { value: [], error: check.error };
    }
    if (check.value && !seen.has(check.value)) {
      seen.add(check.value);
      result.push(check.value);
    }
  }
  return { value: result, error: null };
}

export function parseVehicleVariants(value: unknown): {
  value: { name: string; priceIdr: number | null; priceLabel: string | null }[];
  error: string | null;
} {
  if (value === null || value === undefined) return { value: [], error: null };
  if (!Array.isArray(value)) {
    return { value: [], error: "Daftar varian kendaraan tidak valid." };
  }
  if (value.length > 30) {
    return { value: [], error: "Maksimal 30 varian per kendaraan." };
  }
  const result: { name: string; priceIdr: number | null; priceLabel: string | null }[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    const name = cleanText(obj.name, 120);
    const priceLabel = optionalText(obj.priceLabel, 80);
    const priceCheck = parseOptionalPriceIdr(obj.priceIdr);
    if (priceCheck.error) {
      return { value: [], error: `Harga varian "${name || "-"}" tidak valid.` };
    }
    if (!name && priceCheck.value === null && !priceLabel) {
      continue;
    }
    if (!name) {
      return { value: [], error: "Nama varian wajib diisi jika menambahkan baris varian." };
    }
    result.push({
      name,
      priceIdr: priceCheck.value,
      priceLabel,
    });
  }
  return { value: result, error: null };
}

export function getVehicleImages(vehicle: {
  imageUrl?: string | null;
  galleryImages?: string[] | null;
}): string[] {
  const seen = new Set<string>();
  const images: string[] = [];

  if (Array.isArray(vehicle.galleryImages)) {
    for (const url of vehicle.galleryImages) {
      if (typeof url === "string" && isSafeMediaUrl(url) && !seen.has(url)) {
        seen.add(url);
        images.push(url);
      }
    }
  }

  if (vehicle.imageUrl && isSafeMediaUrl(vehicle.imageUrl) && !seen.has(vehicle.imageUrl)) {
    images.unshift(vehicle.imageUrl);
  }

  return images;
}

export function getStartingOtrPrice(vehicle: {
  priceFromIdr?: number | null;
  priceLabel?: string | null;
  variants?: { priceIdr?: number | null }[] | null;
}): {
  formatted: string;
  isStartingFrom: boolean;
  numericValue: number | null;
} {
  if (
    typeof vehicle.priceFromIdr === "number" &&
    Number.isFinite(vehicle.priceFromIdr) &&
    vehicle.priceFromIdr > 0
  ) {
    return {
      formatted: formatRupiahWithWords(vehicle.priceFromIdr),
      isStartingFrom: true,
      numericValue: vehicle.priceFromIdr,
    };
  }

  if (Array.isArray(vehicle.variants)) {
    const variantPrices = vehicle.variants
      .map((v) => v.priceIdr)
      .filter((p): p is number => typeof p === "number" && Number.isFinite(p) && p > 0);
    if (variantPrices.length > 0) {
      const min = Math.min(...variantPrices);
      return {
        formatted: formatRupiahWithWords(min),
        isStartingFrom: true,
        numericValue: min,
      };
    }
  }

  const label = vehicle.priceLabel?.trim() ?? "";
  if (label) {
    return {
      formatted: label,
      isStartingFrom: false,
      numericValue: null,
    };
  }

  return {
    formatted: "",
    isStartingFrom: false,
    numericValue: null,
  };
}

export function splitMultilineList(value: string | null | undefined): string[] {
  if (!value) return [];
  return value
    .split(/\r?\n|;/)
    .map((line) => line.replace(/^\s*[-•*]\s+/, "").trim())
    .filter(Boolean);
}

export function detectVideoMime(
  bytes: Uint8Array
): "video/mp4" | "video/webm" | "video/quicktime" | null {
  if (bytes.length < 12) return null;

  // WebM / Matroska EBML header: 1A 45 DF A3
  if (
    bytes[0] === 0x1a &&
    bytes[1] === 0x45 &&
    bytes[2] === 0xdf &&
    bytes[3] === 0xa3
  ) {
    return "video/webm";
  }

  // ISO Base Media File Format (MP4 / QuickTime): bytes 4..7 == "ftyp"
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (brand === "qt  ") {
      return "video/quicktime";
    }
    return "video/mp4";
  }

  return null;
}

const ALLOWED_VIDEO_MIMES = new Set(["video/mp4", "video/webm", "video/quicktime"]);

export function parseVehicleVideos(value: unknown): {
  value: { url: string; title: string | null; mimeType: string | null }[];
  error: string | null;
} {
  if (value === null || value === undefined) return { value: [], error: null };
  if (!Array.isArray(value)) {
    return { value: [], error: "Daftar video kendaraan tidak valid." };
  }
  if (value.length > 6) {
    return { value: [], error: "Maksimal 6 video per kendaraan." };
  }
  const seen = new Set<string>();
  const result: { url: string; title: string | null; mimeType: string | null }[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    const urlCheck = optionalMediaUrl(obj.url);
    if (urlCheck.error) {
      return { value: [], error: urlCheck.error };
    }
    if (!urlCheck.value || seen.has(urlCheck.value)) continue;
    seen.add(urlCheck.value);
    const title = optionalText(obj.title, 120);
    const rawMime = typeof obj.mimeType === "string" ? obj.mimeType.trim().toLowerCase() : "";
    const mimeType = ALLOWED_VIDEO_MIMES.has(rawMime) ? rawMime : null;
    result.push({ url: urlCheck.value, title, mimeType });
  }
  return { value: result, error: null };
}

const ADMIN_USERNAME_RE = /^[a-z0-9._-]{2,50}$/;

export function isValidAdminUsername(username: string): boolean {
  return ADMIN_USERNAME_RE.test(username.trim().toLowerCase());
}

export function validateAdminPassword(
  password: string,
  required: boolean
): string | null {
  if (!password) {
    return required ? "Kata sandi wajib diisi." : null;
  }
  if (password.length < 8) {
    return "Kata sandi minimal 8 karakter.";
  }
  if (password.length > 200) {
    return "Kata sandi maksimal 200 karakter.";
  }
  return null;
}

export function isManagedMediaUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return isLocalUploadPath(url) || isBlobStorageUrl(url);
}
