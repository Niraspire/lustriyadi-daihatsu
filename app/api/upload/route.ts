import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth-guard";
import { isAllowedFolder, saveUploadedMedia } from "@/lib/storage";
import { isBlobConfigured, uploadMediaBlob } from "@/lib/blob";
import { MAX_UPLOAD_BYTES, MAX_VIDEO_UPLOAD_BYTES } from "@/lib/types";
import { detectImageMime, detectVideoMime } from "@/lib/validation";

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_VIDEO_MIMES = new Set(["video/mp4", "video/webm", "video/quicktime"]);

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Format unggahan tidak valid." }, { status: 400 });
  }

  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "gallery").trim();

  if (!isAllowedFolder(folder)) {
    return NextResponse.json({ error: "Folder tujuan tidak valid." }, { status: 400 });
  }

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Pilih file gambar terlebih dahulu." }, { status: 400 });
  }

  const isImage = ALLOWED_IMAGE_MIMES.has(file.type);
  const isVideo = ALLOWED_VIDEO_MIMES.has(file.type);
  const maximumSize = isVideo ? MAX_VIDEO_UPLOAD_BYTES : MAX_UPLOAD_BYTES;
  if (!isImage && !isVideo) {
    return NextResponse.json(
      { error: "Format gambar JPEG/PNG/WebP atau video MP4/WebM/MOV yang didukung." },
      { status: 415 }
    );
  }
  if (file.size > maximumSize) {
    return NextResponse.json(
      { error: isVideo ? "Ukuran video maksimal 50 MB." : "Ukuran gambar maksimal 4 MB." },
      { status: 413 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detectedMime = isImage ? detectImageMime(bytes) : detectVideoMime(bytes);
  if (!detectedMime || detectedMime !== file.type) {
    return NextResponse.json(
      { error: "Isi file tidak cocok dengan format media yang dikirim." },
      { status: 415 }
    );
  }

  if (process.env.NODE_ENV === "production" && !isBlobConfigured()) {
    return NextResponse.json(
      { error: "Vercel Blob belum dikonfigurasi untuk penyimpanan production." },
      { status: 503 }
    );
  }

  try {
    const url = isBlobConfigured()
      ? await uploadMediaBlob(folder, bytes, detectedMime)
      : await saveUploadedMedia(folder, bytes, detectedMime);
    return NextResponse.json({
      url,
      mimeType: detectedMime,
      storage: isBlobConfigured() ? "vercel-blob" : "local",
    });
  } catch (error) {
    console.error("Media upload failed.", error);
    return NextResponse.json(
      { error: "Gagal menyimpan media ke penyimpanan." },
      { status: 503 }
    );
  }
}
