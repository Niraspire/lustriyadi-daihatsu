import { AdminUsersManager } from "@/components/admin/AdminUsersManager";
import { requireAdminPage } from "@/lib/auth-guard";
import { getAdminUsers } from "@/lib/queries";
import { redirect } from "next/navigation";

export const instant = false;

export default async function AdminUsersPage() {
  const currentAdmin = await requireAdminPage();
  if (currentAdmin.role !== "superadmin") redirect("/admin");
  const admins = await getAdminUsers();
  return (
    <AdminUsersManager
      admins={admins}
      currentAdminId={currentAdmin.id}
      currentAdminRole={currentAdmin.role}
    />
  );
}
