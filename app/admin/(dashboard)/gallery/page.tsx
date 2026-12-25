import { GalleryManager } from "@/components/admin/GalleryManager";
import { requireAdminPage } from "@/lib/auth-guard";
import { getAdminGallery } from "@/lib/queries";

export const instant = false;

export default async function AdminGalleryPage() {
  await requireAdminPage();
  const items = await getAdminGallery();
  return <GalleryManager items={items} />;
}
