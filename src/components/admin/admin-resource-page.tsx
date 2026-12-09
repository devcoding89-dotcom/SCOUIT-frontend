import type { AdminSectionSlug } from "@/content/admin-sections";
import { AdminResourceWorkspace } from "@/components/admin/admin-resource-workspace";

export function AdminResourcePage({
  sectionSlug,
}: {
  sectionSlug: AdminSectionSlug;
}) {
  return <AdminResourceWorkspace section={sectionSlug} />;
}
