import type { Metadata } from "next";
import type { ReactNode } from "react";
import { StudentShell } from "@/components/student/student-shell";
import { RoleAccessBoundary } from "@/components/auth/role-access-boundary";
import "../admin/admin.css";
import "./student.css";
import "../dashboard-design.css";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <RoleAccessBoundary
      role="student"
      allowPreview={process.env.NODE_ENV === "development"}
    >
      <StudentShell>{children}</StudentShell>
    </RoleAccessBoundary>
  );
}
