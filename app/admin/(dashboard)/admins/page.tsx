import { AdminUsersManager } from "@/components/admin/AdminUsersManager";
import { requireAdminPage } from "@/lib/auth-guard";
import { getAdminUsers } from "@/lib/queries";

export const instant = false;

export default async function AdminUsersPage() {
  const currentAdmin = await requireAdminPage();
  const admins = await getAdminUsers();
  return (
    <AdminUsersManager
      admins={admins}
      currentAdminId={currentAdmin.id}
      currentAdminRole={currentAdmin.role}
    />
  );
}
