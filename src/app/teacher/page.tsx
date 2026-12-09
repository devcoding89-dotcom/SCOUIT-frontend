import type { Metadata } from "next";
import { TeacherOverview } from "@/components/teacher/teacher-overview";

export const metadata: Metadata = {
  title: "Teacher overview",
  description: "Stoics teacher workspace.",
};

export default function TeacherPage() {
  return <TeacherOverview />;
}
