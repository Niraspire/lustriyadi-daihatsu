import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth-guard";
import { isAllowedFolder, isBlobConfigured, uploadImageBlob } from "@/lib/blob";
import { MAX_UPLOAD_BYTES } from "@/lib/types";
import { detectImageMime } from "@/lib/validation";

const ALLOWED_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 401 });
  }

  if (!isBlobConfigured()) {
    return NextResponse.json(
      { error: "Vercel Blob belum dikonfigurasi (BLOB_READ_WRITE_TOKEN)." },
      { status: 503 }
    );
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

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Ukuran gambar maksimal 4 MB." },
      { status: 413 }
    );
  }

  if (!ALLOWED_MIMES.has(file.type)) {
    return NextResponse.json(
      { error: "Format yang didukung hanya JPEG, PNG, atau WebP." },
      { status: 415 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detectedMime = detectImageMime(bytes);
  if (!detectedMime) {
    return NextResponse.json(
      { error: "Isi file tidak cocok dengan format gambar JPEG, PNG, atau WebP." },
      { status: 415 }
    );
  }

  try {
    const url = await uploadImageBlob(folder, bytes, detectedMime);
    return NextResponse.json({ url });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengunggah gambar ke penyimpanan." },
      { status: 500 }
    );
  }
}
