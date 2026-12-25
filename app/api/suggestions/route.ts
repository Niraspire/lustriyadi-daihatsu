import { NextResponse } from "next/server";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { cleanText } from "@/lib/validation";

// Simple per-instance throttle (shortcut: in-memory map, upgrade to shared store under high load).
const recentSubmissions = new Map<string, number>();

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Asal permintaan tidak diizinkan." }, { status: 403 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Layanan belum terhubung ke database." },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Data tidak valid." }, { status: 400 });
  }

  // Honeypot silently accepts bots without storing anything.
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const senderName = cleanText(body.senderName, 120);
  const message = cleanText(body.message, 1500);

  if (senderName.length < 2) {
    return NextResponse.json({ ok: false, error: "Nama minimal 2 karakter." }, { status: 400 });
  }
  if (message.length < 5) {
    return NextResponse.json({ ok: false, error: "Saran minimal 5 karakter." }, { status: 400 });
  }

  const clientKey =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const lastAt = recentSubmissions.get(clientKey) ?? 0;
  const now = Date.now();
  if (now - lastAt < 15_000) {
    return NextResponse.json(
      { ok: false, error: "Mohon tunggu beberapa detik sebelum mengirim saran lagi." },
      { status: 429 }
    );
  }
  if (recentSubmissions.size > 500) {
    recentSubmissions.clear();
  }
  recentSubmissions.set(clientKey, now);

  try {
    const sql = getSql();
    await sql`
      INSERT INTO suggestions (sender_name, message, status)
      VALUES (${senderName}, ${message}, 'new')
    `;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan saran. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
