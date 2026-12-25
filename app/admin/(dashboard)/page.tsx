import { OverviewClient } from "@/components/admin/OverviewClient";
import { requireAdminPage } from "@/lib/auth-guard";
import { getAdminOverviewData } from "@/lib/queries";
import { getJakartaDateString } from "@/lib/validation";

export const instant = false;

export default async function AdminOverviewPage() {
  const admin = await requireAdminPage();
  const data = await getAdminOverviewData();
  const currentMonthKey = getJakartaDateString().slice(0, 7);

  return (
    <OverviewClient
      username={admin.username}
      unitsSold={data.unitsSoldTotal}
      visits={data.visits}
      vehicles={data.vehicles}
      counts={data.counts}
      expiringSoon={data.expiringSoon}
      recentSuggestions={data.recentSuggestions}
      monthlySales={data.monthlySales}
      currentMonthKey={currentMonthKey}
    />
  );
}
