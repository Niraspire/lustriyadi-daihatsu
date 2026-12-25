import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { deleteBlobIfManaged, type ManagedMediaMime } from "@/lib/blob";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { isBlobStorageUrl, isLocalUploadPath } from "@/lib/validation";

export type UploadFolder = "vehicles" | "promotions" | "gallery" | "hero" | "settings";

const ALLOWED_FOLDERS = new Set<UploadFolder>([
  "vehicles",
  "promotions",
  "gallery",
  "hero",
  "settings",
]);

const EXT_MAP: Record<ManagedMediaMime, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

const FILENAME_RE = /^[a-f0-9-]+\.(jpg|jpeg|png|webp|mp4|webm|mov)$/i;

export function getUploadBaseDir(): string {
  const custom = process.env.UPLOAD_DIR?.trim();
  if (custom) {
    return path.resolve(custom);
  }
  return path.join(process.cwd(), "public", "uploads");
}

export function isAllowedFolder(value: string): value is UploadFolder {
  return ALLOWED_FOLDERS.has(value as UploadFolder);
}

export function isValidUploadFilename(filename: string): boolean {
  return FILENAME_RE.test(filename);
}

export function resolveSafeUploadPath(folder: UploadFolder, filename: string): string | null {
  if (!isAllowedFolder(folder) || !isValidUploadFilename(filename)) {
    return null;
  }
  const baseDir = getUploadBaseDir();
  const folderDir = path.resolve(baseDir, folder);
  const fullPath = path.resolve(folderDir, filename);
  if (!fullPath.startsWith(folderDir + path.sep)) {
    return null;
  }
  return fullPath;
}

export async function saveUploadedMedia(
  folder: UploadFolder,
  bytes: Uint8Array,
  mimeType: ManagedMediaMime
): Promise<string> {
  const ext = EXT_MAP[mimeType];
  const filename = `${crypto.randomUUID()}.${ext}`;
  const fullPath = resolveSafeUploadPath(folder, filename);
  if (!fullPath) {
    throw new Error("Lokasi penyimpanan upload tidak valid.");
  }

  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, Buffer.from(bytes));
  return `/uploads/${folder}/${filename}`;
}

export async function saveUploadedImage(
  folder: UploadFolder,
  bytes: Uint8Array,
  mimeType: "image/jpeg" | "image/png" | "image/webp"
): Promise<string> {
  return saveUploadedMedia(folder, bytes, mimeType);
}

async function isUploadReferencedInDb(url: string): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  try {
    const sql = getSql();
    const colRows = await sql`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'vehicles'
        AND column_name IN ('gallery_images', 'videos_json')
    `;
    const cols = new Set(colRows.map((r) => String((r as { column_name: string }).column_name)));
    const hasGalleryCol = cols.has("gallery_images");
    const hasVideosCol = cols.has("videos_json");

    const rows =
      hasGalleryCol && hasVideosCol
        ? await sql`
            SELECT (
              (SELECT COUNT(*) FROM vehicles WHERE image_url = ${url}
                OR ${url} = ANY(COALESCE(gallery_images, ARRAY[]::text[]))
                OR COALESCE(videos_json::text, '') LIKE ${"%" + url + "%"}) +
              (SELECT COUNT(*) FROM promotions WHERE poster_url = ${url}) +
              (SELECT COUNT(*) FROM gallery_items WHERE image_url = ${url}) +
              (SELECT COUNT(*) FROM hero_slides WHERE media_url = ${url})
            )::int AS ref_count
          `
        : hasGalleryCol
          ? await sql`
              SELECT (
                (SELECT COUNT(*) FROM vehicles WHERE image_url = ${url}
                  OR ${url} = ANY(COALESCE(gallery_images, ARRAY[]::text[]))) +
                (SELECT COUNT(*) FROM promotions WHERE poster_url = ${url}) +
                (SELECT COUNT(*) FROM gallery_items WHERE image_url = ${url}) +
                (SELECT COUNT(*) FROM hero_slides WHERE media_url = ${url})
              )::int AS ref_count
            `
          : await sql`
              SELECT (
                (SELECT COUNT(*) FROM vehicles WHERE image_url = ${url}) +
                (SELECT COUNT(*) FROM promotions WHERE poster_url = ${url}) +
                (SELECT COUNT(*) FROM gallery_items WHERE image_url = ${url}) +
                (SELECT COUNT(*) FROM hero_slides WHERE media_url = ${url})
              )::int AS ref_count
            `;
    const count = Number((rows[0] as { ref_count: number } | undefined)?.ref_count ?? 0);
    return count > 0;
  } catch {
    // Jika cek DB gagal, jangan hapus file untuk mencegah kehilangan media aktif.
    return true;
  }
}

export async function deleteManagedUpload(url: string | null | undefined): Promise<void> {
  if (!url) return;
  const targetUrl: string = url;

  if (isBlobStorageUrl(url)) {
    const stillReferenced = await isUploadReferencedInDb(targetUrl);
    if (stillReferenced) return;
    await deleteBlobIfManaged(targetUrl);
    return;
  }

  if (!isLocalUploadPath(targetUrl)) {
    return;
  }
  const match = targetUrl.match(
    /^\/uploads\/([a-z]+)\/([a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp|mp4|webm|mov))$/i
  );
  if (!match) return;

  const folder = match[1];
  const filename = match[2];
  if (!isAllowedFolder(folder)) return;

  const stillReferenced = await isUploadReferencedInDb(url);
  if (stillReferenced) return;

  const fullPath = resolveSafeUploadPath(folder, filename);
  if (!fullPath) return;

  try {
    await fs.unlink(fullPath);
  } catch {
    // Abaikan file lokal yang sudah tidak ada.
  }
}
