import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StudentDetailPage } from "@/components/student/student-detail-page";

type Props = {
  params: Promise<{ section: string; recordId: string }>;
};

const detailKinds = {
  classes: "class",
  assignments: "assignment",
  announcements: "announcement",
} as const;

type DetailSection = keyof typeof detailKinds;

function isDetailSection(section: string): section is DetailSection {
  return Object.hasOwn(detailKinds, section);
}

export const metadata: Metadata = { title: "Record details" };

async function StudentRecordContent({ params }: Props) {
  const { section, recordId } = await params;
  if (!recordId || !isDetailSection(section)) notFound();

  return <StudentDetailPage kind={detailKinds[section]} recordId={recordId} />;
}

export default function StudentRecordRoute({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div aria-busy="true" aria-label="Loading student record" className="admin-page admin-loading">
          <p role="status">Loading student record…</p>
        </div>
      }
    >
      <StudentRecordContent params={params} />
    </Suspense>
  );
}
