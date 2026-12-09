"use client";

import Link from "next/link";
import {
  AdminPageHeader,
  AdminEmptyState,
} from "@/components/admin/admin-ui";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { TeacherUnavailableBanner } from "@/components/teacher/teacher-ui";
import { compareWeekdayAndTime } from "@/lib/mock/admin-preview-data";

type TeacherDetailKind = "class" | "student" | "activity" | "announcement";

const demoTeacherId = "tch-001";

const detailContent: Record<
  TeacherDetailKind,
  { eyebrow: string; title: string; backHref: string; backLabel: string }
> = {
  class: {
    eyebrow: "Assigned sample class",
    title: "Class details",
    backHref: "/teacher/classes",
    backLabel: "Back to my classes",
  },
  student: {
    eyebrow: "Assigned sample learner",
    title: "Student overview",
    backHref: "/teacher/students",
    backLabel: "Back to my students",
  },
  activity: {
    eyebrow: "Learning activity",
    title: "Assignment details",
    backHref: "/teacher/activities",
    backLabel: "Back to assignments",
  },
  announcement: {
    eyebrow: "Centre communication",
    title: "Announcement",
    backHref: "/teacher/announcements",
    backLabel: "Back to announcements",
  },
};

function TeacherDetailList({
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

export function TeacherDetailPage({
  kind,
  recordId,
}: {
  kind: TeacherDetailKind;
  recordId: string;
}) {
  const { records, studentAttendance } = useAdminPreview();
  const detail = detailContent[kind];
  const teacher = records.teachers.find((record) => record.id === demoTeacherId);
  const assignedClasses = teacher
    ? records.classes.filter((record) => record.teacher === teacher.name)
    : [];
  const assignedClassNames = new Set(assignedClasses.map((record) => record.name));
  const classRecord =
    kind === "class"
      ? assignedClasses.find((record) => record.id === recordId)
      : undefined;
  const studentRecord =
    kind === "student"
      ? records.students.find(
          (record) =>
            record.id === recordId && assignedClassNames.has(record.className),
        )
      : undefined;
  const studentClass = studentRecord
    ? assignedClasses.find((record) => record.name === studentRecord.className)
    : undefined;
  const announcement =
    kind === "announcement"
      ? records.announcements.find(
          (record) =>
            record.id === recordId &&
            ["All centre", "Teachers", ...assignedClassNames].includes(
              record.audience,
            ),
        )
      : undefined;
  const classStudents = classRecord
    ? records.students.filter((record) => record.className === classRecord.name)
    : [];
  const classLessons = classRecord
    ? records.timetable
        .filter((record) => record.className === classRecord.name)
        .sort(compareWeekdayAndTime)
    : [];
  const learnerAttendance = studentRecord
    ? studentAttendance
        .filter((record) => record.studentId === studentRecord.id)
        .sort((a, b) => b.date.localeCompare(a.date))
    : [];
  const validRecord =
    kind === "class"
      ? classRecord
      : kind === "student"
        ? studentRecord
        : kind === "announcement"
          ? announcement
          : undefined;

  return (
    <div className="admin-page">
      <AdminPageHeader
        description="Illustrative records only. Details are shown from the sample teaching workspace and are not connected to an authenticated teacher account."
        eyebrow={detail.eyebrow}
        title={
          kind === "class" && classRecord
            ? classRecord.name
            : kind === "student" && studentRecord
              ? studentRecord.name
              : kind === "announcement" && announcement
                ? announcement.title
                : detail.title
        }
      />
      <TeacherUnavailableBanner />

      {kind === "class" && classRecord ? (
        <>
          <section aria-label="Sample class information" className="admin-section teacher-detail-content">
            <div className="admin-section-heading">
              <div><p className="admin-eyebrow">Class workspace</p><h2>At a glance</h2></div>
              <span className="admin-record-count">Sample class · not live</span>
            </div>
            <TeacherDetailList items={[
              { label: "Subject", value: classRecord.subject },
              { label: "Learning pathway", value: classRecord.pathway },
              { label: "Sample learners", value: String(classStudents.length) },
              { label: "Scheduled sample lessons", value: String(classLessons.length) },
            ]} />
          </section>
          <section aria-label="Sample class timetable" className="admin-section">
            <div className="admin-section-heading"><div><p className="admin-eyebrow">Weekly schedule</p><h2>Sample lessons</h2></div></div>
            {classLessons.length ? (
              <div className="teacher-detail-list">
                {classLessons.map((lesson) => (
                  <article className="teacher-detail-row" key={lesson.id}>
                    <strong>{lesson.day} · {lesson.time}</strong>
                    <span>{lesson.subject}</span>
                    <span>{lesson.location}</span>
                  </article>
                ))}
              </div>
            ) : <AdminEmptyState description="No illustrative timetable entries are assigned to this class." title="No sample lessons" />}
          </section>
          <section aria-label="Sample class learners" className="admin-section">
            <div className="admin-section-heading"><div><p className="admin-eyebrow">Class roster</p><h2>Sample learners</h2></div><span className="admin-record-count">{classStudents.length} demo</span></div>
            {classStudents.length ? (
              <div className="teacher-detail-list">
                {classStudents.map((student) => (
                  <Link className="teacher-detail-row teacher-detail-row-link" href={`/teacher/students/${student.id}`} key={student.id}>
                    <strong>{student.name}</strong>
                    <span>{student.pathway}</span>
                    <span>{student.status}</span>
                  </Link>
                ))}
              </div>
            ) : <AdminEmptyState description="No illustrative learners are assigned to this class." title="No sample learners" />}
          </section>
        </>
      ) : null}

      {kind === "student" && studentRecord ? (
        <>
          <section aria-label="Sample student information" className="admin-section teacher-detail-content">
            <div className="admin-section-heading"><div><p className="admin-eyebrow">Learner workspace</p><h2>At a glance</h2></div><span className="admin-record-count">Demo record · not live</span></div>
            <TeacherDetailList items={[
              { label: "Assigned class", value: studentRecord.className },
              { label: "Learning pathway", value: studentRecord.pathway },
              { label: "Sample status", value: studentRecord.status },
              { label: "Subject teacher", value: teacher?.name ?? "Sample teacher" },
            ]} />
            {studentClass ? <Link className="admin-text-link" href={`/teacher/classes/${studentClass.id}`}>Open {studentClass.name} <span aria-hidden="true">→</span></Link> : null}
          </section>
          <section aria-label="Sample attendance history" className="admin-section">
            <div className="admin-section-heading"><div><p className="admin-eyebrow">Participation</p><h2>Sample attendance history</h2></div><span className="admin-record-count">{learnerAttendance.length} demo record{learnerAttendance.length === 1 ? "" : "s"}</span></div>
            {learnerAttendance.length ? (
              <div className="teacher-detail-list">
                {learnerAttendance.map((record) => (
                  <article className="teacher-detail-row" key={record.id}>
                    <strong>{record.date}</strong>
                    <span>{record.subject}</span>
                    <span>{record.status}</span>
                  </article>
                ))}
              </div>
            ) : <AdminEmptyState description="No sample attendance history is available for this learner." title="No attendance records" />}
          </section>
        </>
      ) : null}

      {kind === "announcement" && announcement ? (
        <section aria-label="Sample announcement details" className="admin-section teacher-detail-content">
          <div className="admin-section-heading"><div><p className="admin-eyebrow">Published {announcement.published}</p><h2>{announcement.audience}</h2></div><span className="admin-record-count">Illustrative notice</span></div>
          <p className="teacher-announcement-message">{announcement.message}</p>
        </section>
      ) : null}

      {kind === "activity" || !validRecord ? (
        <section className="admin-section teacher-detail-content">
          <AdminEmptyState
            description={
              kind === "activity"
                ? "Assignment instructions and submissions are not available in this preview."
                : "This sample record is unavailable or is not assigned to the demo teacher."
            }
            title={kind === "activity" ? "Activity details unavailable" : "Record not found"}
          />
        </section>
      ) : null}

      <Link className="admin-text-link" href={detail.backHref}>
        ← {detail.backLabel}
      </Link>
    </div>
  );
}
