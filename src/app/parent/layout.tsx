import type { Metadata } from "next";
import type { ReactNode } from "react";
import { RoleAccessBoundary } from "@/components/auth/role-access-boundary";
import "../admin/admin.css";
import "../dashboard-design.css";

export const metadata: Metadata = {
  title: "Parent Portal",
  robots: { index: false, follow: false },
};

export default function ParentLayout({ children }: { children: ReactNode }) {
  return (
    <RoleAccessBoundary
      role="parent"
      allowPreview={process.env.NODE_ENV === "development"}
    >
      {children}
    </RoleAccessBoundary>
  );
}
