import type { Metadata } from "next";
import { AdminOverview } from "@/components/admin/admin-overview";

export const metadata: Metadata = {
  title: "Admin overview",
  description: "Stoics centre administration workspace.",
};

export default function AdminPage() {
  return <AdminOverview />;
}
