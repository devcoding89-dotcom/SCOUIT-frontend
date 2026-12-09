import type { Metadata } from "next";
import { StudentOverview } from "@/components/student/student-overview";

export const metadata: Metadata = {
  title: "Student overview",
  description: "Stoics student learning workspace.",
};

export default function StudentPage() {
  return <StudentOverview />;
}
