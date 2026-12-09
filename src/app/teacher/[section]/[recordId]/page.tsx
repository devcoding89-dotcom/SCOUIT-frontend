import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TeacherDetailPage } from "@/components/teacher/teacher-detail-page";

type Props = {
  params: Promise<{ section: string; recordId: string }>;
};

const detailKinds = {
  classes: "class",
  students: "student",
  activities: "activity",
  announcements: "announcement",
} as const;

type DetailSection = keyof typeof detailKinds;

function isDetailSection(section: string): section is DetailSection {
  return Object.hasOwn(detailKinds, section);
}

export const metadata: Metadata = { title: "Record details" };

async function TeacherRecordContent({ params }: Props) {
  const { section, recordId } = await params;

  if (!recordId || !isDetailSection(section)) notFound();

  return <TeacherDetailPage kind={detailKinds[section]} recordId={recordId} />;
}

export default function TeacherRecordRoute({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div aria-busy="true" aria-label="Loading teacher record" className="admin-page admin-loading">
          <p role="status">Loading teacher record…</p>
        </div>
      }
    >
      <TeacherRecordContent params={params} />
    </Suspense>
  );
}
