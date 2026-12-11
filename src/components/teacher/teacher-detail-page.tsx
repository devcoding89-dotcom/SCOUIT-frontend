"use client";

import Link from "next/link";
import { AdminEmptyState, AdminPageHeader } from "@/components/admin/admin-ui";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { useAuthSession } from "@/components/auth/auth-session-provider";
import { TeacherUnavailableBanner } from "@/components/teacher/teacher-ui";

type TeacherDetailKind = "class" | "student" | "activity" | "announcement";

const detailContent: Record<
  TeacherDetailKind,
  { eyebrow: string; title: string; backHref: string; backLabel: string }
> = {
  class: {
    eyebrow: "My teaching",
    title: "Class details",
    backHref: "/teacher/classes",
    backLabel: "Back to my classes",
  },
  student: {
    eyebrow: "My students",
    title: "Student overview",
    backHref: "/teacher/students",
    backLabel: "Back to my students",
  },
  activity: {
    eyebrow: "Learning activity",
    title: "Activity details",
    backHref: "/teacher/activities",
    backLabel: "Back to activities",
  },
  announcement: {
    eyebrow: "Centre communication",
    title: "Announcement",
    backHref: "/teacher/announcements",
    backLabel: "Back to announcements",
  },
};

export function TeacherDetailPage({
  kind,
  recordId,
}: {
  kind: TeacherDetailKind;
  recordId: string;
}) {
  const { workspace } = useAuthSession();
  const { records, activities } = useAdminPreview();
  const detail = detailContent[kind];
  const teacher = records.teachers.find(
    (record) => record.membershipId === workspace?.membershipId,
  );
  const assignedNames = new Set(
    (teacher?.classes ?? "")
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean),
  );
  const assignedClasses = records.classes.filter(
    (record) => record.teacher === teacher?.name || assignedNames.has(record.name),
  );
  const classRecord =
    kind === "class"
      ? assignedClasses.find((record) => record.id === recordId)
      : undefined;
  const studentRecord =
    kind === "student"
      ? records.students.find(
          (record) =>
            record.id === recordId &&
            record.className
              .split(",")
              .map((name) => name.trim())
              .some((name) => assignedClasses.some((cls) => cls.name === name)),
        )
      : undefined;
  const activity =
    kind === "activity"
      ? activities.find((record) => record.id === recordId)
      : undefined;
  const announcement =
    kind === "announcement"
      ? records.announcements.find((record) => record.id === recordId)
      : undefined;
  const title =
    classRecord?.name ??
    studentRecord?.name ??
    activity?.title ??
    announcement?.title ??
    detail.title;

  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Details are limited to records returned for your verified teacher membership."
        eyebrow={detail.eyebrow}
        title={title}
      />
      <TeacherUnavailableBanner />
      {classRecord ? (
        <section className="admin-section">
          <dl className="admin-detail-list">
            <div><dt>Subject</dt><dd>{classRecord.subject}</dd></div>
            <div><dt>Learning pathway</dt><dd>{classRecord.pathway}</dd></div>
            <div><dt>Enrolled students</dt><dd>{classRecord.students}</dd></div>
          </dl>
          <h2>Timetable</h2>
          {records.timetable
            .filter((lesson) => lesson.className === classRecord.name)
            .map((lesson) => (
              <p key={lesson.id}>
                {lesson.day} · {lesson.time} · {lesson.subject} · {lesson.location}
              </p>
            ))}
          <h2>Class roster</h2>
          {records.students
            .filter((student) =>
              student.className
                .split(",")
                .map((name) => name.trim())
                .includes(classRecord.name),
            )
            .map((student) => (
              <p key={student.id}>
                <Link href={`/teacher/students/${student.id}`}>{student.name}</Link>
                {" · "}{student.status}
              </p>
            ))}
        </section>
      ) : null}
      {studentRecord ? (
        <section className="admin-section">
          <dl className="admin-detail-list">
            <div><dt>Email</dt><dd>{studentRecord.email || "Not provided"}</dd></div>
            <div><dt>Phone</dt><dd>{studentRecord.phone || "Not provided"}</dd></div>
            <div><dt>Classes</dt><dd>{studentRecord.className || "Not assigned"}</dd></div>
            <div><dt>Learning pathway</dt><dd>{studentRecord.pathway || "Not assigned"}</dd></div>
            <div><dt>Status</dt><dd>{studentRecord.status}</dd></div>
          </dl>
        </section>
      ) : null}
      {activity ? (
        <section className="admin-section">
          <p>{activity.className} · Due {activity.dueDate || "not specified"}</p>
          <p>{activity.instructions}</p>
          <p>Submissions received: {activity.submissionCount}</p>
        </section>
      ) : null}
      {announcement ? (
        <section className="admin-section">
          <p>{announcement.audience} · {announcement.published || announcement.status}</p>
          <p>{announcement.message}</p>
        </section>
      ) : null}
      {!teacher || (!classRecord && !studentRecord && !activity && !announcement) ? (
        <AdminEmptyState
          description="This record is unavailable or is not assigned to your authenticated teacher membership."
          title={teacher ? "Record unavailable" : "Teacher profile unavailable"}
        />
      ) : null}
      <Link className="admin-text-link" href={detail.backHref}>
        {detail.backLabel}
      </Link>
    </div>
  );
}
