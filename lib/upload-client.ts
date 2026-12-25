"use client";

import { upload } from "@vercel/blob/client";
import { MAX_UPLOAD_BYTES, MAX_VIDEO_UPLOAD_BYTES } from "@/lib/types";

export type UploadMediaFolder = "vehicles" | "promotions" | "gallery" | "hero" | "settings";
export type UploadMediaKind = "image" | "video";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/quicktime"]);

const EXT_FROM_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

let blobConfiguredCache: boolean | null = null;

async function isServerBlobConfigured(): Promise<boolean> {
  if (blobConfiguredCache !== null) return blobConfiguredCache;
  try {
    const res = await fetch("/api/upload/blob", { method: "GET" });
    if (!res.ok) return false;
    const data = (await res.json()) as { blobConfigured?: boolean };
    blobConfiguredCache = Boolean(data.blobConfigured);
    return blobConfiguredCache;
  } catch {
    return false;
  }
}

export function validateMediaFileClient(file: File, kind: UploadMediaKind): string | null {
  if (kind === "image") {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return "Format gambar yang didukung hanya JPEG, PNG, atau WebP.";
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return "Ukuran gambar maksimal 4 MB.";
    }
    return null;
  }

  if (!ALLOWED_VIDEO_TYPES.has(file.type)) {
    return "Format video yang didukung hanya MP4, WebM, atau MOV.";
  }
  if (file.size > MAX_VIDEO_UPLOAD_BYTES) {
    return "Ukuran video maksimal 50 MB.";
  }
  return null;
}

export async function uploadMediaFile(options: {
  file: File;
  folder: UploadMediaFolder;
  kind: UploadMediaKind;
  onProgress?: (percentage: number) => void;
}): Promise<{ url: string; mimeType: string; storage: "vercel-blob" | "local" }> {
  const { file, folder, kind, onProgress } = options;
  const validationError = validateMediaFileClient(file, kind);
  if (validationError) {
    throw new Error(validationError);
  }

  const blobReady = await isServerBlobConfigured();

  if (blobReady) {
    const ext = EXT_FROM_MIME[file.type] ?? (kind === "video" ? "mp4" : "jpg");
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
    const pathname = `${folder}/${safeName}`;

    const blob = await upload(pathname, file, {
      access: "public",
      handleUploadUrl: "/api/upload/blob",
      clientPayload: JSON.stringify({ kind }),
      multipart: kind === "video" && file.size > 5 * 1024 * 1024,
      onUploadProgress: onProgress
        ? ({ percentage }) => onProgress(Math.round(percentage))
        : undefined,
    });

    return {
      url: blob.url,
      mimeType: blob.contentType || file.type,
      storage: "vercel-blob",
    };
  }

  if (kind === "video" && file.size > MAX_UPLOAD_BYTES) {
    throw new Error(
      "Untuk mengunggah video di atas 4 MB, aktifkan Vercel Blob terlebih dahulu (BLOB_READ_WRITE_TOKEN)."
    );
  }

  onProgress?.(20);
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });
  const data = (await res.json().catch(() => ({}))) as {
    url?: string;
    mimeType?: string;
    storage?: "vercel-blob" | "local";
    error?: string;
  };

  if (!res.ok || !data.url) {
    throw new Error(data.error ?? "Gagal mengunggah file media.");
  }

  onProgress?.(100);
  return {
    url: data.url,
    mimeType: data.mimeType || file.type,
    storage: data.storage ?? "local",
  };
}
