import { NextResponse } from "next/server";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { cleanText, parseRating } from "@/lib/validation";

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
      { ok: false, error: "Layanan ulasan belum terhubung ke database." },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Data ulasan tidak valid." }, { status: 400 });
  }

  if (typeof body.website === "string" && body.website.trim()) {
    return NextResponse.json({ ok: true });
  }

  const customerName = cleanText(body.customerName, 120);
  const content = cleanText(body.content, 1500);
  const rating = parseRating(body.rating);
  if (customerName.length < 2) {
    return NextResponse.json({ ok: false, error: "Nama minimal 2 karakter." }, { status: 400 });
  }
  if (rating === null) {
    return NextResponse.json({ ok: false, error: "Pilih rating 1 sampai 5 bintang." }, { status: 400 });
  }
  if (content.length < 5) {
    return NextResponse.json({ ok: false, error: "Komentar ulasan minimal 5 karakter." }, { status: 400 });
  }

  const clientKey =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  if (now - (recentSubmissions.get(clientKey) ?? 0) < 15_000) {
    return NextResponse.json(
      { ok: false, error: "Mohon tunggu beberapa detik sebelum mengirim ulasan lagi." },
      { status: 429 }
    );
  }
  if (recentSubmissions.size > 500) recentSubmissions.clear();

  try {
    const sql = getSql();
    const columns = await sql`
      SELECT COUNT(*) FILTER (WHERE column_name = 'rating')::int AS rating,
             COUNT(*) FILTER (WHERE column_name = 'moderation_status')::int AS moderation_status
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'testimonials'
    `;
    const schema = columns[0] as { rating: number; moderation_status: number } | undefined;
    if (!schema || Number(schema.rating) === 0 || Number(schema.moderation_status) === 0) {
      return NextResponse.json(
        { ok: false, error: "Fitur ulasan belum aktif. Jalankan migrasi database 003 terlebih dahulu." },
        { status: 503 }
      );
    }

    await sql`
      INSERT INTO testimonials (customer_name, content, rating, moderation_status, is_published)
      VALUES (${customerName}, ${content}, ${rating}, 'pending', FALSE)
    `;
    recentSubmissions.set(clientKey, now);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Customer review submission failed.", error);
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan ulasan. Silakan coba lagi beberapa saat." },
      { status: 500 }
    );
  }
}
