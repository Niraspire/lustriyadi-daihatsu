import { SettingsManager } from "@/components/admin/SettingsManager";
import { requireAdminPage } from "@/lib/auth-guard";
import { getAdminSettings } from "@/lib/queries";

export const instant = false;

export default async function AdminSettingsPage() {
  await requireAdminPage();
  const settings = await getAdminSettings();
  return <SettingsManager initial={settings} />;
}
