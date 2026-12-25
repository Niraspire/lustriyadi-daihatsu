import "server-only";
import { del, put } from "@vercel/blob";
import { isBlobStorageUrl } from "@/lib/validation";

export type UploadFolder = "vehicles" | "promotions" | "gallery" | "hero" | "settings";

const ALLOWED_FOLDERS = new Set<UploadFolder>([
  "vehicles",
  "promotions",
  "gallery",
  "hero",
  "settings",
]);

export type ManagedImageMime = "image/jpeg" | "image/png" | "image/webp";
export type ManagedVideoMime = "video/mp4" | "video/webm" | "video/quicktime";
export type ManagedMediaMime = ManagedImageMime | ManagedVideoMime;

const EXT_MAP: Record<ManagedMediaMime, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

export function isBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

export function isAllowedFolder(value: string): value is UploadFolder {
  return ALLOWED_FOLDERS.has(value as UploadFolder);
}

export async function uploadImageBlob(
  folder: UploadFolder,
  bytes: Uint8Array,
  mimeType: ManagedImageMime
): Promise<string> {
  return uploadMediaBlob(folder, bytes, mimeType);
}

export async function uploadMediaBlob(
  folder: UploadFolder,
  bytes: Uint8Array,
  mimeType: ManagedMediaMime
): Promise<string> {
  if (!isBlobConfigured()) {
    throw new Error("BLOB_READ_WRITE_TOKEN belum dikonfigurasi.");
  }
  if (!isAllowedFolder(folder)) throw new Error("Folder unggahan tidak diizinkan.");

  const ext = EXT_MAP[mimeType];
  const pathname = `${folder}/${crypto.randomUUID()}.${ext}`;
  const result = await put(pathname, Buffer.from(bytes), {
    access: "public",
    contentType: mimeType,
    addRandomSuffix: true,
  });
  return result.url;
}

export async function deleteBlobIfManaged(url: string | null | undefined): Promise<void> {
  if (!isBlobConfigured() || !isBlobStorageUrl(url)) {
    return;
  }
  const pathname = new URL(url).pathname;
  if (!/^\/(vehicles|promotions|gallery|hero|settings)\/[a-zA-Z0-9._-]+$/.test(pathname)) return;
  try {
    await del(url);
  } catch (error) {
    console.error("Failed to remove managed Vercel Blob upload.", error);
  }
}
