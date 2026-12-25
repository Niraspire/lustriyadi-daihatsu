import { CatalogManager } from "@/components/admin/CatalogManager";
import { requireAdminPage } from "@/lib/auth-guard";
import { getAdminVehicles } from "@/lib/queries";

export const instant = false;

export default async function AdminCatalogPage() {
  await requireAdminPage();
  const vehicles = await getAdminVehicles();
  return <CatalogManager vehicles={vehicles} />;
}
