import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getSql, isDatabaseConfigured } from "@/lib/db";

export interface AuthenticatedAdmin {
  id: string;
  username: string;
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

  try {
    const sql = getSql();
    const rows = await sql`
      SELECT id, username
      FROM admin_users
      WHERE id = ${id} AND is_active = TRUE
      LIMIT 1
    `;
    const row = rows[0] as { id: string; username: string } | undefined;
    if (!row) return null;
    return { id: row.id, username: row.username };
  } catch {
    return null;
  }
}

export async function requireAdminPage(): Promise<AuthenticatedAdmin> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}
