import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAuthenticatedAdmin } from "@/lib/auth-guard";
import { isDatabaseConfigured } from "@/lib/db";

export const metadata: Metadata = {
  title: "Login Admin",
  robots: { index: false, follow: false },
};

async function LoginContent() {
  await connection();
  const existing = await getAuthenticatedAdmin();
  if (existing) {
    redirect("/admin");
  }
  const configured = isDatabaseConfigured() && Boolean(process.env.AUTH_SECRET);
  return <LoginForm configured={configured} />;
}

export default function AdminLoginPage() {
  return (
    <main className="flex-1 min-h-screen bg-light-surface flex items-center justify-center p-4">
      <Suspense
        fallback={
          <div className="w-full max-w-sm h-72 bg-light-surface-container-lowest border border-light-outline-variant rounded-md" />
        }
      >
        <LoginContent />
      </Suspense>
    </main>
  );
}
