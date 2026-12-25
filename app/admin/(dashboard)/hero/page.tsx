import { HeroManager } from "@/components/admin/HeroManager";
import { requireAdminPage } from "@/lib/auth-guard";
import { getAdminHeroSlides } from "@/lib/queries";

export const instant = false;

export default async function AdminHeroPage() {
  await requireAdminPage();
  const slides = await getAdminHeroSlides();
  return (
    <HeroManager
      key={slides.map((s) => `${s.id}:${s.sortOrder}:${s.isPublished}:${s.caption ?? ""}`).join(",")}
      initialSlides={slides}
    />
  );
}
