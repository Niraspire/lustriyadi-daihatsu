import { NextResponse } from "next/server";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { getJakartaDateString } from "@/lib/validation";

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
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: false }, { status: 200 });
  }

  const today = getJakartaDateString();
  const cookieHeader = request.headers.get("cookie") ?? "";
  if (cookieHeader.includes(`visit_day=${today}`)) {
    return NextResponse.json({ ok: true, counted: false });
  }

  try {
    const sql = getSql();
    await sql`
      INSERT INTO daily_visits (visit_date, visit_count)
      VALUES (${today}::date, 1)
      ON CONFLICT (visit_date)
      DO UPDATE SET visit_count = daily_visits.visit_count + 1
    `;
    const response = NextResponse.json({ ok: true, counted: true });
    response.cookies.set("visit_day", today, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return response;
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
