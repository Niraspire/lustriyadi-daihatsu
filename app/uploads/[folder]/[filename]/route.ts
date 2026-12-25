import fs from "node:fs/promises";
import { NextResponse } from "next/server";
import {
  isAllowedFolder,
  isValidUploadFilename,
  resolveSafeUploadPath,
} from "@/lib/storage";

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ folder: string; filename: string }> }
) {
  const { folder, filename } = await context.params;
  if (!isAllowedFolder(folder) || !isValidUploadFilename(filename)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const fullPath = resolveSafeUploadPath(folder, filename);
  if (!fullPath) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const data = await fs.readFile(fullPath);
    const ext = filename.split(".").pop()?.toLowerCase() ?? "";
    const contentType = MIME_BY_EXT[ext] ?? "application/octet-stream";
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
