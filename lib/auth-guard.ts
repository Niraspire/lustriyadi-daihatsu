import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { getSql, isDatabaseConfigured } from "@/lib/db";

export type AdminRole = "admin" | "superadmin";

export interface AuthenticatedAdmin {
  id: string;
  username: string;
  role: AdminRole;
}

export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  if (!isDatabaseConfigured() || !process.env.AUTH_SECRET) {
    return null;
  }

  let session;
  try {
    session = await auth();
  } catch {
    return null;
  }

  const id = session?.user?.id;
  if (!id) return null;

  const sessionRole = (session?.user as { role?: unknown } | undefined)?.role;
  if (sessionRole !== "admin" && sessionRole !== "superadmin") {
    return null;
  }

  try {
    const sql = getSql();
    const rows = await sql`
      SELECT id, username, role
      FROM admin_users
      WHERE id = ${id}
        AND is_active = TRUE
        AND role IN ('admin', 'superadmin')
      LIMIT 1
    `;
    const row = rows[0] as { id: string; username: string; role: AdminRole } | undefined;
    if (!row) return null;
    return { id: row.id, username: row.username, role: row.role };
  } catch {
    return null;
  }
}

export async function requireAdminPage(): Promise<AuthenticatedAdmin> {
  // Admin pages read the session and database per request; wait for the
  // incoming request before auth() so no random values are prerendered.
  await connection();
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}
