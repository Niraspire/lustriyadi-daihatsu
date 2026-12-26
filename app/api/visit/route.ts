import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth-guard";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { getJakartaDateString } from "@/lib/validation";

// Public landing page aggregate page views only. Never accepts a client path,
// so /admin, /api, and arbitrary routes cannot be counted through this endpoint.
const TRACKED_PAGE_PATH = "/";
const THROTTLE_WINDOW_MS = 3_000;

function isSameOrigin(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return false;
  }

  const origin = request.headers.get("origin");
  if (!origin) return true;

  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ??
    request.headers.get("host");
  if (!host) return false;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function getThrottleCookie(request: Request): number {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const match = cookieHeader.match(/(?:^|;\s*)pv_throttle=(\d+)/);
  const value = Number(match?.[1] ?? 0);
  return Number.isFinite(value) ? value : 0;
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  if (await getAuthenticatedAdmin()) {
    return NextResponse.json({ ok: true, counted: false });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: false }, { status: 200 });
  }

  const now = Date.now();
  const lastCountedAt = getThrottleCookie(request);
  if (lastCountedAt > 0 && now - lastCountedAt < THROTTLE_WINDOW_MS) {
    return NextResponse.json({ ok: true, counted: false });
  }

  const today = getJakartaDateString();

  try {
    const sql = getSql();
    await sql`
      INSERT INTO daily_page_views (visit_date, page_path, page_views)
      VALUES (${today}::date, ${TRACKED_PAGE_PATH}, 1)
      ON CONFLICT (visit_date, page_path)
      DO UPDATE SET
        page_views = daily_page_views.page_views + 1,
        updated_at = NOW()
    `;

    const response = NextResponse.json({ ok: true, counted: true });
    // Short-lived, non-identifying debounce timestamp. No IP or visitor ID is stored.
    response.cookies.set("pv_throttle", String(now), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 5,
    });
    return response;
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
