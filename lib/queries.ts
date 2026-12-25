import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { STATIC_SITE_SETTINGS } from "@/lib/site-config";
import {
  type AdminUserItem,
  type GalleryItem,
  type HeroSlideItem,
  type MonthlySaleItem,
  type PromotionItem,
  type SuggestionItem,
  type TestimonialItem,
  type VehicleItem,
  type VehicleVariantItem,
  type VehicleVideoItem,
  type VisitStats,
} from "@/lib/types";
import {
  getJakartaDateString,
  getPromotionStatus,
  getVehicleImages,
  type SuggestionStatus,
} from "@/lib/validation";

type DateValue = string | Date | null;

function toDateString(value: DateValue): string | null {
  if (!value) return null;
  if (value instanceof Date) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  return String(value).slice(0, 10);
}

function toIsoString(value: DateValue): string {
  if (!value) return "";
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

const VEHICLE_DETAIL_COLUMNS = [
  "production_year",
  "engine_capacity",
  "engine_spec",
  "fuel_type",
  "transmission",
  "seating_capacity",
  "dimensions",
  "exterior_features",
  "interior_features",
  "safety_features",
  "available_colors",
  "variants_json",
  "gallery_images",
  "videos_json",
] as const;

function parseVariantsJson(raw: unknown): VehicleVariantItem[] {
  let list: unknown = raw;
  if (typeof raw === "string") {
    try {
      list = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(list)) return [];
  const items: VehicleVariantItem[] = [];
  for (const entry of list) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    const name = typeof obj.name === "string" ? obj.name.trim() : "";
    if (!name) continue;
    const priceIdr =
      typeof obj.priceIdr === "number" && Number.isFinite(obj.priceIdr) && obj.priceIdr >= 0
        ? Math.round(obj.priceIdr)
        : null;
    const priceLabel =
      typeof obj.priceLabel === "string" && obj.priceLabel.trim()
        ? obj.priceLabel.trim()
        : null;
    items.push({ name, priceIdr, priceLabel });
  }
  return items;
}

function parseVideosJson(raw: unknown): VehicleVideoItem[] {
  let list: unknown = raw;
  if (typeof raw === "string") {
    try {
      list = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(list)) return [];
  const items: VehicleVideoItem[] = [];
  for (const entry of list) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    const url = typeof obj.url === "string" ? obj.url.trim() : "";
    if (!url) continue;
    const title =
      typeof obj.title === "string" && obj.title.trim() ? obj.title.trim() : null;
    const mimeType =
      typeof obj.mimeType === "string" && obj.mimeType.trim()
        ? obj.mimeType.trim()
        : null;
    items.push({ url, title, mimeType });
  }
  return items;
}

function parseGalleryArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

function mapVehicle(row: Record<string, unknown>): VehicleItem {
  const imageUrl = (row.image_url as string | null) ?? null;
  const rawGallery = parseGalleryArray(row.gallery_images);
  return {
    id: String(row.id),
    name: String(row.name),
    category: (row.category as string | null) ?? null,
    variant: (row.variant as string | null) ?? null,
    description: (row.description as string | null) ?? null,
    priceLabel: (row.price_label as string | null) ?? null,
    priceFromIdr:
      row.price_from_idr !== null && row.price_from_idr !== undefined
        ? Number(row.price_from_idr)
        : null,
    imageUrl,
    galleryImages: getVehicleImages({ imageUrl, galleryImages: rawGallery }),
    videos: parseVideosJson(row.videos_json),
    productionYear:
      row.production_year !== null && row.production_year !== undefined
        ? Number(row.production_year)
        : null,
    engineCapacity: (row.engine_capacity as string | null) ?? null,
    engineSpec: (row.engine_spec as string | null) ?? null,
    fuelType: (row.fuel_type as string | null) ?? null,
    transmission: (row.transmission as string | null) ?? null,
    seatingCapacity: (row.seating_capacity as string | null) ?? null,
    dimensions: (row.dimensions as string | null) ?? null,
    exteriorFeatures: (row.exterior_features as string | null) ?? null,
    interiorFeatures: (row.interior_features as string | null) ?? null,
    safetyFeatures: (row.safety_features as string | null) ?? null,
    availableColors: (row.available_colors as string | null) ?? null,
    variants: parseVariantsJson(row.variants_json),
    soldCount: Number(row.sold_count ?? 0),
    isPublished: Boolean(row.is_published),
    isPinned: Boolean(row.is_pinned),
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: toIsoString(row.updated_at as DateValue),
  };
}

async function getVehicleColumnSet(): Promise<Set<string>> {
  try {
    const sql = getSql();
    const rows = await sql`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'vehicles'
    `;
    return new Set(
      rows.map((r) => String((r as { column_name: string }).column_name))
    );
  } catch {
    return new Set();
  }
}

async function enrichVehiclesWithDetails(
  vehicles: VehicleItem[],
  cols: Set<string>
): Promise<VehicleItem[]> {
  if (vehicles.length === 0) return vehicles;
  const hasAllDetailCols = VEHICLE_DETAIL_COLUMNS.every((c) => cols.has(c));
  if (!hasAllDetailCols) return vehicles;

  try {
    const sql = getSql();
    const ids = vehicles.map((v) => v.id);
    const detailRows = await sql`
      SELECT id, production_year, engine_capacity, engine_spec, fuel_type,
             transmission, seating_capacity, dimensions, exterior_features,
             interior_features, safety_features, available_colors,
             variants_json, gallery_images, videos_json
      FROM vehicles
      WHERE id = ANY(${ids}::uuid[])
    `;
    const byId = new Map<string, Record<string, unknown>>();
    for (const row of detailRows) {
      const rec = row as Record<string, unknown>;
      byId.set(String(rec.id), rec);
    }

    return vehicles.map((v) => {
      const detail = byId.get(v.id);
      if (!detail) return v;
      const gallery = parseGalleryArray(detail.gallery_images);
      return {
        ...v,
        galleryImages: getVehicleImages({ imageUrl: v.imageUrl, galleryImages: gallery }),
        videos: parseVideosJson(detail.videos_json),
        productionYear:
          detail.production_year !== null && detail.production_year !== undefined
            ? Number(detail.production_year)
            : null,
        engineCapacity: (detail.engine_capacity as string | null) ?? null,
        engineSpec: (detail.engine_spec as string | null) ?? null,
        fuelType: (detail.fuel_type as string | null) ?? null,
        transmission: (detail.transmission as string | null) ?? null,
        seatingCapacity: (detail.seating_capacity as string | null) ?? null,
        dimensions: (detail.dimensions as string | null) ?? null,
        exteriorFeatures: (detail.exterior_features as string | null) ?? null,
        interiorFeatures: (detail.interior_features as string | null) ?? null,
        safetyFeatures: (detail.safety_features as string | null) ?? null,
        availableColors: (detail.available_colors as string | null) ?? null,
        variants: parseVariantsJson(detail.variants_json),
      };
    });
  } catch {
    return vehicles;
  }
}

function mapPromotion(row: Record<string, unknown>, today: string): PromotionItem {
  const isPublished = Boolean(row.is_published);
  const startsAt = toDateString(row.starts_at as DateValue);
  const endsAt = toDateString(row.ends_at as DateValue);
  return {
    id: String(row.id),
    title: String(row.title),
    description: (row.description as string | null) ?? null,
    posterUrl: (row.poster_url as string | null) ?? null,
    startsAt,
    endsAt,
    serviceArea: (row.service_area as string | null) ?? null,
    terms: (row.terms as string | null) ?? null,
    isPublished,
    sortOrder: Number(row.sort_order ?? 0),
    status: getPromotionStatus({ isPublished, startsAt, endsAt }, today),
    updatedAt: toIsoString(row.updated_at as DateValue),
    appliesToAllVehicles: row.applies_to_all_vehicles !== false,
    vehicleNames: Array.isArray(row.vehicle_names)
      ? row.vehicle_names.map((name) => String(name))
      : [],
  };
}

function mapGallery(row: Record<string, unknown>): GalleryItem {
  return {
    id: String(row.id),
    title: (row.title as string | null) ?? null,
    imageUrl: String(row.image_url),
    altText: (row.alt_text as string | null) ?? null,
    isPublished: Boolean(row.is_published),
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: toIsoString(row.updated_at as DateValue),
  };
}

function mapTestimonial(row: Record<string, unknown>): TestimonialItem {
  return {
    id: String(row.id),
    customerName: String(row.customer_name),
    content: String(row.content),
    isPublished: Boolean(row.is_published),
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: toIsoString(row.updated_at as DateValue),
  };
}

function mapHeroSlide(row: Record<string, unknown>): HeroSlideItem {
  return {
    id: String(row.id),
    mediaType: row.media_type === "video" ? "video" : "image",
    mediaUrl: String(row.media_url),
    caption: (row.caption as string | null) ?? null,
    altText: (row.alt_text as string | null) ?? null,
    isPublished: Boolean(row.is_published),
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: toIsoString(row.updated_at as DateValue),
  };
}

function mapSuggestion(row: Record<string, unknown>): SuggestionItem {
  const rawStatus = String(row.status);
  const status: SuggestionStatus =
    rawStatus === "read" || rawStatus === "done" ? rawStatus : "new";
  return {
    id: String(row.id),
    senderName: String(row.sender_name),
    message: String(row.message),
    status,
    createdAt: toIsoString(row.created_at as DateValue),
    updatedAt: toIsoString(row.updated_at as DateValue),
  };
}

async function getLocalGalleryFallbackItems(): Promise<GalleryItem[]> {
  try {
    const dir = path.join(process.cwd(), "public", "gallery");
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const files = entries
      .filter(
        (entry) =>
          entry.isFile() && /\.(jpe?g|png|webp)$/i.test(entry.name)
      )
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b));

    return files.map((filename, idx) => ({
      id: `local-gallery-${idx}`,
      title: null,
      imageUrl: `/gallery/${encodeURIComponent(filename)}`,
      altText: "Dokumentasi Daihatsu Purwokerto",
      isPublished: true,
      sortOrder: idx,
      updatedAt: "",
    }));
  } catch {
    return [];
  }
}

export async function getPublicSiteData() {
  const localGallery = await getLocalGalleryFallbackItems();
  const emptyData = {
    configured: false,
    error: false,
    settings: { ...STATIC_SITE_SETTINGS },
    heroSlides: [] as HeroSlideItem[],
    vehicles: [] as VehicleItem[],
    promotions: [] as PromotionItem[],
    galleryItems: localGallery,
    testimonials: [] as TestimonialItem[],
    visits: { today: 0, thisMonth: 0 } as VisitStats,
    unitsSoldTotal: 0,
    monthlySales: [] as MonthlySaleItem[],
  };

  if (!isDatabaseConfigured()) {
    return emptyData;
  }

  try {
    const sql = getSql();
    const today = getJakartaDateString();
    const monthStart = `${today.slice(0, 7)}-01`;
    const vehicleCols = await getVehicleColumnSet();
    const hasPinned = vehicleCols.has("is_pinned");

    const [
      slideRows,
      vehicleRows,
      promoRows,
      galleryRows,
      testimonialRows,
      visitRows,
      salesTotalRows,
      monthlySalesRows,
    ] = await Promise.all([
      sql`
        SELECT id, media_type, media_url, caption, alt_text, is_published, sort_order, updated_at
        FROM hero_slides
        WHERE is_published = TRUE
        ORDER BY sort_order ASC, created_at ASC
      `,
      hasPinned
        ? sql`
            SELECT vs.id, vs.name, v.description, vs.category, vs.variant,
                   vs.price_label, v.price_from_idr, vs.image_url, vs.sold_count,
                   vs.is_published, v.is_pinned, vs.sort_order, v.updated_at
            FROM vehicle_sales_summary vs
            JOIN vehicles v ON v.id = vs.id
            WHERE vs.is_published = TRUE AND v.is_pinned = TRUE
            ORDER BY vs.sort_order ASC, v.created_at ASC
            LIMIT 5
          `
        : sql`
            SELECT vs.id, vs.name, v.description, vs.category, vs.variant,
                   vs.price_label, v.price_from_idr, vs.image_url, vs.sold_count,
                   vs.is_published, FALSE AS is_pinned, vs.sort_order, v.updated_at
            FROM vehicle_sales_summary vs
            JOIN vehicles v ON v.id = vs.id
            WHERE vs.is_published = TRUE
            ORDER BY vs.sort_order ASC, v.created_at ASC
            LIMIT 5
          `,
      sql`
        SELECT p.id, p.title, p.description, p.poster_url, p.starts_at, p.ends_at,
               p.service_area, p.terms, p.is_published, p.sort_order, p.updated_at,
               p.applies_to_all_vehicles,
               COALESCE(
                 ARRAY_AGG(v.name ORDER BY v.name) FILTER (WHERE v.id IS NOT NULL),
                 ARRAY[]::varchar[]
               ) AS vehicle_names
        FROM promotions p
        LEFT JOIN promotion_vehicles pv ON pv.promotion_id = p.id
        LEFT JOIN vehicles v ON v.id = pv.vehicle_id AND v.is_published = TRUE
        WHERE p.is_published = TRUE
          AND (p.starts_at IS NULL OR p.starts_at <= ${today}::date)
          AND (p.ends_at IS NULL OR p.ends_at >= ${today}::date)
        GROUP BY p.id
        ORDER BY p.sort_order ASC, p.created_at DESC
      `,
      sql`
        SELECT id, title, image_url, alt_text, is_published, sort_order, updated_at
        FROM gallery_items
        WHERE is_published = TRUE
        ORDER BY sort_order ASC, created_at DESC
      `,
      sql`
        SELECT id, customer_name, content, is_published, sort_order, updated_at
        FROM testimonials
        WHERE is_published = TRUE
        ORDER BY sort_order ASC, created_at DESC
      `,
      sql`
        SELECT
          COALESCE(
            (SELECT page_views FROM daily_page_views_summary WHERE visit_date = ${today}::date),
            0
          )::bigint AS today_views,
          COALESCE(
            (SELECT page_views FROM monthly_page_views_summary WHERE visit_month = ${monthStart}::date),
            0
          )::bigint AS month_views
      `,
      sql`
        SELECT COALESCE(SUM(sold_count), 0)::bigint AS total_sold
        FROM vehicle_sales_summary
      `,
      sql`
        SELECT sales_month, units_sold
        FROM monthly_sales_summary
        ORDER BY sales_month DESC
        LIMIT 6
      `,
    ]);

    const visitRow = visitRows[0] as
      | { today_views: string | number; month_views: string | number }
      | undefined;
    const salesTotalRow = salesTotalRows[0] as
      | { total_sold: string | number }
      | undefined;

    const monthlySales: MonthlySaleItem[] = monthlySalesRows
      .map((row) => ({
        saleMonth:
          toDateString((row as Record<string, unknown>).sales_month as DateValue) ?? "",
        unitsSold: Number((row as Record<string, unknown>).units_sold ?? 0),
      }))
      .filter((item) => item.saleMonth.length > 0)
      .reverse();

    const enrichedVehicles = await enrichVehiclesWithDetails(
      vehicleRows.map((r) => mapVehicle(r as Record<string, unknown>)),
      vehicleCols
    );

    return {
      configured: true,
      error: false,
      settings: { ...STATIC_SITE_SETTINGS },
      heroSlides: slideRows.map((r) => mapHeroSlide(r as Record<string, unknown>)),
      vehicles: enrichedVehicles,
      promotions: promoRows.map((r) => mapPromotion(r as Record<string, unknown>, today)),
      galleryItems:
        galleryRows.length > 0
          ? galleryRows.map((r) => mapGallery(r as Record<string, unknown>))
          : localGallery,
      testimonials: testimonialRows.map((r) => mapTestimonial(r as Record<string, unknown>)),
      visits: {
        today: Number(visitRow?.today_views ?? 0),
        thisMonth: Number(visitRow?.month_views ?? 0),
      },
      unitsSoldTotal: Number(salesTotalRow?.total_sold ?? 0),
      monthlySales,
    };
  } catch {
    return {
      ...emptyData,
      configured: true,
      error: true,
    };
  }
}


export async function getPublishedCatalogVehicles(): Promise<{
  configured: boolean;
  error: boolean;
  vehicles: VehicleItem[];
}> {
  if (!isDatabaseConfigured()) {
    return { configured: false, error: false, vehicles: [] };
  }
  try {
    const sql = getSql();
    const vehicleCols = await getVehicleColumnSet();
    const hasPinned = vehicleCols.has("is_pinned");
    const rows = hasPinned
      ? await sql`
          SELECT vs.id, vs.name, v.description, vs.category, vs.variant,
                 vs.price_label, v.price_from_idr, vs.image_url, vs.sold_count,
                 vs.is_published, v.is_pinned, vs.sort_order, v.updated_at
          FROM vehicle_sales_summary vs
          JOIN vehicles v ON v.id = vs.id
          WHERE vs.is_published = TRUE
          ORDER BY v.is_pinned DESC, vs.sort_order ASC, v.created_at ASC
        `
      : await sql`
          SELECT vs.id, vs.name, v.description, vs.category, vs.variant,
                 vs.price_label, v.price_from_idr, vs.image_url, vs.sold_count,
                 vs.is_published, FALSE AS is_pinned, vs.sort_order, v.updated_at
          FROM vehicle_sales_summary vs
          JOIN vehicles v ON v.id = vs.id
          WHERE vs.is_published = TRUE
          ORDER BY vs.sort_order ASC, v.created_at ASC
        `;
    const vehicles = await enrichVehiclesWithDetails(
      rows.map((r) => mapVehicle(r as Record<string, unknown>)),
      vehicleCols
    );
    return {
      configured: true,
      error: false,
      vehicles,
    };
  } catch {
    return { configured: true, error: true, vehicles: [] };
  }
}

export async function getAdminVehicles(): Promise<VehicleItem[]> {
  const sql = getSql();
  const vehicleCols = await getVehicleColumnSet();
  const hasPinned = vehicleCols.has("is_pinned");
  const rows = hasPinned
    ? await sql`
        SELECT v.id, v.name, v.category, v.variant, v.description, v.price_label,
               v.price_from_idr, v.image_url, COALESCE(vs.sold_count, 0)::bigint AS sold_count,
               v.is_published, v.is_pinned, v.sort_order, v.updated_at
        FROM vehicles v
        LEFT JOIN vehicle_sales_summary vs ON vs.id = v.id
        ORDER BY v.is_pinned DESC, v.sort_order ASC, v.created_at ASC
      `
    : await sql`
        SELECT v.id, v.name, v.category, v.variant, v.description, v.price_label,
               v.price_from_idr, v.image_url, COALESCE(vs.sold_count, 0)::bigint AS sold_count,
               v.is_published, FALSE AS is_pinned, v.sort_order, v.updated_at
        FROM vehicles v
        LEFT JOIN vehicle_sales_summary vs ON vs.id = v.id
        ORDER BY v.sort_order ASC, v.created_at ASC
      `;
  return enrichVehiclesWithDetails(
    rows.map((r) => mapVehicle(r as Record<string, unknown>)),
    vehicleCols
  );
}

export async function getAdminPromotions(): Promise<PromotionItem[]> {
  const sql = getSql();
  const today = getJakartaDateString();
  const rows = await sql`
    SELECT id, title, description, poster_url, starts_at, ends_at,
           service_area, terms, is_published, sort_order, updated_at
    FROM promotions
    ORDER BY sort_order ASC, created_at DESC
  `;
  return rows.map((r) => mapPromotion(r as Record<string, unknown>, today));
}

export async function getAdminGallery(): Promise<GalleryItem[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT id, title, image_url, alt_text, is_published, sort_order, updated_at
    FROM gallery_items
    ORDER BY sort_order ASC, created_at DESC
  `;
  return rows.map((r) => mapGallery(r as Record<string, unknown>));
}

export async function getAdminTestimonials(): Promise<TestimonialItem[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT id, customer_name, content, is_published, sort_order, updated_at
    FROM testimonials
    ORDER BY sort_order ASC, created_at DESC
  `;
  return rows.map((r) => mapTestimonial(r as Record<string, unknown>));
}

export async function getAdminHeroSlides(): Promise<HeroSlideItem[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT id, media_type, media_url, caption, alt_text, is_published, sort_order, updated_at
    FROM hero_slides
    ORDER BY sort_order ASC, created_at ASC
  `;
  return rows.map((r) => mapHeroSlide(r as Record<string, unknown>));
}

export async function getAdminSuggestions(): Promise<SuggestionItem[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT id, sender_name, message, status, created_at, updated_at
    FROM suggestions
    ORDER BY created_at DESC
    LIMIT 200
  `;
  return rows.map((r) => mapSuggestion(r as Record<string, unknown>));
}

export async function getAdminUnreadSuggestionsCount(): Promise<number> {
  if (!isDatabaseConfigured()) return 0;
  try {
    const sql = getSql();
    const rows = await sql`
      SELECT COUNT(*)::int AS cnt FROM suggestions WHERE status = 'new'
    `;
    return Number((rows[0] as { cnt: number } | undefined)?.cnt ?? 0);
  } catch {
    return 0;
  }
}

export async function getAdminOverviewData() {
  const sql = getSql();
  const today = getJakartaDateString();
  const monthStart = `${today.slice(0, 7)}-01`;

  const [
    vehicles,
    promotions,
    galleryRows,
    testimonialRows,
    slideRows,
    suggestionRows,
    visitRows,
    monthlyRows,
    salesTotalRows,
  ] = await Promise.all([
    getAdminVehicles(),
    getAdminPromotions(),
    sql`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE is_published)::int AS published FROM gallery_items`,
    sql`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE is_published)::int AS published FROM testimonials`,
    sql`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE is_published)::int AS published FROM hero_slides`,
    sql`
      SELECT id, sender_name, message, status, created_at, updated_at
      FROM suggestions
      ORDER BY created_at DESC
      LIMIT 5
    `,
    sql`
      SELECT
        COALESCE(
          (SELECT page_views FROM daily_page_views_summary WHERE visit_date = ${today}::date),
          0
        )::bigint AS today_count,
        COALESCE(
          (SELECT page_views FROM monthly_page_views_summary WHERE visit_month = ${monthStart}::date),
          0
        )::bigint AS month_count
    `,
    sql`
      SELECT sales_month, units_sold
      FROM monthly_sales_summary
      ORDER BY sales_month DESC
      LIMIT 12
    `,
    sql`
      SELECT COALESCE(SUM(sold_count), 0)::bigint AS total_sold
      FROM vehicle_sales_summary
    `,
  ]);

  const galleryCount = galleryRows[0] as { total: number; published: number } | undefined;
  const testimonialCount = testimonialRows[0] as { total: number; published: number } | undefined;
  const slideCount = slideRows[0] as { total: number; published: number } | undefined;
  const visitRow = visitRows[0] as { today_count: string | number; month_count: string | number } | undefined;
  const salesTotalRow = salesTotalRows[0] as { total_sold: string | number } | undefined;

  const unreadRows = await sql`
    SELECT COUNT(*)::int AS cnt FROM suggestions WHERE status = 'new'
  `;

  const activePromotions = promotions.filter((p) => p.status === "active");
  const expiringSoon = activePromotions.filter((p) => {
    if (!p.endsAt) return false;
    const diffDays =
      (new Date(`${p.endsAt}T00:00:00Z`).getTime() -
        new Date(`${today}T00:00:00Z`).getTime()) /
      86_400_000;
    return diffDays >= 0 && diffDays <= 7;
  });

  const mapped = monthlyRows.map((r) => {
    const raw = (r as Record<string, unknown>).sales_month;
    const ds = toDateString(raw as DateValue);
    return {
      saleMonth: ds ?? "",
      unitsSold: Number((r as Record<string, unknown>).units_sold ?? 0),
    };
  });
  const monthlySales: MonthlySaleItem[] = mapped
    .filter((item) => item.saleMonth.length > 0)
    .reverse();

  return {
    settings: { ...STATIC_SITE_SETTINGS },
    vehicles,
    promotions,
    counts: {
      vehiclesTotal: vehicles.length,
      vehiclesPublished: vehicles.filter((v) => v.isPublished).length,
      promosActive: activePromotions.length,
      promosTotal: promotions.length,
      galleryTotal: Number(galleryCount?.total ?? 0),
      galleryPublished: Number(galleryCount?.published ?? 0),
      testimonialsTotal: Number(testimonialCount?.total ?? 0),
      testimonialsPublished: Number(testimonialCount?.published ?? 0),
      slidesTotal: Number(slideCount?.total ?? 0),
      suggestionsNew: Number((unreadRows[0] as { cnt: number } | undefined)?.cnt ?? 0),
    },
    expiringSoon,
    recentSuggestions: suggestionRows.map((r) => mapSuggestion(r as Record<string, unknown>)),
    visits: {
      today: Number(visitRow?.today_count ?? 0),
      thisMonth: Number(visitRow?.month_count ?? 0),
    },
    unitsSoldTotal: Number(salesTotalRow?.total_sold ?? 0),
    monthlySales,
  };
}

export async function getAdminUsers(): Promise<AdminUserItem[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT id, username, role, is_active, failed_login_attempts,
           locked_until, last_login_at, created_at, updated_at
    FROM admin_users
    ORDER BY
      CASE WHEN role = 'superadmin' THEN 0 ELSE 1 END,
      created_at ASC
  `;
  return rows.map((row) => {
    const r = row as Record<string, unknown>;
    return {
      id: String(r.id),
      username: String(r.username),
      role: r.role === "superadmin" ? "superadmin" : "admin",
      isActive: Boolean(r.is_active),
      failedLoginAttempts: Number(r.failed_login_attempts ?? 0),
      lockedUntil: r.locked_until ? toIsoString(r.locked_until as DateValue) : null,
      lastLoginAt: r.last_login_at ? toIsoString(r.last_login_at as DateValue) : null,
      createdAt: toIsoString(r.created_at as DateValue),
      updatedAt: toIsoString(r.updated_at as DateValue),
    };
  });
}
