import "server-only";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import {
  EMPTY_SETTINGS,
  type FaqItem,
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
    appliesToAllVehicles: row.applies_to_all_vehicles !== false,
    vehicleNames: Array.isArray(row.vehicle_names)
      ? row.vehicle_names.map((name) => String(name))
      : [],
  };
}

function mapFaq(row: Record<string, unknown>): FaqItem {
  return {
    id: String(row.id),
    question: String(row.question),
    answer: String(row.answer),
    sortOrder: Number(row.sort_order ?? 0),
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
  const emptyData = {
    configured: false,
    error: false,
    settings: { ...EMPTY_SETTINGS },
    heroSlides: [] as HeroSlideItem[],
    vehicles: [] as VehicleItem[],
    promotions: [] as PromotionItem[],
    galleryItems: [] as GalleryItem[],
    testimonials: [] as TestimonialItem[],
    faqs: [] as FaqItem[],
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

    const [
      settingsRows,
      slideRows,
      vehicleRows,
      promoRows,
      galleryRows,
      testimonialRows,
      faqRows,
      visitRows,
      salesTotalRows,
      monthlySalesRows,
    ] = await Promise.all([
      sql`
        SELECT sales_name, sales_bio, sales_email, profile_image_url,
               hero_title, hero_description, hero_image_url, logo_url,
               whatsapp_number, whatsapp_message, service_area,
               instagram_url, facebook_url, youtube_url, tiktok_url,
               updated_at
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
        SELECT vs.id, vs.name, v.description, vs.category, vs.variant,
               vs.price_label, vs.image_url, vs.sold_count, vs.is_published,
               vs.sort_order, v.updated_at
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
        SELECT id, question, answer, sort_order
        FROM faqs
        WHERE is_published = TRUE
        ORDER BY sort_order ASC, created_at ASC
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

    return {
      configured: true,
      error: false,
      settings: mapSettings(settingsRows[0] as Record<string, unknown> | undefined),
      heroSlides: slideRows.map((r) => mapHeroSlide(r as Record<string, unknown>)),
      vehicles: vehicleRows.map((r) => mapVehicle(r as Record<string, unknown>)),
      promotions: promoRows.map((r) => mapPromotion(r as Record<string, unknown>, today)),
      galleryItems: galleryRows.map((r) => mapGallery(r as Record<string, unknown>)),
      testimonials: testimonialRows.map((r) => mapTestimonial(r as Record<string, unknown>)),
      faqs: faqRows.map((r) => mapFaq(r as Record<string, unknown>)),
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

export async function getAdminSettings(): Promise<SiteSettings> {
  const sql = getSql();
  const rows = await sql`
    SELECT sales_name, sales_bio, sales_email, profile_image_url,
           hero_title, hero_description, hero_image_url, logo_url,
           whatsapp_number, whatsapp_message, service_area,
           instagram_url, facebook_url, youtube_url, tiktok_url,
           updated_at
    FROM site_settings
    WHERE id = 1
    LIMIT 1
  `;
  return mapSettings(rows[0] as Record<string, unknown> | undefined);
}

export async function getAdminVehicles(): Promise<VehicleItem[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT v.id, v.name, v.category, v.variant, v.description, v.price_label,
           v.image_url, COALESCE(vs.sold_count, 0)::bigint AS sold_count,
           v.is_published, v.sort_order, v.updated_at
    FROM vehicles v
    LEFT JOIN vehicle_sales_summary vs ON vs.id = v.id
    ORDER BY v.sort_order ASC, v.created_at ASC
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
    salesTotalRows,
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

  console.log("[dbg monthlyRows]", monthlyRows.length, JSON.stringify(monthlyRows));
  const mapped = monthlyRows.map((r) => {
    const raw = (r as Record<string, unknown>).sales_month;
    const ds = toDateString(raw as DateValue);
    console.log("[dbg map]", typeof raw, raw instanceof Date, JSON.stringify(raw), "=>", JSON.stringify(ds));
    return {
      saleMonth: ds ?? "",
      unitsSold: Number((r as Record<string, unknown>).units_sold ?? 0),
    };
  });
  console.log("[dbg mapped]", JSON.stringify(mapped));
  const monthlySales: MonthlySaleItem[] = mapped
    .filter((item) => item.saleMonth.length > 0)
    .reverse();
  console.log("[dbg monthlySales]", JSON.stringify(monthlySales));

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
    unitsSoldTotal: Number(salesTotalRow?.total_sold ?? 0),
    monthlySales,
  };
}
