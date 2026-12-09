"use client";

import Link from "next/link";
import { AdminEmptyState, AdminPageHeader } from "@/components/admin/admin-ui";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { StudentUnavailableBanner } from "@/components/student/student-ui";
import { compareWeekdayAndTime } from "@/lib/mock/admin-preview-data";

type StudentDetailKind = "class" | "assignment" | "announcement";

const demoStudentId = "stu-001";
const activities = [
  { id: "activity-001", title: "Fractions practice", className: "JSS 2 Blue", dueDate: "2026-12-12", status: "Not submitted", instructions: "Complete the fraction comparison exercises and show your working for each answer." },
  { id: "activity-002", title: "Reading reflection", className: "JSS 2 Blue", dueDate: "2026-12-16", status: "Draft preview", instructions: "Write a short reflection on the reading passage and identify its main idea." },
];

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

function StudentDetailList({
  items,
}: {
  items: readonly { label: string; value: string }[];
}) {
  return (
    <dl className="admin-detail-list">
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function StudentDetailPage({
  kind,
  recordId,
}: {
  kind: StudentDetailKind;
  recordId: string;
}) {
  const {
    records,
    studentAttendance,
    studentReadAnnouncementIds,
    studentReviewedActivityIds,
    toggleStudentAnnouncementRead,
    toggleStudentActivityReviewed,
  } = useAdminPreview();
  const detail = detailContent[kind];
  const reviewed = studentReviewedActivityIds.includes(recordId);
  const announcementRead = studentReadAnnouncementIds.includes(recordId);
  const student = records.students.find((record) => record.id === demoStudentId);
  const classRecord =
    kind === "class"
      ? records.classes.find(
          (record) => record.id === recordId && record.name === student?.className,
        )
      : undefined;
  const lessons = classRecord
    ? records.timetable
        .filter((record) => record.className === classRecord.name)
        .sort(compareWeekdayAndTime)
    : [];
  const classAttendance = student
    ? studentAttendance
        .filter(
          (record) =>
            record.studentId === student.id &&
            (!classRecord || record.className === classRecord.name),
        )
        .sort((a, b) => b.date.localeCompare(a.date))
    : [];
  const assignment =
    kind === "assignment"
      ? activities.find(
          (record) =>
            record.id === recordId && record.className === student?.className,
        )
      : undefined;
  const announcement =
    kind === "announcement"
      ? records.announcements.find(
          (record) =>
            record.id === recordId &&
            ["All centre", "Students", student?.className].includes(record.audience),
        )
      : undefined;
  const recordExists =
    kind === "class"
      ? Boolean(classRecord)
      : kind === "assignment"
        ? Boolean(assignment)
        : Boolean(announcement);

  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Illustrative details are shown only for the sample student workspace and are not connected to an authenticated account."
        eyebrow={detail.eyebrow}
        title={
          kind === "class" && classRecord
            ? classRecord.name
            : kind === "assignment" && assignment
              ? assignment.title
              : kind === "announcement" && announcement
                ? announcement.title
                : detail.title
        }
      />
      <StudentUnavailableBanner />

      {kind === "class" && classRecord ? (
        <>
          <section aria-label="Sample class details" className="admin-section student-detail-content">
            <div className="admin-section-heading"><div><p className="admin-eyebrow">Enrolled class</p><h2>At a glance</h2></div><span className="admin-record-count">Sample data · not live</span></div>
            <StudentDetailList items={[
              { label: "Subject", value: classRecord.subject },
              { label: "Teacher", value: classRecord.teacher },
              { label: "Learning pathway", value: classRecord.pathway },
              { label: "Sample classmates", value: classRecord.students },
            ]} />
          </section>
          <section aria-label="Sample class timetable" className="admin-section">
            <div className="admin-section-heading"><div><p className="admin-eyebrow">Weekly schedule</p><h2>Upcoming lessons</h2></div><span className="admin-record-count">{lessons.length} demo lesson{lessons.length === 1 ? "" : "s"}</span></div>
            {lessons.length ? (
              <div className="student-detail-list">
                {lessons.map((lesson) => <article className="student-detail-row" key={lesson.id}><strong>{lesson.day} · {lesson.time}</strong><span>{lesson.subject}</span><span>{lesson.location}</span></article>)}
              </div>
            ) : <AdminEmptyState description="There are no illustrative lessons for this class." title="No sample lessons" />}
          </section>
          <section aria-label="Sample class attendance" className="admin-section">
            <div className="admin-section-heading"><div><p className="admin-eyebrow">Participation</p><h2>Recent attendance</h2></div></div>
            {classAttendance.length ? (
              <div className="student-detail-list">
                {classAttendance.map((record) => <article className="student-detail-row" key={record.id}><strong>{record.date}</strong><span>{record.subject}</span><span>{record.status}</span></article>)}
              </div>
            ) : <AdminEmptyState description="No illustrative attendance records are available." title="No sample attendance" />}
          </section>
        </>
      ) : null}

      {kind === "assignment" && assignment ? (
        <section aria-label="Sample assignment details" className="admin-section student-detail-content">
          <div className="admin-section-heading"><div><p className="admin-eyebrow">{assignment.className}</p><h2>Activity information</h2></div><span className="admin-record-count">Due {assignment.dueDate}</span></div>
          <StudentDetailList items={[
            { label: "Submission status", value: assignment.status },
            { label: "Preview review", value: reviewed ? "Reviewed in this page session" : "Not marked reviewed" },
            { label: "Due date", value: assignment.dueDate },
          ]} />
          <div className="student-assignment-instructions"><h3>Instructions</h3><p>{assignment.instructions}</p></div>
          <p className="preview-workflow-note">This preview is for reviewing sample instructions only. It does not accept, upload or submit schoolwork.</p>
          <p aria-live="polite" className="preview-action-notice" role="status">
            {reviewed
              ? "Marked reviewed in this browser session only. No submission or account data changed."
              : "Review status is preview-only and does not submit schoolwork."}
          </p>
          <button
            aria-pressed={reviewed}
            className="student-action-button"
            onClick={() => toggleStudentActivityReviewed(recordId)}
            type="button"
          >
            {reviewed ? "Undo review mark" : "Mark as reviewed"}
          </button>
        </section>
      ) : null}

      {kind === "announcement" && announcement ? (
        <section aria-label="Sample announcement details" className="admin-section student-detail-content">
          <div className="admin-section-heading"><div><p className="admin-eyebrow">Published {announcement.published}</p><h2>{announcement.audience}</h2></div><span className="admin-record-count">Illustrative notice</span></div>
          <p className="student-announcement-message">{announcement.message}</p>
          <button
            aria-pressed={announcementRead}
            className="student-action-button"
            onClick={() => toggleStudentAnnouncementRead(recordId)}
            type="button"
          >
            {announcementRead ? "Marked read" : "Mark as read"}
          </button>
        </section>
      ) : null}

      {!recordExists ? (
        <section className="admin-section student-detail-content">
          <AdminEmptyState
            description="This sample record is unavailable or is not part of the demo student's enrolled classes."
            title="Record not found"
          />
        </section>
      ) : null}

      <Link className="admin-text-link" href={detail.backHref}>← {detail.backLabel}</Link>
    </div>
  );
}
