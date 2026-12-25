import { PromoManager } from "@/components/admin/PromoManager";
import { requireAdminPage } from "@/lib/auth-guard";
import { getAdminPromotions } from "@/lib/queries";

export const instant = false;

export default async function AdminPromoPage() {
  await requireAdminPage();
  const promotions = await getAdminPromotions();
  return <PromoManager promotions={promotions} />;
}
