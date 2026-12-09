import type { Metadata } from "next";
import type { ReactNode } from "react";
import { TeacherShell } from "@/components/teacher/teacher-shell";
import { RoleAccessBoundary } from "@/components/auth/role-access-boundary";
import "../admin/admin.css";
import "./teacher.css";
import "../dashboard-design.css";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function TeacherLayout({ children }: { children: ReactNode }) {
  return (
    <RoleAccessBoundary
      role="teacher"
      allowPreview={process.env.NODE_ENV === "development"}
    >
      <TeacherShell>{children}</TeacherShell>
    </RoleAccessBoundary>
  );
}
