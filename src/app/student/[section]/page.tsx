import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  StudentProfilePage,
  StudentSettingsPage,
  StudentStudyMatePage,
} from "@/components/student/student-account-pages";
import { StudentSectionPage } from "@/components/student/student-section-page";
import {
  getStudentSection,
  studentSections,
  type StudentSectionSlug,
} from "@/content/student-sections";

type Props = {
  params: Promise<{ section: string }>;
};

const accountSections = ["profile", "settings", "studymate"] as const;
type AccountSection = (typeof accountSections)[number];

function isAccountSection(section: string): section is AccountSection {
  return accountSections.some((item) => item === section);
}

function isStudentSection(section: string): section is StudentSectionSlug {
  return studentSections.some((item) => item.slug === section);
}

export function generateStaticParams() {
  return [
    ...studentSections.map(({ slug }) => ({ section: slug })),
    ...accountSections.map((section) => ({ section })),
  ];
}

export const metadata: Metadata = { title: "Student workspace" };

async function StudentSectionContent({ params }: Props) {
  const { section } = await params;

  if (section === "profile") return <StudentProfilePage />;
  if (section === "settings") return <StudentSettingsPage />;
  if (section === "studymate") return <StudentStudyMatePage />;
  if (isStudentSection(section)) {
    const config = getStudentSection(section);
    if (config) return <StudentSectionPage section={config} />;
  }
  if (!isAccountSection(section)) notFound();

  notFound();
}

export default function StudentSectionRoute({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div aria-busy="true" aria-label="Loading student workspace" className="admin-page admin-loading">
          <p role="status">Loading student workspace…</p>
        </div>
      }
    >
      <StudentSectionContent params={params} />
    </Suspense>
  );
}
