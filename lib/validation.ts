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

export function parseRating(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5
    ? value
    : null;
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
    const host = parsed.hostname.replace(/\.$/, "").replace(/^\[|\]$/g, "").toLowerCase();
    if (
      parsed.protocol !== "https:" ||
      parsed.username ||
      parsed.password ||
      !host ||
      host === "localhost" ||
      host.endsWith(".localhost") ||
      host.endsWith(".local")
    ) {
      return false;
    }

    const octets = host.split(".").map(Number);
    if (
      octets.length === 4 &&
      octets.every((part) => Number.isInteger(part) && part >= 0 && part <= 255)
    ) {
      const [a, b] = octets;
      if (
        a === 0 || a === 10 || a === 127 ||
        (a === 169 && b === 254) ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168) ||
        a >= 224
      ) {
        return false;
      }
    }
    if (
      host === "::1" ||
      host.startsWith("fc") ||
      host.startsWith("fd") ||
      host.startsWith("fe8") ||
      host.startsWith("fe9") ||
      host.startsWith("fea") ||
      host.startsWith("feb") ||
      host.startsWith("::ffff:")
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function isDirectMediaUrl(
  value: string,
  mediaType: "image" | "video"
): boolean {
  const isLocal = isLocalUploadPath(value);
  if (!isLocal && !isValidHttpsUrl(value)) return false;
  const pathname = isLocal ? value.split(/[?#]/, 1)[0] : new URL(value).pathname;
  return mediaType === "image"
    ? /\.(jpe?g|png|webp)$/i.test(pathname)
    : /\.(mp4|webm|mov)$/i.test(pathname);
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
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) return "";
  return `Rp${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

export function formatIndonesianNumber(value: number): string {
  if (!Number.isSafeInteger(value) || value < 0) return "";
  const units = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"];
  const belowThousand = (n: number): string => {
    if (n < 10) return units[n];
    if (n === 10) return "sepuluh";
    if (n === 11) return "sebelas";
    if (n < 20) return `${belowThousand(n - 10)} belas`;
    if (n < 100) {
      return `${units[Math.floor(n / 10)]} puluh${n % 10 ? ` ${units[n % 10]}` : ""}`;
    }
    if (n < 200) return `seratus${n % 100 ? ` ${belowThousand(n % 100)}` : ""}`;
    return `${units[Math.floor(n / 100)]} ratus${n % 100 ? ` ${belowThousand(n % 100)}` : ""}`;
  };
  const scales = [
    [1_000_000_000_000, "triliun"],
    [1_000_000_000, "miliar"],
    [1_000_000, "juta"],
    [1_000, "ribu"],
  ] as const;
  for (const [scale, label] of scales) {
    if (value >= scale) {
      const count = Math.floor(value / scale);
      const prefix = scale === 1_000 && count === 1 ? "se" : formatIndonesianNumber(count);
      const remainder = value % scale;
      return `${prefix} ${label}${remainder ? ` ${formatIndonesianNumber(remainder)}` : ""}`;
    }
  }
  return belowThousand(value);
}

export function formatRupiahWithWords(value: number | null | undefined): string {
  const number = formatRupiah(value);
  if (!number || typeof value !== "number") return number;
  return `${number} (${formatIndonesianNumber(value)})`;
}

export function formatPriceLabel(value: string | null | undefined): string {
  const label = value?.trim() ?? "";
  if (!label) return "";
  const parsed = parseOptionalPriceIdr(label);
  return parsed.value && parsed.value > 0 ? formatRupiahWithWords(parsed.value) : label;
}

export function formatIndonesianPriceInput(value: unknown): string {
  const raw = typeof value === "number" ? String(value) : String(value ?? "");
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  const numeric = Number(digits);
  if (!Number.isSafeInteger(numeric)) return raw;
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function parseOptionalPriceIdr(value: unknown): {
  value: number | null;
  error: string | null;
} {
  if (value === null || value === undefined || String(value).trim() === "") {
    return { value: null, error: null };
  }
  const raw = typeof value === "number" ? String(value) : String(value).trim();
  const grouped = raw.replace(/^(rp\.?\s*)/i, "").replace(/\s/g, "");
  const isPlainInteger = /^\d+$/.test(grouped);
  const hasValidGrouping = /^\d{1,3}([.,_])\d{3}(?:\1\d{3})*$/.test(grouped);
  if (!isPlainInteger && !hasValidGrouping) {
    return { value: null, error: "Harga OTR harus berupa angka Rupiah yang valid." };
  }
  const digits = grouped.replace(/[.,_]/g, "");
  const parsed = Number(digits);
  if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > 100_000_000_000) {
    return { value: null, error: "Nominal harga OTR di luar batas yang didukung." };
  }
  return { value: parsed, error: null };
}

export function parseOptionalProductionYear(value: unknown): {
  value: number | null;
  error: string | null;
} {
  if (value === null || value === undefined || String(value).trim() === "") {
    return { value: null, error: null };
  }
  const raw = String(value).trim();
  if (!/^\d{4}$/.test(raw)) {
    return { value: null, error: "Tahun produksi harus berupa 4 digit angka." };
  }
  const year = Number(raw);
  return year >= 1990 && year <= 2100
    ? { value: year, error: null }
    : { value: null, error: "Tahun produksi harus di antara 1990 sampai 2100." };
}

export function parseVehicleGalleryUrls(value: unknown): {
  value: string[];
  error: string | null;
} {
  if (value === null || value === undefined) return { value: [], error: null };
  if (!Array.isArray(value)) return { value: [], error: "Daftar foto kendaraan tidak valid." };
  if (value.length > 15) return { value: [], error: "Maksimal 15 foto per kendaraan." };
  const urls: string[] = [];
  for (const item of value) {
    const result = optionalMediaUrl(item);
    if (result.error) return { value: [], error: result.error };
    if (result.value && !isDirectMediaUrl(result.value, "image")) {
      return { value: [], error: "Setiap foto harus mengarah langsung ke file JPG, PNG, atau WebP." };
    }
    if (result.value && !urls.includes(result.value)) urls.push(result.value);
  }
  return { value: urls, error: null };
}

export function parseVehicleVariants(value: unknown): {
  value: { name: string; priceIdr: number | null; priceLabel: string | null }[];
  error: string | null;
} {
  if (value === null || value === undefined) return { value: [], error: null };
  if (!Array.isArray(value) || value.length > 30) {
    return { value: [], error: "Daftar varian kendaraan tidak valid (maksimal 30)." };
  }
  const result: { name: string; priceIdr: number | null; priceLabel: string | null }[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const row = item as Record<string, unknown>;
    const name = cleanText(row.name, 120);
    const price = parseOptionalPriceIdr(row.priceIdr);
    if (price.error) return { value: [], error: "Harga varian tidak valid." };
    const priceLabel = optionalText(row.priceLabel, 80);
    if (!name && price.value === null && !priceLabel) continue;
    if (!name) return { value: [], error: "Nama varian wajib diisi." };
    result.push({ name, priceIdr: price.value, priceLabel });
  }
  return { value: result, error: null };
}

export function parseVehicleVideos(value: unknown): {
  value: { url: string; title: string | null; mimeType: string | null }[];
  error: string | null;
} {
  if (value === null || value === undefined) return { value: [], error: null };
  if (!Array.isArray(value) || value.length > 6) {
    return { value: [], error: "Daftar video tidak valid (maksimal 6 video)." };
  }
  const result: { url: string; title: string | null; mimeType: string | null }[] = [];
  const seen = new Set<string>();
  const allowedTypes = new Set(["video/mp4", "video/webm", "video/quicktime"]);
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const row = item as Record<string, unknown>;
    const media = optionalMediaUrl(row.url);
    if (media.error) return { value: [], error: media.error };
    if (!media.value || seen.has(media.value)) continue;
    if (!isDirectMediaUrl(media.value, "video")) {
      return { value: [], error: "Setiap video harus mengarah langsung ke file MP4, WebM, atau MOV." };
    }
    seen.add(media.value);
    const mime = typeof row.mimeType === "string" ? row.mimeType.trim().toLowerCase() : "";
    result.push({
      url: media.value,
      title: optionalText(row.title, 120),
      mimeType: allowedTypes.has(mime) ? mime : null,
    });
  }
  return { value: result, error: null };
}

export function getVehicleImages(vehicle: {
  imageUrl?: string | null;
  galleryImages?: string[] | null;
}): string[] {
  const urls = Array.isArray(vehicle.galleryImages)
    ? vehicle.galleryImages.filter((url) => typeof url === "string" && isSafeMediaUrl(url))
    : [];
  if (vehicle.imageUrl && isSafeMediaUrl(vehicle.imageUrl)) urls.unshift(vehicle.imageUrl);
  return [...new Set(urls)];
}

export function getStartingOtrPrice(vehicle: {
  priceFromIdr?: number | null;
  priceLabel?: string | null;
  variants?: { priceIdr?: number | null }[] | null;
}): { formatted: string; isStartingFrom: boolean; numericValue: number | null } {
  const direct = vehicle.priceFromIdr;
  if (typeof direct === "number" && Number.isSafeInteger(direct) && direct > 0) {
    return { formatted: formatRupiahWithWords(direct), isStartingFrom: true, numericValue: direct };
  }
  const prices = Array.isArray(vehicle.variants)
    ? vehicle.variants.map((item) => item.priceIdr).filter(
        (price): price is number => typeof price === "number" && Number.isSafeInteger(price) && price > 0,
      )
    : [];
  if (prices.length) {
    const min = Math.min(...prices);
    return { formatted: formatRupiahWithWords(min), isStartingFrom: true, numericValue: min };
  }
  const label = formatPriceLabel(vehicle.priceLabel);
  return { formatted: label, isStartingFrom: false, numericValue: null };
}

export function splitMultilineList(value: string | null | undefined): string[] {
  return value
    ? value.split(/\r?\n|;/).map((part) => part.replace(/^\s*[-•*]\s+/, "").trim()).filter(Boolean)
    : [];
}

export function detectVideoMime(
  bytes: Uint8Array
): "video/mp4" | "video/webm" | "video/quicktime" | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
    return "video/webm";
  }
  if (String.fromCharCode(...bytes.slice(4, 8)) === "ftyp") {
    return String.fromCharCode(...bytes.slice(8, 12)) === "qt  " ? "video/quicktime" : "video/mp4";
  }
  return null;
}
