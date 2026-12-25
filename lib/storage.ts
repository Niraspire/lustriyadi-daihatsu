import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { isLocalUploadPath } from "@/lib/validation";
import { deleteBlobIfManaged } from "@/lib/blob";

export type UploadFolder = "vehicles" | "promotions" | "gallery" | "hero" | "settings";

const ALLOWED_FOLDERS = new Set<UploadFolder>([
  "vehicles",
  "promotions",
  "gallery",
  "hero",
  "settings",
]);

type UploadMime =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "video/mp4"
  | "video/webm"
  | "video/quicktime";

const EXT_MAP: Record<UploadMime, string> = {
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

export async function saveUploadedImage(
  folder: UploadFolder,
  bytes: Uint8Array,
  mimeType: "image/jpeg" | "image/png" | "image/webp"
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

export async function saveUploadedMedia(
  folder: UploadFolder,
  bytes: Uint8Array,
  mimeType: UploadMime
): Promise<string> {
  const filename = `${crypto.randomUUID()}.${EXT_MAP[mimeType]}`;
  const fullPath = resolveSafeUploadPath(folder, filename);
  if (!fullPath) throw new Error("Lokasi penyimpanan upload tidak valid.");
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, Buffer.from(bytes));
  return `/uploads/${folder}/${filename}`;
}

async function isUploadReferencedInDb(url: string): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  try {
    const sql = getSql();
    const rows = await sql`
      SELECT (
        (SELECT COUNT(*) FROM vehicles WHERE image_url = ${url}) +
        (SELECT COUNT(*) FROM promotions WHERE poster_url = ${url}) +
        (SELECT COUNT(*) FROM gallery_items WHERE image_url = ${url}) +
        (SELECT COUNT(*) FROM hero_slides WHERE media_url = ${url})
      )::int AS ref_count
    `;
    let count = Number((rows[0] as { ref_count: number } | undefined)?.ref_count ?? 0);
    const columns = await sql`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'vehicles'
        AND column_name IN ('gallery_images', 'videos_json')
    `;
    const names = new Set(columns.map((row) => String((row as { column_name: string }).column_name)));
    if (names.has("gallery_images")) {
      const galleryRows = await sql`
        SELECT COUNT(*)::int AS ref_count FROM vehicles
        WHERE ${url} = ANY(COALESCE(gallery_images, ARRAY[]::text[]))
      `;
      count += Number((galleryRows[0] as { ref_count: number } | undefined)?.ref_count ?? 0);
    }
    if (names.has("videos_json")) {
      const videoRows = await sql`
        SELECT COUNT(*)::int AS ref_count
        FROM vehicles v
        WHERE EXISTS (
          SELECT 1
          FROM jsonb_array_elements(
            CASE WHEN jsonb_typeof(v.videos_json) = 'array'
              THEN v.videos_json ELSE '[]'::jsonb END
          ) AS media
          WHERE media->>'url' = ${url}
        )
      `;
      count += Number((videoRows[0] as { ref_count: number } | undefined)?.ref_count ?? 0);
    }
    return count > 0;
  } catch {
    // If DB check fails, err on the side of caution and do not unlink.
    return true;
  }
}

export async function deleteManagedUpload(url: string | null | undefined): Promise<void> {
  if (!url || (!isLocalUploadPath(url) && !/^https:\/\//i.test(url))) {
    return;
  }
  const stillReferenced = await isUploadReferencedInDb(url);
  if (stillReferenced) return;

  if (/^https:\/\//i.test(url)) {
    await deleteBlobIfManaged(url);
    return;
  }

  const match = url.match(/^\/uploads\/([a-z]+)\/([a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp|mp4|webm|mov))$/i);
  if (!match || !isAllowedFolder(match[1])) return;
  const fullPath = resolveSafeUploadPath(match[1], match[2]);
  if (!fullPath) return;
  try { await fs.unlink(fullPath); } catch { /* Missing local files are already cleaned up. */ }
}
