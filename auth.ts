import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "@/auth.config";
import { getSql, isDatabaseConfigured } from "@/lib/db";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const USERNAME_RE = /^[a-z0-9._-]{2,50}$/;

let dummyHashPromise: Promise<string> | null = null;
function getDummyHash(): Promise<string> {
  if (!dummyHashPromise) {
    dummyHashPromise = bcrypt.hash(crypto.randomBytes(24).toString("hex"), 12);
  }
  return dummyHashPromise;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!isDatabaseConfigured()) {
          return null;
        }

        const rawUser =
          typeof credentials?.username === "string"
            ? credentials.username.trim().toLowerCase()
            : "";
        const rawPassword =
          typeof credentials?.password === "string" ? credentials.password : "";

        if (!USERNAME_RE.test(rawUser) || rawPassword.length < 1 || rawPassword.length > 200) {
          return null;
        }

        try {
          const sql = getSql();
          const rows = await sql`
            SELECT id, username, role, password_hash, is_active, failed_login_attempts, locked_until
            FROM admin_users
            WHERE username = ${rawUser}
            LIMIT 1
          `;

          const user = rows[0] as
            | {
                id: string;
                username: string;
                role: string;
                password_hash: string;
                is_active: boolean;
                failed_login_attempts: number;
                locked_until: string | null;
              }
            | undefined;

          if (
            !user ||
            !user.is_active ||
            (user.role !== "admin" && user.role !== "superadmin")
          ) {
            await bcrypt.compare(rawPassword, await getDummyHash());
            return null;
          }

          if (user.locked_until && new Date(user.locked_until).getTime() > Date.now()) {
            await bcrypt.compare(rawPassword, await getDummyHash());
            return null;
          }

          const matches = await bcrypt.compare(rawPassword, user.password_hash);
          if (!matches) {
            const nextAttempts = Number(user.failed_login_attempts ?? 0) + 1;
            if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
              await sql`
                UPDATE admin_users
                SET failed_login_attempts = ${nextAttempts},
                    locked_until = NOW() + (${LOCK_MINUTES} * INTERVAL '1 minute'),
                    updated_at = NOW()
                WHERE id = ${user.id}
              `;
            } else {
              await sql`
                UPDATE admin_users
                SET failed_login_attempts = ${nextAttempts},
                    updated_at = NOW()
                WHERE id = ${user.id}
              `;
            }
            return null;
          }

          await sql`
            UPDATE admin_users
            SET failed_login_attempts = 0,
                locked_until = NULL,
                last_login_at = NOW(),
                updated_at = NOW()
            WHERE id = ${user.id}
          `;

          return {
            id: user.id,
            name: user.username,
            role: user.role,
          };
        } catch {
          return null;
        }
      },
    }),
  ],
});
