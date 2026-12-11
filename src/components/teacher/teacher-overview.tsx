"use client";

import Link from "next/link";
import { AdminEmptyState } from "@/components/admin/admin-ui";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { useAuthSession } from "@/components/auth/auth-session-provider";

export function TeacherOverview() {
  const { workspace } = useAuthSession();
  const { records, liveLoading } = useAdminPreview();
  const teacher = records.teachers.find(
    (record) => record.membershipId === workspace?.membershipId,
  );
  const assignedClassNames = new Set(
    (teacher?.classes ?? "")
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean),
  );
  const classes = teacher
    ? records.classes.filter((record) =>
        record.teacher === teacher.name ||
        assignedClassNames.has(record.name),
      )
    : [];
  const classNames = new Set(classes.map((record) => record.name));
  const timetable = records.timetable.filter((record) =>
    classNames.has(record.className),
  );
  const attendance = records.attendance.filter((record) =>
    classNames.has(record.className),
  );

  if (!teacher && !liveLoading) {
    return (
      <div className="admin-page">
        <h1>Teacher workspace</h1>
        <AdminEmptyState
          description="Ask your centre administrator to link your active membership to a teacher record."
          title="Teacher profile unavailable"
        />
      </div>
    );
  }

  return (
    <div className="admin-page">
      <h1>Welcome{workspace?.profile.displayName
        ? `, ${workspace.profile.displayName.split(" ")[0]}`
        : ""}.</h1>
      <p>{workspace?.centre.name} · Teacher workspace</p>
      <section aria-label="Your teaching summary" className="admin-stat-grid">
        <article className="admin-stat-card"><span className="admin-stat-value">{classes.length}</span><span className="admin-stat-label">Your classes</span></article>
        <article className="admin-stat-card"><span className="admin-stat-value">{attendance.length}</span><span className="admin-stat-label">Attendance sessions</span></article>
        <article className="admin-stat-card"><span className="admin-stat-value">{timetable.length}</span><span className="admin-stat-label">Timetable entries</span></article>
      </section>
      <section className="admin-overview-bottom">
        <article className="admin-note-panel">
          <p className="admin-eyebrow">Your classes</p>
          {classes.slice(0, 5).map((classRecord) => (
            <p key={classRecord.id}>{classRecord.name} · {classRecord.subject}</p>
          ))}
          {!classes.length ? <p>No classes are currently assigned.</p> : null}
          <Link className="admin-text-link" href="/teacher/classes">Manage classes</Link>
        </article>
        <article className="admin-note-panel">
          <p className="admin-eyebrow">Upcoming timetable</p>
          {timetable.slice(0, 4).map((lesson) => (
            <p key={lesson.id}>
              {lesson.day} · {lesson.time} · {lesson.className} · {lesson.subject}
            </p>
          ))}
          {!timetable.length ? <p>No timetable entries are available.</p> : null}
          <Link className="admin-text-link" href="/teacher/timetable">Open timetable</Link>
        </article>
      </section>
    </div>
  );
}
