import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  TeacherProfilePage,
  TeacherSettingsPage,
} from "@/components/teacher/teacher-account-pages";
import { TeacherSectionPage } from "@/components/teacher/teacher-section-page";
import {
  getTeacherSection,
  teacherSections,
  type TeacherSectionSlug,
} from "@/content/teacher-sections";

type Props = {
  params: Promise<{ section: string }>;
};

const accountSections = ["profile", "settings"] as const;

function isTeacherSection(section: string): section is TeacherSectionSlug {
  return teacherSections.some((item) => item.slug === section);
}

export function generateStaticParams() {
  return [
    ...teacherSections.map(({ slug }) => ({ section: slug })),
    ...accountSections.map((section) => ({ section })),
  ];
}

export const metadata: Metadata = { title: "Teacher workspace" };

async function TeacherSectionContent({ params }: Props) {
  const { section } = await params;

  if (section === "profile") return <TeacherProfilePage />;
  if (section === "settings") return <TeacherSettingsPage />;
  if (isTeacherSection(section)) {
    const config = getTeacherSection(section);
    if (config) return <TeacherSectionPage section={config} />;
  }

  notFound();
}

export default function TeacherSectionRoute({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div aria-busy="true" aria-label="Loading teacher workspace" className="admin-page admin-loading">
          <p role="status">Loading teacher workspace…</p>
        </div>
      }
    >
      <TeacherSectionContent params={params} />
    </Suspense>
  );
}
