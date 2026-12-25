import { SaranManager } from "@/components/admin/SaranManager";
import { requireAdminPage } from "@/lib/auth-guard";
import { getAdminSuggestions } from "@/lib/queries";

export const instant = false;

export default async function AdminSaranPage() {
  await requireAdminPage();
  const suggestions = await getAdminSuggestions();
  return <SaranManager suggestions={suggestions} />;
}
