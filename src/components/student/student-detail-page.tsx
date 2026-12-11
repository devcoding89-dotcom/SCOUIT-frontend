"use client";

import Link from "next/link";
import { AdminEmptyState, AdminPageHeader } from "@/components/admin/admin-ui";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { useAuthSession } from "@/components/auth/auth-session-provider";

type StudentDetailKind = "class" | "assignment" | "announcement";

const detailContent: Record<
  StudentDetailKind,
  { eyebrow: string; title: string; backHref: string; backLabel: string }
> = {
  class: {
    eyebrow: "My learning",
    title: "Class details",
    backHref: "/student/classes",
    backLabel: "Back to my classes",
  },
  assignment: {
    eyebrow: "Learning activity",
    title: "Assignment details",
    backHref: "/student/assignments",
    backLabel: "Back to assignments",
  },
  announcement: {
    eyebrow: "Centre updates",
    title: "Announcement details",
    backHref: "/student/announcements",
    backLabel: "Back to announcements",
  },
};

export function StudentDetailPage({
  kind,
  recordId,
}: {
  kind: StudentDetailKind;
  recordId: string;
}) {
  const { workspace } = useAuthSession();
  const { records, activities, studentAttendance } = useAdminPreview();
  const detail = detailContent[kind];
  const student = records.students.find(
    (record) => record.membershipId === workspace?.membershipId,
  );
  const studentClassNames = new Set(
    (student?.className ?? "")
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean),
  );
  const classRecord =
    kind === "class"
      ? records.classes.find(
          (record) =>
            record.id === recordId && studentClassNames.has(record.name),
        )
      : undefined;
  const activity =
    kind === "assignment"
      ? activities.find((record) => record.id === recordId)
      : undefined;
  const announcement =
    kind === "announcement"
      ? records.announcements.find((record) => record.id === recordId)
      : undefined;
  const title =
    classRecord?.name ?? activity?.title ?? announcement?.title ?? detail.title;

  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Details are loaded from records authorized for your signed-in centre membership."
        eyebrow={detail.eyebrow}
        title={title}
      />
      {classRecord ? (
        <section className="admin-section">
          <dl className="admin-detail-list">
            <div><dt>Subject</dt><dd>{classRecord.subject}</dd></div>
            <div><dt>Teacher</dt><dd>{classRecord.teacher}</dd></div>
            <div><dt>Learning pathway</dt><dd>{classRecord.pathway}</dd></div>
          </dl>
          <h2>Attendance</h2>
          {studentAttendance
            .filter((entry) => entry.className === classRecord.name)
            .map((entry) => (
              <p key={entry.id}>
                {entry.date} · {entry.subject} · {entry.status}
              </p>
            ))}
        </section>
      ) : null}
      {activity ? (
        <section className="admin-section">
          <p>{activity.className} · Due {activity.dueDate}</p>
          <p>{activity.instructions}</p>
          <p>
            Submission status:{" "}
            {activity.submissionStatus === "not_submitted"
              ? "Not submitted"
              : activity.submissionStatus}
          </p>
          <p>
            Online assignment submission is not available yet. No submission
            state is changed by this page.
          </p>
        </section>
      ) : null}
      {announcement ? (
        <section className="admin-section">
          <p>{announcement.audience} · {announcement.published}</p>
          <p>{announcement.message}</p>
        </section>
      ) : null}
      {!classRecord && !activity && !announcement ? (
        <AdminEmptyState
          description="This record is not available to your authenticated student membership."
          title={student ? "Record unavailable" : "Student profile unavailable"}
        />
      ) : null}
      <Link className="admin-text-link" href={detail.backHref}>
        {detail.backLabel}
      </Link>
    </div>
  );
}
