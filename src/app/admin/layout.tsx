import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { RoleAccessBoundary } from "@/components/auth/role-access-boundary";
import "./admin.css";
import "../dashboard-design.css";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <RoleAccessBoundary
      role="centre_admin"
      allowPreview={false}
    >
      <AdminShell>{children}</AdminShell>
    </RoleAccessBoundary>
  );
}
