import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth-guard";
import { isBlobConfigured, uploadMediaBlob, type ManagedMediaMime } from "@/lib/blob";
import { isAllowedFolder, saveUploadedMedia } from "@/lib/storage";
import { MAX_UPLOAD_BYTES } from "@/lib/types";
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
    return NextResponse.json({ error: "Pilih file media terlebih dahulu." }, { status: 400 });
  }

  const isImageMime = ALLOWED_IMAGE_MIMES.has(file.type);
  const isVideoMime = ALLOWED_VIDEO_MIMES.has(file.type);

  if (!isImageMime && !isVideoMime) {
    return NextResponse.json(
      { error: "Format yang didukung: gambar (JPEG, PNG, WebP) atau video (MP4, WebM, MOV)." },
      { status: 415 }
    );
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      {
        error: isVideoMime
          ? "Video di atas 4 MB harus diunggah langsung melalui Vercel Blob."
          : "Ukuran gambar maksimal 4 MB.",
      },
      { status: 413 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  let detectedMime: ManagedMediaMime | null = null;

  if (isImageMime) {
    detectedMime = detectImageMime(bytes);
    if (!detectedMime) {
      return NextResponse.json(
        { error: "Isi file tidak cocok dengan format gambar JPEG, PNG, atau WebP." },
        { status: 415 }
      );
    }
  } else {
    detectedMime = detectVideoMime(bytes);
    if (!detectedMime) {
      return NextResponse.json(
        { error: "Isi file tidak cocok dengan format video MP4, WebM, atau MOV." },
        { status: 415 }
      );
    }
  }

  try {
    if (isBlobConfigured()) {
      const url = await uploadMediaBlob(folder, bytes, detectedMime);
      return NextResponse.json({ url, mimeType: detectedMime, storage: "vercel-blob" });
    }

    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { error: "Penyimpanan Vercel Blob belum dikonfigurasi pada server." },
        { status: 503 }
      );
    }

    const url = await saveUploadedMedia(folder, bytes, detectedMime);
    return NextResponse.json({ url, mimeType: detectedMime, storage: "local" });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan media ke penyimpanan." },
      { status: 500 }
    );
  }
}
