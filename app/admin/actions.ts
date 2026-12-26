"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { getAuthenticatedAdmin } from "@/lib/auth-guard";
import { deleteManagedUpload } from "@/lib/storage";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import {
  type ActionResult,
  MAX_PINNED_VEHICLES,
  type VehicleVideoItem,
} from "@/lib/types";
import {
  cleanText,
  isDirectMediaUrl,
  isBlobStorageUrl,
  isValidDateRange,
  isValidUuid,
  isLocalUploadPath,
  optionalMediaUrl,
  optionalText,
  parseMonthKey,
  parseNonNegativeInt,
  parseOptionalDate,
  parseSortOrder,
  parseOptionalPriceIdr,
  parseOptionalProductionYear,
  parseVehicleGalleryUrls,
  parseVehicleVariants,
  parseVehicleVideos,
} from "@/lib/validation";

const UNAUTHORIZED: ActionResult = {
  ok: false,
  message: "Sesi tidak valid atau telah berakhir. Silakan login kembali.",
};

const VEHICLE_EXTENDED_COLUMNS = [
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

const ADMIN_USERNAME_RE = /^[a-z0-9._-]{2,50}$/;
const ADMIN_PASSWORD_MIN_LENGTH = 8;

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

export async function saveAdminUserAction(payload: {
  id?: string | null;
  username: string;
  password?: string;
  role: "admin" | "superadmin";
  isActive: boolean;
}): Promise<ActionResult> {
  const currentAdmin = await getAuthenticatedAdmin();
  if (!currentAdmin) return UNAUTHORIZED;

  const username = cleanText(payload.username, 50).toLowerCase();
  if (typeof payload.isActive !== "boolean") {
    return { ok: false, message: "Status aktif akun tidak valid." };
  }
  if (payload.role !== "admin" && payload.role !== "superadmin") {
    return { ok: false, message: "Role admin tidak valid." };
  }
  if (!ADMIN_USERNAME_RE.test(username)) {
    return {
      ok: false,
      message: "Username harus 2–50 karakter dan hanya boleh berisi huruf kecil, angka, titik, garis bawah, atau tanda hubung.",
      fieldErrors: { username: "Format username tidak valid." },
    };
  }
  const password = typeof payload.password === "string" ? payload.password : "";
  if (password && (password.length < ADMIN_PASSWORD_MIN_LENGTH || password.length > 200)) {
    return {
      ok: false,
      message: `Kata sandi harus ${ADMIN_PASSWORD_MIN_LENGTH}–200 karakter.`,
      fieldErrors: { password: "Panjang kata sandi tidak valid." },
    };
  }

  const isEditing = Boolean(payload.id);
  if (isEditing && !isValidUuid(payload.id)) {
    return { ok: false, message: "ID admin tidak valid." };
  }
  if (!isEditing && !password) {
    return {
      ok: false,
      message: "Kata sandi wajib diisi untuk akun baru.",
      fieldErrors: { password: "Wajib diisi." },
    };
  }

  try {
    const sql = getSql();
    const targetRows = isEditing
      ? await sql`
          SELECT id, username, role, is_active
          FROM admin_users WHERE id = ${payload.id} LIMIT 1
        `
      : [];
    const target = targetRows[0] as
      | { id: string; username: string; role: "admin" | "superadmin"; is_active: boolean }
      | undefined;

    if (isEditing && (!isValidUuid(payload.id) || !target)) {
      return { ok: false, message: "Akun admin tidak ditemukan." };
    }

    const isSelf = target?.id === currentAdmin.id;
    if (currentAdmin.role !== "superadmin") {
      if (!isSelf || !target) {
        return { ok: false, message: "Hanya Super Admin yang dapat mengelola akun admin lain." };
      }
      if (username !== target.username || payload.role !== target.role || !payload.isActive) {
        return {
          ok: false,
          message: "Admin hanya dapat mengubah kata sandi akunnya sendiri.",
        };
      }
    }

    if (isEditing && !target) {
      return { ok: false, message: "Akun admin tidak ditemukan." };
    }
    if (isSelf && !payload.isActive) {
      return { ok: false, message: "Anda tidak dapat menonaktifkan akun yang sedang digunakan." };
    }

    if (
      isEditing &&
      target?.is_active &&
      (!payload.isActive || (target.role === "superadmin" && payload.role !== "superadmin"))
    ) {
      const activeAdmins = await sql`
        SELECT COUNT(*)::int AS count
        FROM admin_users
        WHERE is_active = TRUE AND id <> ${target.id}
      `;
      if (Number((activeAdmins[0] as { count: number } | undefined)?.count ?? 0) === 0) {
        return { ok: false, message: "Tidak dapat menonaktifkan admin terakhir yang aktif." };
      }
    }

    if (
      isEditing &&
      target?.is_active &&
      target.role === "superadmin" &&
      payload.role !== "superadmin"
    ) {
      const activeSuperadmins = await sql`
        SELECT COUNT(*)::int AS count
        FROM admin_users
        WHERE is_active = TRUE AND role = 'superadmin' AND id <> ${target.id}
      `;
      if (Number((activeSuperadmins[0] as { count: number } | undefined)?.count ?? 0) === 0) {
        return { ok: false, message: "Tidak dapat menurunkan role Super Admin terakhir yang aktif." };
      }
    }

    const passwordHash = password ? await bcrypt.hash(password, 12) : null;
    if (!isEditing) {
      await sql`
        INSERT INTO admin_users (username, password_hash, role, is_active, created_by)
        VALUES (${username}, ${passwordHash}, ${payload.role}, ${Boolean(payload.isActive)}, ${currentAdmin.id})
      `;
    } else if (passwordHash) {
      await sql`
        UPDATE admin_users
        SET username = ${username}, password_hash = ${passwordHash},
            role = ${payload.role}, is_active = ${Boolean(payload.isActive)},
            updated_at = NOW()
        WHERE id = ${payload.id}
      `;
    } else {
      await sql`
        UPDATE admin_users
        SET username = ${username}, role = ${payload.role},
            is_active = ${Boolean(payload.isActive)}, updated_at = NOW()
        WHERE id = ${payload.id}
      `;
    }

    revalidatePath("/admin/admins");
    revalidatePath("/admin");
    return { ok: true, message: isEditing ? "Akun admin berhasil diperbarui." : "Akun admin berhasil dibuat." };
  } catch {
    return { ok: false, message: "Gagal menyimpan akun admin. Pastikan username belum digunakan." };
  }
}

export async function unlockAdminUserAction(id: string): Promise<ActionResult> {
  const currentAdmin = await getAuthenticatedAdmin();
  if (!currentAdmin) return UNAUTHORIZED;
  if (currentAdmin.role !== "superadmin") {
    return { ok: false, message: "Hanya Super Admin yang dapat membuka kunci akun." };
  }
  if (!isValidUuid(id)) return { ok: false, message: "ID admin tidak valid." };

  try {
    const sql = getSql();
    const rows = await sql`
      UPDATE admin_users
      SET failed_login_attempts = 0, locked_until = NULL, updated_at = NOW()
      WHERE id = ${id}
      RETURNING id
    `;
    if (rows.length === 0) return { ok: false, message: "Akun admin tidak ditemukan." };
    revalidatePath("/admin/admins");
    return { ok: true, message: "Kunci login akun admin berhasil dibuka." };
  } catch {
    return { ok: false, message: "Gagal membuka kunci akun admin." };
  }
}

export async function discardUnreferencedMediaAction(urls: string[]): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;
  if (!Array.isArray(urls) || urls.length > 21) {
    return { ok: false, message: "Daftar file media tidak valid." };
  }

  const managedUrls = new Set<string>();
  for (const url of urls) {
    if (typeof url !== "string" || url.length > 1000) {
      return { ok: false, message: "URL file media tidak valid." };
    }
    if (isLocalUploadPath(url) || isBlobStorageUrl(url)) managedUrls.add(url);
  }

  try {
    await Promise.all([...managedUrls].map((url) => deleteManagedUpload(url)));
    return { ok: true, message: "File unggahan yang tidak terpakai dibersihkan." };
  } catch {
    return { ok: false, message: "Sebagian file unggahan yang tidak terpakai gagal dibersihkan." };
  }
}

export async function deleteAdminUserAction(id: string): Promise<ActionResult> {
  const currentAdmin = await getAuthenticatedAdmin();
  if (!currentAdmin) return UNAUTHORIZED;
  if (currentAdmin.role !== "superadmin") {
    return { ok: false, message: "Hanya Super Admin yang dapat menghapus akun admin." };
  }
  if (!isValidUuid(id)) return { ok: false, message: "ID admin tidak valid." };
  if (id === currentAdmin.id) {
    return { ok: false, message: "Anda tidak dapat menghapus akun admin yang sedang digunakan." };
  }

  try {
    const sql = getSql();
    const targetRows = await sql`
      SELECT id, role, is_active FROM admin_users WHERE id = ${id} LIMIT 1
    `;
    const target = targetRows[0] as
      | { id: string; role: "admin" | "superadmin"; is_active: boolean }
      | undefined;
    if (!target) return { ok: false, message: "Akun admin tidak ditemukan." };

    if (target.is_active) {
      const activeRows = await sql`
        SELECT COUNT(*)::int AS count FROM admin_users
        WHERE is_active = TRUE AND id <> ${id}
      `;
      if (Number((activeRows[0] as { count: number } | undefined)?.count ?? 0) === 0) {
        return { ok: false, message: "Tidak dapat menghapus admin terakhir yang aktif." };
      }
    }
    if (target.is_active && target.role === "superadmin") {
      const superadminRows = await sql`
        SELECT COUNT(*)::int AS count FROM admin_users
        WHERE is_active = TRUE AND role = 'superadmin' AND id <> ${id}
      `;
      if (Number((superadminRows[0] as { count: number } | undefined)?.count ?? 0) === 0) {
        return { ok: false, message: "Tidak dapat menghapus Super Admin terakhir yang aktif." };
      }
    }

    await sql`DELETE FROM admin_users WHERE id = ${id}`;
    revalidatePath("/admin/admins");
    return { ok: true, message: "Akun admin berhasil dihapus." };
  } catch {
    return { ok: false, message: "Gagal menghapus akun admin." };
  }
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
  priceFromIdr?: number | string | null;
  imageUrl?: string | null;
  galleryImages?: string[];
  videos?: VehicleVideoItem[];
  productionYear?: number | string | null;
  engineCapacity?: string;
  engineSpec?: string;
  fuelType?: string;
  transmission?: string;
  seatingCapacity?: string;
  dimensions?: string;
  exteriorFeatures?: string;
  interiorFeatures?: string;
  safetyFeatures?: string;
  availableColors?: string;
  variants?: { name: string; priceIdr: number | string | null; priceLabel?: string | null }[];
  isPublished: boolean;
  isPinned?: boolean;
  sortOrder?: number | string;
}): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;
  if (payload.id && !isValidUuid(payload.id)) {
    return { ok: false, message: "ID kendaraan tidak valid." };
  }

  const name = cleanText(payload.name, 120);
  if (!name) {
    return {
      ok: false,
      message: "Nama model kendaraan wajib diisi.",
      fieldErrors: { name: "Wajib diisi." },
    };
  }
  if (typeof payload.isPublished !== "boolean" ||
      (payload.isPinned !== undefined && typeof payload.isPinned !== "boolean")) {
    return { ok: false, message: "Status publikasi atau pin kendaraan tidak valid." };
  }

  const galleryCheck = parseVehicleGalleryUrls(payload.galleryImages);
  if (galleryCheck.error) return { ok: false, message: galleryCheck.error };

  const imageCheck = optionalMediaUrl(payload.imageUrl);
  if (imageCheck.error) {
    return { ok: false, message: imageCheck.error, fieldErrors: { imageUrl: imageCheck.error } };
  }
  if (imageCheck.value && !isDirectMediaUrl(imageCheck.value, "image")) {
    return {
      ok: false,
      message: "Gambar kendaraan harus mengarah langsung ke file JPG, PNG, atau WebP.",
      fieldErrors: { imageUrl: "URL gambar langsung tidak valid." },
    };
  }
  const galleryImages = galleryCheck.value.length
    ? galleryCheck.value
    : imageCheck.value
      ? [imageCheck.value]
      : [];
  const imageUrl = galleryImages[0] ?? imageCheck.value ?? null;

  const videosCheck = parseVehicleVideos(payload.videos);
  if (videosCheck.error) return { ok: false, message: videosCheck.error };
  const variantsCheck = parseVehicleVariants(payload.variants);
  if (variantsCheck.error) return { ok: false, message: variantsCheck.error };
  const priceCheck = parseOptionalPriceIdr(payload.priceFromIdr);
  if (priceCheck.error) {
    return { ok: false, message: priceCheck.error, fieldErrors: { priceFromIdr: priceCheck.error } };
  }
  const yearCheck = parseOptionalProductionYear(payload.productionYear);
  if (yearCheck.error) {
    return { ok: false, message: yearCheck.error, fieldErrors: { productionYear: yearCheck.error } };
  }

  const category = optionalText(payload.category, 80);
  const variant = optionalText(payload.variant, 150);
  const description = optionalText(payload.description, 2500);
  const priceLabel = optionalText(payload.priceLabel, 120);
  const engineCapacity = optionalText(payload.engineCapacity, 80);
  const engineSpec = optionalText(payload.engineSpec, 500);
  const fuelType = optionalText(payload.fuelType, 60);
  const transmission = optionalText(payload.transmission, 120);
  const seatingCapacity = optionalText(payload.seatingCapacity, 60);
  const dimensions = optionalText(payload.dimensions, 200);
  const exteriorFeatures = optionalText(payload.exteriorFeatures, 2000);
  const interiorFeatures = optionalText(payload.interiorFeatures, 2000);
  const safetyFeatures = optionalText(payload.safetyFeatures, 2000);
  const availableColors = optionalText(payload.availableColors, 1000);
  const sortOrder = parseSortOrder(payload.sortOrder);
  const isPublished = Boolean(payload.isPublished);
  const isPinned = Boolean(payload.isPinned);

  try {
    const sql = getSql();
    const colRows = await sql`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'vehicles'
    `;
    const columns = new Set(
      colRows.map((row) => String((row as { column_name: string }).column_name))
    );
    const hasPinnedCol = columns.has("is_pinned");
    const hasPriceIdrCol = columns.has("price_from_idr");
    const hasExtendedCols =
      columns.has("price_from_idr") &&
      columns.has("is_pinned") &&
      VEHICLE_EXTENDED_COLUMNS.every((column) => columns.has(column));
    const hasExtendedData =
      yearCheck.value !== null ||
      Boolean(engineCapacity || engineSpec || fuelType || transmission || seatingCapacity ||
        dimensions || exteriorFeatures || interiorFeatures || safetyFeatures || availableColors) ||
      galleryImages.length > 1 ||
      videosCheck.value.length > 0 ||
      variantsCheck.value.length > 0;

    if (priceCheck.value !== null && !hasPriceIdrCol) {
      return {
        ok: false,
        message: "Kolom harga numerik belum tersedia di database.",
        fieldErrors: { priceFromIdr: "Jalankan migrasi database yang sesuai terlebih dahulu." },
      };
    }
    if (isPinned && !hasPinnedCol) {
      return {
        ok: false,
        message: "Kolom pilihan Top 5 belum tersedia. Jalankan migrasi 001 terlebih dahulu.",
      };
    }
    if (!hasExtendedCols && hasExtendedData) {
      return {
        ok: false,
        message: "Kolom detail kendaraan belum tersedia. Jalankan migrasi 002 terlebih dahulu.",
      };
    }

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

    let previousMedia: string[] = [];
    if (payload.id) {
      const prevRows = hasExtendedCols
        ? await sql`
            SELECT image_url, gallery_images, videos_json
            FROM vehicles WHERE id = ${payload.id} LIMIT 1
          `
        : await sql`
            SELECT image_url FROM vehicles WHERE id = ${payload.id} LIMIT 1
          `;
      const prev = prevRows[0] as
        | {
            image_url: string | null;
            gallery_images?: string[] | null;
            videos_json?: VehicleVideoItem[] | string | null;
          }
        | undefined;
      if (!prev) return { ok: false, message: "Data kendaraan tidak ditemukan." };

      previousMedia = [
        ...(prev.image_url ? [prev.image_url] : []),
        ...(Array.isArray(prev.gallery_images) ? prev.gallery_images : []),
      ];
      let previousVideos: VehicleVideoItem[] = [];
      if (Array.isArray(prev.videos_json)) {
        previousVideos = prev.videos_json;
      } else if (typeof prev.videos_json === "string") {
        try {
          const parsed: unknown = JSON.parse(prev.videos_json);
          if (Array.isArray(parsed)) previousVideos = parsed as VehicleVideoItem[];
        } catch {
          previousVideos = [];
        }
      }
      previousMedia.push(...previousVideos.map((video) => video.url));

      if (hasExtendedCols) {
        await sql`
          UPDATE vehicles
          SET name = ${name}, category = ${category}, variant = ${variant},
              description = ${description}, price_label = ${priceLabel},
              price_from_idr = ${priceCheck.value}, image_url = ${imageUrl},
              production_year = ${yearCheck.value}, engine_capacity = ${engineCapacity},
              engine_spec = ${engineSpec}, fuel_type = ${fuelType},
              transmission = ${transmission}, seating_capacity = ${seatingCapacity},
              dimensions = ${dimensions}, exterior_features = ${exteriorFeatures},
              interior_features = ${interiorFeatures}, safety_features = ${safetyFeatures},
              available_colors = ${availableColors},
              variants_json = ${JSON.stringify(variantsCheck.value)}::jsonb,
              gallery_images = ${galleryImages}::text[],
              videos_json = ${JSON.stringify(videosCheck.value)}::jsonb,
              is_published = ${isPublished},
              is_pinned = ${isPinned},
              sort_order = ${sortOrder}, updated_at = NOW()
          WHERE id = ${payload.id}
        `;
      } else if (hasPriceIdrCol && hasPinnedCol) {
        await sql`
          UPDATE vehicles
          SET name = ${name}, category = ${category}, variant = ${variant},
              description = ${description}, price_label = ${priceLabel},
              price_from_idr = ${priceCheck.value}, image_url = ${imageUrl},
              is_published = ${isPublished}, is_pinned = ${isPinned},
              sort_order = ${sortOrder}, updated_at = NOW()
          WHERE id = ${payload.id}
        `;
      } else if (hasPriceIdrCol) {
        await sql`
          UPDATE vehicles
          SET name = ${name}, category = ${category}, variant = ${variant},
              description = ${description}, price_label = ${priceLabel},
              price_from_idr = ${priceCheck.value}, image_url = ${imageUrl},
              is_published = ${isPublished}, sort_order = ${sortOrder},
              updated_at = NOW()
          WHERE id = ${payload.id}
        `;
      } else if (hasPinnedCol) {
        await sql`
          UPDATE vehicles
          SET name = ${name}, category = ${category}, variant = ${variant},
              description = ${description}, price_label = ${priceLabel},
              image_url = ${imageUrl}, is_published = ${isPublished},
              is_pinned = ${isPinned}, sort_order = ${sortOrder},
              updated_at = NOW()
          WHERE id = ${payload.id}
        `;
      } else {
        await sql`
          UPDATE vehicles
          SET name = ${name}, category = ${category}, variant = ${variant},
              description = ${description}, price_label = ${priceLabel},
              image_url = ${imageUrl}, is_published = ${isPublished},
              sort_order = ${sortOrder}, updated_at = NOW()
          WHERE id = ${payload.id}
        `;
      }
    } else if (hasExtendedCols) {
      await sql`
        INSERT INTO vehicles (
          name, category, variant, description, price_label, price_from_idr, image_url,
          production_year, engine_capacity, engine_spec, fuel_type, transmission,
          seating_capacity, dimensions, exterior_features, interior_features,
          safety_features, available_colors, variants_json, gallery_images, videos_json,
          is_published, is_pinned, sort_order
        )
        VALUES (
          ${name}, ${category}, ${variant}, ${description}, ${priceLabel},
          ${priceCheck.value}, ${imageUrl}, ${yearCheck.value}, ${engineCapacity},
          ${engineSpec}, ${fuelType}, ${transmission}, ${seatingCapacity}, ${dimensions},
          ${exteriorFeatures}, ${interiorFeatures}, ${safetyFeatures}, ${availableColors},
          ${JSON.stringify(variantsCheck.value)}::jsonb, ${galleryImages}::text[],
          ${JSON.stringify(videosCheck.value)}::jsonb, ${isPublished}, ${isPinned}, ${sortOrder}
        )
      `;
    } else if (hasPriceIdrCol && hasPinnedCol) {
      await sql`
        INSERT INTO vehicles (
          name, category, variant, description, price_label, price_from_idr, image_url,
          is_published, is_pinned, sort_order
        )
        VALUES (
          ${name}, ${category}, ${variant}, ${description}, ${priceLabel},
          ${priceCheck.value}, ${imageUrl}, ${isPublished}, ${isPinned}, ${sortOrder}
        )
      `;
    } else if (hasPriceIdrCol) {
      await sql`
        INSERT INTO vehicles (
          name, category, variant, description, price_label, price_from_idr, image_url,
          is_published, sort_order
        )
        VALUES (
          ${name}, ${category}, ${variant}, ${description}, ${priceLabel},
          ${priceCheck.value}, ${imageUrl}, ${isPublished}, ${sortOrder}
        )
      `;
    } else if (hasPinnedCol) {
      await sql`
        INSERT INTO vehicles (
          name, category, variant, description, price_label, image_url,
          is_published, is_pinned, sort_order
        )
        VALUES (
          ${name}, ${category}, ${variant}, ${description}, ${priceLabel}, ${imageUrl},
          ${isPublished}, ${isPinned}, ${sortOrder}
        )
      `;
    } else {
      await sql`
        INSERT INTO vehicles (
          name, category, variant, description, price_label, image_url, is_published, sort_order
        )
        VALUES (
          ${name}, ${category}, ${variant}, ${description}, ${priceLabel}, ${imageUrl},
          ${isPublished}, ${sortOrder}
        )
      `;
    }

    const newMedia = new Set([
      ...(imageUrl ? [imageUrl] : []),
      ...galleryImages,
      ...videosCheck.value.map((video) => video.url),
    ]);
    let mediaCleanupFailed = false;
    try {
      await Promise.all(
        [...new Set(previousMedia)]
          .filter((url) => !newMedia.has(url))
          .map((url) => deleteManagedUpload(url))
      );
    } catch (error) {
      mediaCleanupFailed = true;
      console.error("Vehicle media cleanup failed after database update.", error);
    }

    revalidatePublicAndAdmin("/admin/catalog");
    return {
      ok: true,
      message: mediaCleanupFailed
        ? "Data kendaraan tersimpan, tetapi sebagian file lama gagal dibersihkan."
        : payload.id
          ? "Kendaraan berhasil diperbarui."
          : "Kendaraan berhasil ditambahkan.",
    };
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
  if (typeof nextPinned !== "boolean") {
    return { ok: false, message: "Status pin kendaraan tidak valid." };
  }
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
    const colRows = await sql`
      SELECT column_name FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'vehicles'
        AND column_name IN ('gallery_images', 'videos_json')
    `;
    const columns = new Set(colRows.map((row) => String((row as { column_name: string }).column_name)));
    const rows =
      columns.has("gallery_images") && columns.has("videos_json")
        ? await sql`
            DELETE FROM vehicles WHERE id = ${id}
            RETURNING image_url, gallery_images, videos_json
          `
        : await sql`DELETE FROM vehicles WHERE id = ${id} RETURNING image_url`;
    const deleted = rows[0] as
      | {
          image_url: string | null;
          gallery_images?: string[] | null;
          videos_json?: VehicleVideoItem[] | string | null;
        }
      | undefined;
    if (!deleted) return { ok: false, message: "Kendaraan tidak ditemukan." };
    const mediaUrls = new Set([
      ...(deleted.image_url ? [deleted.image_url] : []),
      ...(Array.isArray(deleted.gallery_images) ? deleted.gallery_images : []),
    ]);
    let videos: VehicleVideoItem[] = [];
    if (Array.isArray(deleted.videos_json)) {
      videos = deleted.videos_json;
    } else if (typeof deleted.videos_json === "string") {
      try {
        const parsed: unknown = JSON.parse(deleted.videos_json);
        if (Array.isArray(parsed)) videos = parsed as VehicleVideoItem[];
      } catch {
        videos = [];
      }
    }
    for (const video of videos) {
      if (video.url) mediaUrls.add(video.url);
    }
    let mediaCleanupFailed = false;
    try {
      await Promise.all([...mediaUrls].map((url) => deleteManagedUpload(url)));
    } catch (error) {
      mediaCleanupFailed = true;
      console.error("Vehicle media cleanup failed after database deletion.", error);
    }
    revalidatePublicAndAdmin("/admin/catalog");
    return {
      ok: true,
      message: mediaCleanupFailed
        ? "Kendaraan berhasil dihapus, tetapi sebagian file media gagal dibersihkan."
        : "Kendaraan berhasil dihapus.",
    };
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
  if (!isDirectMediaUrl(imageCheck.value, "image")) {
    return { ok: false, message: "Gambar galeri harus berupa URL langsung ke JPG, PNG, atau WebP." };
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

      const updatedRows = await sql`
        UPDATE gallery_items
        SET title = ${title},
            image_url = ${imageCheck.value},
            alt_text = ${altText},
            is_published = ${isPublished},
            sort_order = ${sortOrder},
            updated_at = NOW()
        WHERE id = ${payload.id}
        RETURNING image_url
      `;
      if (String((updatedRows[0] as { image_url?: string } | undefined)?.image_url) !== imageCheck.value) {
        throw new Error("The gallery image URL was not persisted.");
      }

      let cleanupFailed = false;
      if (prev.image_url !== imageCheck.value) {
        try {
          await deleteManagedUpload(prev.image_url);
        } catch (error) {
          cleanupFailed = true;
          console.error("Old gallery media cleanup failed after database update.", error);
        }
      }
      revalidatePublicAndAdmin("/admin/gallery");
      return {
        ok: true,
        message: cleanupFailed
          ? "Foto galeri tersimpan, tetapi file gambar lama gagal dibersihkan."
          : "Foto galeri berhasil diperbarui.",
      };
    }

    const insertedRows = await sql`
      INSERT INTO gallery_items (title, image_url, alt_text, is_published, sort_order)
      VALUES (${title}, ${imageCheck.value}, ${altText}, ${isPublished}, ${sortOrder})
      RETURNING image_url
    `;
    if (String((insertedRows[0] as { image_url?: string } | undefined)?.image_url) !== imageCheck.value) {
      throw new Error("The gallery image URL was not persisted.");
    }
    revalidatePublicAndAdmin("/admin/gallery");
    return { ok: true, message: "Foto galeri berhasil ditambahkan." };
  } catch (error) {
    console.error("Gallery image database save failed.", error);
    return {
      ok: false,
      message: "Foto sudah diunggah, tetapi gagal disimpan ke database. Periksa koneksi database lalu coba lagi.",
    };
  }
}

export async function saveGalleryItemsAction(payload: {
  images: string[];
  title?: string;
  altText?: string;
  isPublished: boolean;
  sortOrder?: number | string;
}): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;
  if (!Array.isArray(payload.images) || payload.images.length === 0) {
    return { ok: false, message: "Pilih setidaknya satu gambar galeri." };
  }
  if (typeof payload.isPublished !== "boolean") {
    return { ok: false, message: "Status publikasi galeri tidak valid." };
  }

  const imageUrls: string[] = [];
  for (const imageUrl of payload.images) {
    const imageCheck = optionalMediaUrl(imageUrl);
    if (imageCheck.error || !imageCheck.value || !isDirectMediaUrl(imageCheck.value, "image")) {
      return {
        ok: false,
        message: imageCheck.error ?? "Setiap gambar harus berupa URL langsung ke JPG, PNG, atau WebP.",
      };
    }
    imageUrls.push(imageCheck.value);
  }

  const title = optionalText(payload.title, 160);
  const altText = optionalText(payload.altText, 250);
  const sortOrder = parseSortOrder(payload.sortOrder);
  const sortOrders = imageUrls.map((_, index) => sortOrder + index);

  try {
    const sql = getSql();
    const savedRows = await sql`
      INSERT INTO gallery_items (title, image_url, alt_text, is_published, sort_order)
      SELECT ${title}, uploaded.image_url, ${altText}, ${payload.isPublished}, uploaded.sort_order
      FROM unnest(${imageUrls}::text[], ${sortOrders}::int[])
        AS uploaded(image_url, sort_order)
      RETURNING image_url
    `;
    if (
      savedRows.length !== imageUrls.length ||
      savedRows.some((row) => !imageUrls.includes(String((row as { image_url: string }).image_url)))
    ) {
      throw new Error("Not every gallery image URL was persisted.");
    }
    revalidatePublicAndAdmin("/admin/gallery");
    return {
      ok: true,
      message: `${savedRows.length} foto galeri berhasil disimpan sebagai item terpisah.`,
    };
  } catch (error) {
    console.error("Gallery image batch database save failed.", error);
    return {
      ok: false,
      message: "Gambar sudah diunggah, tetapi gagal disimpan ke database. Periksa koneksi database lalu coba lagi.",
    };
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

export async function updateTestimonialModerationAction(
  id: string,
  status: "approved" | "rejected"
): Promise<ActionResult> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return UNAUTHORIZED;
  if (!isValidUuid(id)) return { ok: false, message: "ID ulasan tidak valid." };
  if (status !== "approved" && status !== "rejected") {
    return { ok: false, message: "Status moderasi ulasan tidak valid." };
  }

  try {
    const sql = getSql();
    const updatedRows = await sql`
      UPDATE testimonials
      SET moderation_status = ${status},
          is_published = ${status === "approved"},
          updated_at = NOW()
      WHERE id = ${id}
      RETURNING id
    `;
    if (updatedRows.length === 0) return { ok: false, message: "Ulasan tidak ditemukan." };
    revalidatePublicAndAdmin("/admin/testimonials");
    return {
      ok: true,
      message: status === "approved" ? "Ulasan disetujui dan ditampilkan." : "Ulasan ditolak.",
    };
  } catch (error) {
    console.error("Customer review moderation failed.", error);
    return {
      ok: false,
      message: "Gagal memperbarui status ulasan. Pastikan migrasi database 003 sudah dijalankan.",
    };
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

  if (payload.mediaType !== "image" && payload.mediaType !== "video") {
    return { ok: false, message: "Jenis media slide tidak valid." };
  }
  const mediaType = payload.mediaType;
  if (!isDirectMediaUrl(urlCheck.value, mediaType)) {
    return {
      ok: false,
      message: mediaType === "image"
        ? "URL gambar harus mengarah langsung ke file JPG, PNG, atau WebP."
        : "URL video harus mengarah langsung ke file MP4, WebM, atau MOV.",
    };
  }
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
