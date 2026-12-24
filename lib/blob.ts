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

const EXT_MAP: Record<"image/jpeg" | "image/png" | "image/webp", string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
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
  mimeType: "image/jpeg" | "image/png" | "image/webp"
): Promise<string> {
  if (!isBlobConfigured()) {
    throw new Error("BLOB_READ_WRITE_TOKEN belum dikonfigurasi.");
  }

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
  try {
    await del(url);
  } catch {
    // Do not fail a DB delete/update if an already-deleted blob cannot be removed.
  }
}
