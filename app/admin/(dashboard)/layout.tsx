import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminPage } from "@/lib/auth-guard";
import { getAdminUnreadSuggestionsCount } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

// Admin pages read session and database data on every request.
export const instant = false;

async function AuthenticatedLayout({ children }: { children: ReactNode }) {
  await connection();
  const admin = await requireAdminPage();
  const unreadSuggestions = await getAdminUnreadSuggestionsCount();
  return (
    <AdminShell username={admin.username} unreadSuggestions={unreadSuggestions}>
      {children}
    </AdminShell>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-light-surface flex items-center justify-center text-[14px] text-light-on-surface-variant">
          Memuat panel admin...
        </div>
      }
    >
      <AuthenticatedLayout>{children}</AuthenticatedLayout>
    </Suspense>
  );
}
