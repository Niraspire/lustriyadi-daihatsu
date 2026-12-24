import "server-only";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import {
  EMPTY_SETTINGS,
  type GalleryItem,
  type HeroSlideItem,
  type MonthlySaleItem,
  type PromotionItem,
  type SiteSettings,
  type SuggestionItem,
  type TestimonialItem,
  type VehicleItem,
  type VisitStats,
} from "@/lib/types";
import {
  getJakartaDateString,
  getPromotionStatus,
  type SuggestionStatus,
} from "@/lib/validation";

type DateValue = string | Date | null;

function toDateString(value: DateValue): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function toIsoString(value: DateValue): string {
  if (!value) return "";
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function mapSettings(row: Record<string, unknown> | undefined): SiteSettings {
  if (!row) return { ...EMPTY_SETTINGS };
  return {
    salesName: (row.sales_name as string | null) ?? null,
    salesBio: (row.sales_bio as string | null) ?? null,
    salesEmail: (row.sales_email as string | null) ?? null,
    profileImageUrl: (row.profile_image_url as string | null) ?? null,
    heroTitle: (row.hero_title as string | null) ?? null,
    heroDescription: (row.hero_description as string | null) ?? null,
    heroImageUrl: (row.hero_image_url as string | null) ?? null,
    logoUrl: (row.logo_url as string | null) ?? null,
    whatsappNumber: (row.whatsapp_number as string | null) ?? null,
    whatsappMessage: (row.whatsapp_message as string | null) ?? null,
    serviceArea: (row.service_area as string | null) ?? null,
    instagramUrl: (row.instagram_url as string | null) ?? null,
    facebookUrl: (row.facebook_url as string | null) ?? null,
    youtubeUrl: (row.youtube_url as string | null) ?? null,
    tiktokUrl: (row.tiktok_url as string | null) ?? null,
    unitsSold: Number(row.units_sold ?? 0),
    updatedAt: row.updated_at ? toIsoString(row.updated_at as DateValue) : null,
  };
}

function mapVehicle(row: Record<string, unknown>): VehicleItem {
  return {
    id: String(row.id),
    name: String(row.name),
    category: (row.category as string | null) ?? null,
    variant: (row.variant as string | null) ?? null,
    description: (row.description as string | null) ?? null,
    priceLabel: (row.price_label as string | null) ?? null,
    imageUrl: (row.image_url as string | null) ?? null,
    soldCount: Number(row.sold_count ?? 0),
    isPublished: Boolean(row.is_published),
    sortOrder: Number(row.sort_order ?? 0),
    updatedAt: toIsoString(row.updated_at as DateValue),
  };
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

export async function getPublicSiteData() {
  if (!isDatabaseConfigured()) {
    return {
      configured: false,
      error: false,
      settings: { ...EMPTY_SETTINGS },
      heroSlides: [] as HeroSlideItem[],
      vehicles: [] as VehicleItem[],
      promotions: [] as PromotionItem[],
      galleryItems: [] as GalleryItem[],
      testimonials: [] as TestimonialItem[],
      visits: { today: 0, thisMonth: 0 } as VisitStats,
    };
  }

  try {
    const sql = getSql();
    const today = getJakartaDateString();
    const monthStart = `${today.slice(0, 7)}-01`;

    const [
      settingsRows,
      slideRows,
      vehicleRows,
      promoRows,
      galleryRows,
      testimonialRows,
      visitRows,
    ] = await Promise.all([
      sql`
        SELECT sales_name, sales_bio, sales_email, profile_image_url,
               hero_title, hero_description, hero_image_url, logo_url,
               whatsapp_number, whatsapp_message, service_area,
               instagram_url, facebook_url, youtube_url, tiktok_url,
               units_sold, updated_at
        FROM site_settings
        WHERE id = 1
        LIMIT 1
      `,
      sql`
        SELECT id, media_type, media_url, caption, alt_text, is_published, sort_order, updated_at
        FROM hero_slides
        WHERE is_published = TRUE
        ORDER BY sort_order ASC, created_at ASC
      `,
      sql`
        SELECT id, name, category, variant, description, price_label, image_url,
               sold_count, is_published, sort_order, updated_at
        FROM vehicles
        WHERE is_published = TRUE
        ORDER BY sort_order ASC, created_at ASC
        LIMIT 5
      `,
      sql`
        SELECT id, title, description, poster_url, starts_at, ends_at,
               service_area, terms, is_published, sort_order, updated_at
        FROM promotions
        WHERE is_published = TRUE
          AND (starts_at IS NULL OR starts_at <= ${today}::date)
          AND (ends_at IS NULL OR ends_at >= ${today}::date)
        ORDER BY sort_order ASC, created_at DESC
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
          COALESCE(SUM(CASE WHEN visit_date = ${today}::date THEN visit_count ELSE 0 END), 0) AS today_count,
          COALESCE(SUM(CASE WHEN visit_date >= ${monthStart}::date AND visit_date <= ${today}::date THEN visit_count ELSE 0 END), 0) AS month_count
        FROM daily_visits
      `,
    ]);

    const visitRow = visitRows[0] as { today_count: string | number; month_count: string | number } | undefined;

    return {
      configured: true,
      error: false,
      settings: mapSettings(settingsRows[0] as Record<string, unknown> | undefined),
      heroSlides: slideRows.map((r) => mapHeroSlide(r as Record<string, unknown>)),
      vehicles: vehicleRows.map((r) => mapVehicle(r as Record<string, unknown>)),
      promotions: promoRows.map((r) => mapPromotion(r as Record<string, unknown>, today)),
      galleryItems: galleryRows.map((r) => mapGallery(r as Record<string, unknown>)),
      testimonials: testimonialRows.map((r) => mapTestimonial(r as Record<string, unknown>)),
      visits: {
        today: Number(visitRow?.today_count ?? 0),
        thisMonth: Number(visitRow?.month_count ?? 0),
      },
    };
  } catch {
    return {
      configured: true,
      error: true,
      settings: { ...EMPTY_SETTINGS },
      heroSlides: [] as HeroSlideItem[],
      vehicles: [] as VehicleItem[],
      promotions: [] as PromotionItem[],
      galleryItems: [] as GalleryItem[],
      testimonials: [] as TestimonialItem[],
      visits: { today: 0, thisMonth: 0 } as VisitStats,
    };
  }
}

export async function getAdminSettings(): Promise<SiteSettings> {
  const sql = getSql();
  const rows = await sql`
    SELECT sales_name, sales_bio, sales_email, profile_image_url,
           hero_title, hero_description, hero_image_url, logo_url,
           whatsapp_number, whatsapp_message, service_area,
           instagram_url, facebook_url, youtube_url, tiktok_url,
           units_sold, updated_at
    FROM site_settings
    WHERE id = 1
    LIMIT 1
  `;
  return mapSettings(rows[0] as Record<string, unknown> | undefined);
}

export async function getAdminVehicles(): Promise<VehicleItem[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT id, name, category, variant, description, price_label, image_url,
           sold_count, is_published, sort_order, updated_at
    FROM vehicles
    ORDER BY sort_order ASC, created_at ASC
  `;
  return rows.map((r) => mapVehicle(r as Record<string, unknown>));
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
    settings,
    vehicles,
    promotions,
    galleryRows,
    testimonialRows,
    slideRows,
    suggestionRows,
    visitRows,
    monthlyRows,
  ] = await Promise.all([
    getAdminSettings(),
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
        COALESCE(SUM(CASE WHEN visit_date = ${today}::date THEN visit_count ELSE 0 END), 0) AS today_count,
        COALESCE(SUM(CASE WHEN visit_date >= ${monthStart}::date AND visit_date <= ${today}::date THEN visit_count ELSE 0 END), 0) AS month_count
      FROM daily_visits
    `,
    sql`
      SELECT sale_month, units_sold
      FROM monthly_sales
      ORDER BY sale_month DESC
      LIMIT 12
    `,
  ]);

  const galleryCount = galleryRows[0] as { total: number; published: number } | undefined;
  const testimonialCount = testimonialRows[0] as { total: number; published: number } | undefined;
  const slideCount = slideRows[0] as { total: number; published: number } | undefined;
  const visitRow = visitRows[0] as { today_count: string | number; month_count: string | number } | undefined;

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

  const monthlySales: MonthlySaleItem[] = monthlyRows
    .map((r) => ({
      saleMonth: toDateString((r as Record<string, unknown>).sale_month as DateValue) ?? "",
      unitsSold: Number((r as Record<string, unknown>).units_sold ?? 0),
    }))
    .filter((item) => item.saleMonth.length > 0)
    .reverse();

  return {
    settings,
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
    monthlySales,
  };
}
