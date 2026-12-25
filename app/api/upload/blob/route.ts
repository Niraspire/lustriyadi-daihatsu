import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth-guard";
import { deleteBlobIfManaged, isAllowedFolder, isBlobConfigured } from "@/lib/blob";
import { MAX_UPLOAD_BYTES, MAX_VIDEO_UPLOAD_BYTES } from "@/lib/types";
import { detectImageMime, detectVideoMime, isBlobStorageUrl } from "@/lib/validation";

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

        let payload: { kind?: unknown } | null = null;
        try {
          payload = clientPayload ? JSON.parse(clientPayload) as { kind?: unknown } : null;
        } catch {
          throw new Error("Jenis media unggahan tidak valid.");
        }
        if (payload?.kind !== "image" && payload?.kind !== "video") {
          throw new Error("Jenis media unggahan tidak valid.");
        }
        const kind = payload.kind;
        const extensions = kind === "video" ? /\.(mp4|webm|mov)$/i : /\.(jpg|jpeg|png|webp)$/i;
        if (!new RegExp(`^${firstSegment}/[a-zA-Z0-9_-]+${extensions.source}$`, "i").test(pathname)) {
          throw new Error("Path media unggahan tidak valid.");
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
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        let payload: { adminId?: unknown; folder?: unknown; kind?: unknown };
        try {
          payload = JSON.parse(tokenPayload ?? "") as typeof payload;
        } catch {
          await deleteBlobIfManaged(blob.url);
          throw new Error("Metadata unggahan tidak valid.");
        }

        const isVideo = payload.kind === "video";
        const folder = typeof payload.folder === "string" ? payload.folder : "";
        const expectedPath = new RegExp(
          `^/${folder}/[a-zA-Z0-9_-]+\\.${isVideo ? "(mp4|webm|mov)" : "(jpg|jpeg|png|webp)"}$`,
          "i"
        );
        if (
          typeof payload.adminId !== "string" ||
          !isAllowedFolder(folder) ||
          !isBlobStorageUrl(blob.url) ||
          !expectedPath.test(new URL(blob.url).pathname)
        ) {
          await deleteBlobIfManaged(blob.url);
          throw new Error("Path atau metadata media tidak cocok.");
        }

        const response = await fetch(blob.url, { redirect: "error" });
        if (!response.ok) {
          await deleteBlobIfManaged(blob.url);
          throw new Error("Media hasil unggahan tidak dapat divalidasi.");
        }
        const bytes = new Uint8Array(await response.arrayBuffer());
        const detectedType = isVideo ? detectVideoMime(bytes) : detectImageMime(bytes);
        const allowedTypes = isVideo ? ALLOWED_VIDEO_TYPES : ALLOWED_IMAGE_TYPES;
        const maxSize = isVideo ? MAX_VIDEO_UPLOAD_BYTES : MAX_UPLOAD_BYTES;
        if (
          bytes.length > maxSize ||
          !detectedType ||
          !allowedTypes.includes(detectedType) ||
          blob.contentType !== detectedType
        ) {
          await deleteBlobIfManaged(blob.url);
          throw new Error("Isi file hasil unggahan tidak cocok dengan format media yang diizinkan.");
        }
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
