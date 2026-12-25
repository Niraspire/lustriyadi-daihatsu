import { TestimonialManager } from "@/components/admin/TestimonialManager";
import { requireAdminPage } from "@/lib/auth-guard";
import { getAdminTestimonials } from "@/lib/queries";

export const instant = false;

export default async function AdminTestimonialsPage() {
  await requireAdminPage();
  const items = await getAdminTestimonials();
  return <TestimonialManager items={items} />;
}
