import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth-guard";
import { isAllowedFolder, isBlobConfigured } from "@/lib/blob";
import { MAX_UPLOAD_BYTES, MAX_VIDEO_UPLOAD_BYTES } from "@/lib/types";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 401 });
  }
  return NextResponse.json({ blobConfigured: isBlobConfigured() });
}

export async function POST(request: Request) {
  if (!isBlobConfigured()) {
    return NextResponse.json(
      { error: "Penyimpanan Vercel Blob belum dikonfigurasi (BLOB_READ_WRITE_TOKEN)." },
      { status: 503 }
    );
  }

  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json({ error: "Permintaan unggahan tidak valid." }, { status: 400 });
  }

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const admin = await getAuthenticatedAdmin();
        if (!admin) {
          throw new Error("Sesi admin tidak valid atau sudah berakhir.");
        }

        const firstSegment = pathname.split("/")[0] ?? "";
        if (!isAllowedFolder(firstSegment)) {
          throw new Error("Folder tujuan unggahan tidak valid.");
        }

        let kind: "image" | "video" = "image";
        if (clientPayload) {
          try {
            const parsed = JSON.parse(clientPayload) as { kind?: unknown };
            if (parsed.kind === "video") kind = "video";
          } catch {
            // Abaikan payload tidak valid dan gunakan validasi gambar default.
          }
        }

        return {
          allowedContentTypes: kind === "video" ? ALLOWED_VIDEO_TYPES : ALLOWED_IMAGE_TYPES,
          maximumSizeInBytes: kind === "video" ? MAX_VIDEO_UPLOAD_BYTES : MAX_UPLOAD_BYTES,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({
            adminId: admin.id,
            folder: firstSegment,
            kind,
          }),
        };
      },
      onUploadCompleted: async () => {
        // URL dan metadata media disimpan atomik melalui server action saat admin menekan Simpan.
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (err) {
    const message =
      err instanceof Error && err.message
        ? err.message
        : "Gagal memproses token unggahan Vercel Blob.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
