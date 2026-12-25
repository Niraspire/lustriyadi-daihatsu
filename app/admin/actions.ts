"use server";

import { revalidatePath } from "next/cache";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { getAuthenticatedAdmin } from "@/lib/auth-guard";
import { deleteManagedUpload } from "@/lib/storage";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { type ActionResult, MAX_PINNED_VEHICLES } from "@/lib/types";
import {
  cleanText,
  isValidDateRange,
  isValidUuid,
  optionalEmail,
  optionalMediaUrl,
  optionalText,
  parseMonthKey,
  parseNonNegativeInt,
  parseOptionalDate,
  parseSortOrder,
} from "@/lib/validation";

const UNAUTHORIZED: ActionResult = {
  ok: false,
  message: "Sesi tidak valid atau telah berakhir. Silakan login kembali.",
};

function revalidatePublicAndAdmin(extraPath?: string) {
  revalidatePath("/");
  revalidatePath("/katalog");
  revalidatePath("/admin");
  if (extraPath) revalidatePath(extraPath);
}

export async function loginAction(
  _prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  if (!isDatabaseConfigured() || !process.env.AUTH_SECRET) {
    return {
      ok: false,
      message:
        "Autentikasi belum siap. Pastikan DATABASE_URL dan AUTH_SECRET sudah dikonfigurasi di server.",
    };
  }

  const username = cleanText(formData.get("username"), 50).toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return {
      ok: false,
      message: "Username dan password wajib diisi.",
    };
  }

  try {
    await signIn("credentials", {
      username,
      password,
      redirectTo: "/admin",
    });
    return { ok: true, message: "Berhasil masuk." };
  } catch (err) {
    if (err instanceof AuthError) {
      return {
        ok: false,
        message: "Username atau password tidak sesuai, atau akun sedang dikunci sementara.",
      };
    }
    throw err;
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/admin/login" });
}

export async function saveMonthlySaleAction(payload: {
  vehicleId: string;
  month: string;
  unitsSold: number | string;
}): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;

  const vehicleId = cleanText(payload.vehicleId, 64);
  if (!isValidUuid(vehicleId)) {
    return { ok: false, message: "Pilih model kendaraan terlebih dahulu." };
  }

  const saleMonth = parseMonthKey(payload.month);
  if (!saleMonth) {
    return { ok: false, message: "Format bulan harus YYYY-MM." };
  }
  const unitsSold = parseNonNegativeInt(payload.unitsSold, -1, 10_000);
  if (unitsSold < 0) {
    return { ok: false, message: "Jumlah unit harus berupa angka 0 atau lebih." };
  }

  try {
    const sql = getSql();
    const vehicleRows = await sql`
      SELECT id FROM vehicles WHERE id = ${vehicleId} LIMIT 1
    `;
    if (vehicleRows.length === 0) {
      return { ok: false, message: "Model kendaraan tidak ditemukan." };
    }

    await sql`
      INSERT INTO monthly_sales (vehicle_id, sales_month, units_sold, updated_at)
      VALUES (${vehicleId}, ${saleMonth}::date, ${unitsSold}, NOW())
      ON CONFLICT (vehicle_id, sales_month)
      DO UPDATE SET units_sold = ${unitsSold}, updated_at = NOW()
    `;
    revalidatePublicAndAdmin();
    return { ok: true, message: "Data penjualan bulanan tersimpan." };
  } catch {
    return { ok: false, message: "Gagal menyimpan data penjualan bulanan." };
  }
}

export async function saveVehicleAction(payload: {
  id?: string | null;
  name: string;
  category?: string;
  variant?: string;
  description?: string;
  priceLabel?: string;
  imageUrl?: string | null;
  isPublished: boolean;
  isPinned?: boolean;
  sortOrder?: number | string;
}): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;

  const name = cleanText(payload.name, 120);
  if (!name) {
    return {
      ok: false,
      message: "Nama model kendaraan wajib diisi.",
      fieldErrors: { name: "Wajib diisi." },
    };
  }

  const imageCheck = optionalMediaUrl(payload.imageUrl);
  if (imageCheck.error) {
    return { ok: false, message: imageCheck.error, fieldErrors: { imageUrl: imageCheck.error } };
  }

  const category = optionalText(payload.category, 80);
  const variant = optionalText(payload.variant, 150);
  const description = optionalText(payload.description, 1500);
  const priceLabel = optionalText(payload.priceLabel, 120);
  const sortOrder = parseSortOrder(payload.sortOrder);
  const isPublished = Boolean(payload.isPublished);
  const isPinned = Boolean(payload.isPinned);

  try {
    const sql = getSql();
    const colRows = await sql`
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'vehicles'
        AND column_name = 'is_pinned'
      LIMIT 1
    `;
    const hasPinnedCol = colRows.length > 0;

    if (hasPinnedCol && isPinned) {
      const pinnedRows = payload.id
        ? await sql`
            SELECT COUNT(*)::int AS cnt
            FROM vehicles
            WHERE is_pinned = TRUE AND id <> ${payload.id}
          `
        : await sql`
            SELECT COUNT(*)::int AS cnt
            FROM vehicles
            WHERE is_pinned = TRUE
          `;
      const pinnedCount = Number((pinnedRows[0] as { cnt: number } | undefined)?.cnt ?? 0);
      if (pinnedCount >= MAX_PINNED_VEHICLES) {
        return {
          ok: false,
          message: `Maksimal ${MAX_PINNED_VEHICLES} kendaraan dapat di-pin sebagai Top 5 beranda.`,
        };
      }
    }

    if (payload.id) {
      if (!isValidUuid(payload.id)) {
        return { ok: false, message: "ID kendaraan tidak valid." };
      }

      const prevRows = await sql`
        SELECT image_url FROM vehicles WHERE id = ${payload.id} LIMIT 1
      `;
      const prev = prevRows[0] as { image_url: string | null } | undefined;
      if (!prev) {
        return { ok: false, message: "Data kendaraan tidak ditemukan." };
      }

      if (hasPinnedCol) {
        await sql`
          UPDATE vehicles
          SET name = ${name},
              category = ${category},
              variant = ${variant},
              description = ${description},
              price_label = ${priceLabel},
              image_url = ${imageCheck.value},
              is_published = ${isPublished},
              is_pinned = ${isPinned},
              sort_order = ${sortOrder},
              updated_at = NOW()
          WHERE id = ${payload.id}
        `;
      } else {
        await sql`
          UPDATE vehicles
          SET name = ${name},
              category = ${category},
              variant = ${variant},
              description = ${description},
              price_label = ${priceLabel},
              image_url = ${imageCheck.value},
              is_published = ${isPublished},
              sort_order = ${sortOrder},
              updated_at = NOW()
          WHERE id = ${payload.id}
        `;
      }

      if (prev.image_url && prev.image_url !== imageCheck.value) {
        await deleteManagedUpload(prev.image_url);
      }
      revalidatePublicAndAdmin("/admin/catalog");
      return { ok: true, message: "Kendaraan berhasil diperbarui." };
    }

    if (hasPinnedCol) {
      await sql`
        INSERT INTO vehicles (
          name, category, variant, description, price_label, image_url,
          is_published, is_pinned, sort_order
        )
        VALUES (
          ${name}, ${category}, ${variant}, ${description}, ${priceLabel}, ${imageCheck.value},
          ${isPublished}, ${isPinned}, ${sortOrder}
        )
      `;
    } else {
      await sql`
        INSERT INTO vehicles (
          name, category, variant, description, price_label, image_url,
          is_published, sort_order
        )
        VALUES (
          ${name}, ${category}, ${variant}, ${description}, ${priceLabel}, ${imageCheck.value},
          ${isPublished}, ${sortOrder}
        )
      `;
    }

    revalidatePublicAndAdmin("/admin/catalog");
    return { ok: true, message: "Kendaraan berhasil ditambahkan." };
  } catch {
    return { ok: false, message: "Gagal menyimpan data kendaraan." };
  }
}

export async function toggleVehiclePinAction(
  id: string,
  nextPinned: boolean
): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;
  if (!isValidUuid(id)) return { ok: false, message: "ID kendaraan tidak valid." };

  try {
    const sql = getSql();
    const colRows = await sql`
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'vehicles'
        AND column_name = 'is_pinned'
      LIMIT 1
    `;
    if (colRows.length === 0) {
      return {
        ok: false,
        message: "Kolom is_pinned belum tersedia di database. Jalankan migration 001 terlebih dahulu.",
      };
    }

    if (nextPinned) {
      const pinnedRows = await sql`
        SELECT COUNT(*)::int AS cnt
        FROM vehicles
        WHERE is_pinned = TRUE AND id <> ${id}
      `;
      const pinnedCount = Number((pinnedRows[0] as { cnt: number } | undefined)?.cnt ?? 0);
      if (pinnedCount >= MAX_PINNED_VEHICLES) {
        return {
          ok: false,
          message: `Maksimal ${MAX_PINNED_VEHICLES} kendaraan dapat di-pin sebagai Top 5 beranda.`,
        };
      }
    }

    const updated = await sql`
      UPDATE vehicles
      SET is_pinned = ${nextPinned}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING id
    `;
    if (updated.length === 0) {
      return { ok: false, message: "Kendaraan tidak ditemukan." };
    }
    revalidatePublicAndAdmin("/admin/catalog");
    return {
      ok: true,
      message: nextPinned ? "Kendaraan di-pin ke Top 5 beranda." : "Pin kendaraan dilepas.",
    };
  } catch {
    return { ok: false, message: "Gagal memperbarui status pin kendaraan." };
  }
}

export async function deleteVehicleAction(id: string): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;
  if (!isValidUuid(id)) return { ok: false, message: "ID kendaraan tidak valid." };

  try {
    const sql = getSql();
    const rows = await sql`
      DELETE FROM vehicles WHERE id = ${id} RETURNING image_url
    `;
    const deleted = rows[0] as { image_url: string | null } | undefined;
    if (!deleted) return { ok: false, message: "Kendaraan tidak ditemukan." };
    await deleteManagedUpload(deleted.image_url);
    revalidatePublicAndAdmin("/admin/catalog");
    return { ok: true, message: "Kendaraan berhasil dihapus." };
  } catch (err) {
    const code = (err as { code?: string } | null)?.code;
    if (code === "23503" || code === "23001") {
      return {
        ok: false,
        message:
          "Kendaraan tidak dapat dihapus karena masih memiliki catatan penjualan bulanan.",
      };
    }
    return { ok: false, message: "Gagal menghapus kendaraan." };
  }
}

export async function savePromotionAction(payload: {
  id?: string | null;
  title: string;
  description?: string;
  posterUrl?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  serviceArea?: string;
  terms?: string;
  isPublished: boolean;
  sortOrder?: number | string;
}): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;

  const title = cleanText(payload.title, 160);
  if (!title) {
    return { ok: false, message: "Judul promo wajib diisi.", fieldErrors: { title: "Wajib diisi." } };
  }

  const posterCheck = optionalMediaUrl(payload.posterUrl);
  if (posterCheck.error) {
    return { ok: false, message: posterCheck.error };
  }

  const startsCheck = parseOptionalDate(payload.startsAt);
  if (startsCheck.error) return { ok: false, message: startsCheck.error };
  const endsCheck = parseOptionalDate(payload.endsAt);
  if (endsCheck.error) return { ok: false, message: endsCheck.error };

  if (!isValidDateRange(startsCheck.value, endsCheck.value)) {
    return {
      ok: false,
      message: "Tanggal berakhir tidak boleh lebih awal dari tanggal mulai.",
      fieldErrors: { endsAt: "Harus >= tanggal mulai." },
    };
  }

  const description = optionalText(payload.description, 2000);
  const serviceArea = optionalText(payload.serviceArea, 180);
  const terms = optionalText(payload.terms, 1500);
  const sortOrder = parseSortOrder(payload.sortOrder);
  const isPublished = Boolean(payload.isPublished);

  try {
    const sql = getSql();
    if (payload.id) {
      if (!isValidUuid(payload.id)) {
        return { ok: false, message: "ID promo tidak valid." };
      }

      const prevRows = await sql`
        SELECT poster_url FROM promotions WHERE id = ${payload.id} LIMIT 1
      `;
      const prev = prevRows[0] as { poster_url: string | null } | undefined;
      if (!prev) return { ok: false, message: "Promo tidak ditemukan." };

      await sql`
        UPDATE promotions
        SET title = ${title},
            description = ${description},
            poster_url = ${posterCheck.value},
            starts_at = ${startsCheck.value}::date,
            ends_at = ${endsCheck.value}::date,
            service_area = ${serviceArea},
            terms = ${terms},
            is_published = ${isPublished},
            sort_order = ${sortOrder},
            updated_at = NOW()
        WHERE id = ${payload.id}
      `;

      if (prev.poster_url && prev.poster_url !== posterCheck.value) {
        await deleteManagedUpload(prev.poster_url);
      }
      revalidatePublicAndAdmin("/admin/promo");
      return { ok: true, message: "Promo berhasil diperbarui." };
    }

    await sql`
      INSERT INTO promotions (
        title, description, poster_url, starts_at, ends_at,
        service_area, terms, is_published, sort_order
      )
      VALUES (
        ${title}, ${description}, ${posterCheck.value},
        ${startsCheck.value}::date, ${endsCheck.value}::date,
        ${serviceArea}, ${terms}, ${isPublished}, ${sortOrder}
      )
    `;

    revalidatePublicAndAdmin("/admin/promo");
    return { ok: true, message: "Promo berhasil ditambahkan." };
  } catch {
    return { ok: false, message: "Gagal menyimpan promo." };
  }
}

export async function deletePromotionAction(id: string): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;
  if (!isValidUuid(id)) return { ok: false, message: "ID promo tidak valid." };

  try {
    const sql = getSql();
    const rows = await sql`
      DELETE FROM promotions WHERE id = ${id} RETURNING poster_url
    `;
    const deleted = rows[0] as { poster_url: string | null } | undefined;
    if (!deleted) return { ok: false, message: "Promo tidak ditemukan." };
    await deleteManagedUpload(deleted.poster_url);
    revalidatePublicAndAdmin("/admin/promo");
    return { ok: true, message: "Promo berhasil dihapus." };
  } catch {
    return { ok: false, message: "Gagal menghapus promo." };
  }
}

export async function saveGalleryItemAction(payload: {
  id?: string | null;
  title?: string;
  imageUrl: string;
  altText?: string;
  isPublished: boolean;
  sortOrder?: number | string;
}): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;

  const imageCheck = optionalMediaUrl(payload.imageUrl);
  if (imageCheck.error || !imageCheck.value) {
    return { ok: false, message: imageCheck.error ?? "Gambar galeri wajib diunggah." };
  }

  const title = optionalText(payload.title, 160);
  const altText = optionalText(payload.altText, 250);
  const sortOrder = parseSortOrder(payload.sortOrder);
  const isPublished = Boolean(payload.isPublished);

  try {
    const sql = getSql();
    if (payload.id) {
      if (!isValidUuid(payload.id)) {
        return { ok: false, message: "ID galeri tidak valid." };
      }

      const prevRows = await sql`
        SELECT image_url FROM gallery_items WHERE id = ${payload.id} LIMIT 1
      `;
      const prev = prevRows[0] as { image_url: string } | undefined;
      if (!prev) return { ok: false, message: "Item galeri tidak ditemukan." };

      await sql`
        UPDATE gallery_items
        SET title = ${title},
            image_url = ${imageCheck.value},
            alt_text = ${altText},
            is_published = ${isPublished},
            sort_order = ${sortOrder},
            updated_at = NOW()
        WHERE id = ${payload.id}
      `;

      if (prev.image_url !== imageCheck.value) {
        await deleteManagedUpload(prev.image_url);
      }
      revalidatePublicAndAdmin("/admin/gallery");
      return { ok: true, message: "Foto galeri berhasil diperbarui." };
    }

    await sql`
      INSERT INTO gallery_items (title, image_url, alt_text, is_published, sort_order)
      VALUES (${title}, ${imageCheck.value}, ${altText}, ${isPublished}, ${sortOrder})
    `;
    revalidatePublicAndAdmin("/admin/gallery");
    return { ok: true, message: "Foto galeri berhasil ditambahkan." };
  } catch {
    return { ok: false, message: "Gagal menyimpan foto galeri." };
  }
}

export async function deleteGalleryItemAction(id: string): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;
  if (!isValidUuid(id)) return { ok: false, message: "ID galeri tidak valid." };

  try {
    const sql = getSql();
    const rows = await sql`
      DELETE FROM gallery_items WHERE id = ${id} RETURNING image_url
    `;
    const deleted = rows[0] as { image_url: string } | undefined;
    if (!deleted) return { ok: false, message: "Item galeri tidak ditemukan." };
    await deleteManagedUpload(deleted.image_url);
    revalidatePublicAndAdmin("/admin/gallery");
    return { ok: true, message: "Foto galeri berhasil dihapus." };
  } catch {
    return { ok: false, message: "Gagal menghapus foto galeri." };
  }
}

export async function saveTestimonialAction(payload: {
  id?: string | null;
  customerName: string;
  content: string;
  isPublished: boolean;
  sortOrder?: number | string;
}): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;

  const customerName = cleanText(payload.customerName, 120);
  const content = cleanText(payload.content, 1500);
  if (!customerName) return { ok: false, message: "Nama pelanggan wajib diisi." };
  if (!content) return { ok: false, message: "Isi testimoni wajib diisi." };

  const sortOrder = parseSortOrder(payload.sortOrder);
  const isPublished = Boolean(payload.isPublished);

  try {
    const sql = getSql();
    if (payload.id) {
      if (!isValidUuid(payload.id)) {
        return { ok: false, message: "ID testimoni tidak valid." };
      }
      await sql`
        UPDATE testimonials
        SET customer_name = ${customerName},
            content = ${content},
            is_published = ${isPublished},
            sort_order = ${sortOrder},
            updated_at = NOW()
        WHERE id = ${payload.id}
      `;
      revalidatePublicAndAdmin("/admin/testimonials");
      return { ok: true, message: "Testimoni berhasil diperbarui." };
    }

    await sql`
      INSERT INTO testimonials (customer_name, content, is_published, sort_order)
      VALUES (${customerName}, ${content}, ${isPublished}, ${sortOrder})
    `;
    revalidatePublicAndAdmin("/admin/testimonials");
    return { ok: true, message: "Testimoni berhasil ditambahkan." };
  } catch {
    return { ok: false, message: "Gagal menyimpan testimoni." };
  }
}

export async function deleteTestimonialAction(id: string): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;
  if (!isValidUuid(id)) return { ok: false, message: "ID testimoni tidak valid." };

  try {
    const sql = getSql();
    const rows = await sql`
      DELETE FROM testimonials WHERE id = ${id} RETURNING id
    `;
    if (rows.length === 0) return { ok: false, message: "Testimoni tidak ditemukan." };
    revalidatePublicAndAdmin("/admin/testimonials");
    return { ok: true, message: "Testimoni berhasil dihapus." };
  } catch {
    return { ok: false, message: "Gagal menghapus testimoni." };
  }
}

export async function addHeroSlideAction(payload: {
  mediaType: "image" | "video";
  mediaUrl: string;
  caption?: string;
  altText?: string;
  isPublished?: boolean;
}): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;

  const urlCheck = optionalMediaUrl(payload.mediaUrl);
  if (urlCheck.error || !urlCheck.value) {
    return { ok: false, message: urlCheck.error ?? "URL media slide wajib diisi." };
  }

  const mediaType = payload.mediaType === "video" ? "video" : "image";
  const caption = optionalText(payload.caption, 180);
  const altText = optionalText(payload.altText, 250);
  const isPublished = payload.isPublished ?? true;

  try {
    const sql = getSql();
    const maxRows = await sql`
      SELECT COALESCE(MAX(sort_order), -1)::int AS max_order FROM hero_slides
    `;
    const nextOrder = Number((maxRows[0] as { max_order: number } | undefined)?.max_order ?? -1) + 1;

    await sql`
      INSERT INTO hero_slides (media_type, media_url, caption, alt_text, is_published, sort_order)
      VALUES (${mediaType}, ${urlCheck.value}, ${caption}, ${altText}, ${isPublished}, ${nextOrder})
    `;
    revalidatePublicAndAdmin("/admin/hero");
    return { ok: true, message: "Slide hero berhasil ditambahkan." };
  } catch {
    return { ok: false, message: "Gagal menambahkan slide hero." };
  }
}

export async function updateHeroSlidesOrderAction(
  slides: {
    id: string;
    caption: string | null;
    altText: string | null;
    isPublished: boolean;
    sortOrder: number;
  }[]
): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;

  if (!Array.isArray(slides) || slides.length > 50) {
    return { ok: false, message: "Daftar slide tidak valid." };
  }

  for (const s of slides) {
    if (!isValidUuid(s.id)) {
      return { ok: false, message: "ID slide tidak valid." };
    }
  }

  try {
    const sql = getSql();
    await Promise.all(
      slides.map((slide, idx) =>
        sql`
          UPDATE hero_slides
          SET sort_order = ${Number.isFinite(slide.sortOrder) ? Math.trunc(slide.sortOrder) : idx},
              caption = ${optionalText(slide.caption, 180)},
              alt_text = ${optionalText(slide.altText, 250)},
              is_published = ${Boolean(slide.isPublished)},
              updated_at = NOW()
          WHERE id = ${slide.id}
        `
      )
    );
    revalidatePublicAndAdmin("/admin/hero");
    return { ok: true, message: "Urutan slide hero tersimpan." };
  } catch {
    return { ok: false, message: "Gagal menyimpan urutan slide hero." };
  }
}

export async function deleteHeroSlideAction(id: string): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;
  if (!isValidUuid(id)) return { ok: false, message: "ID slide tidak valid." };

  try {
    const sql = getSql();
    const rows = await sql`
      DELETE FROM hero_slides WHERE id = ${id} RETURNING media_url
    `;
    const deleted = rows[0] as { media_url: string } | undefined;
    if (!deleted) return { ok: false, message: "Slide tidak ditemukan." };
    await deleteManagedUpload(deleted.media_url);
    revalidatePublicAndAdmin("/admin/hero");
    return { ok: true, message: "Slide hero berhasil dihapus." };
  } catch {
    return { ok: false, message: "Gagal menghapus slide hero." };
  }
}

export async function updateSuggestionStatusAction(
  id: string,
  status: "new" | "read" | "done"
): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;
  if (!isValidUuid(id)) return { ok: false, message: "ID saran tidak valid." };
  if (status !== "new" && status !== "read" && status !== "done") {
    return { ok: false, message: "Status saran tidak valid." };
  }

  try {
    const sql = getSql();
    const rows = await sql`
      UPDATE suggestions
      SET status = ${status}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING id
    `;
    if (rows.length === 0) return { ok: false, message: "Saran tidak ditemukan." };
    revalidatePublicAndAdmin("/admin/saran");
    return { ok: true, message: "Status saran diperbarui." };
  } catch {
    return { ok: false, message: "Gagal memperbarui status saran." };
  }
}

export async function deleteSuggestionAction(id: string): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;
  if (!isValidUuid(id)) return { ok: false, message: "ID saran tidak valid." };

  try {
    const sql = getSql();
    const rows = await sql`
      DELETE FROM suggestions WHERE id = ${id} RETURNING id
    `;
    if (rows.length === 0) return { ok: false, message: "Saran tidak ditemukan." };
    revalidatePublicAndAdmin("/admin/saran");
    return { ok: true, message: "Saran berhasil dihapus." };
  } catch {
    return { ok: false, message: "Gagal menghapus saran." };
  }
}
