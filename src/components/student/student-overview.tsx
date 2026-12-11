"use client";

import Link from "next/link";
import { AdminEmptyState } from "@/components/admin/admin-ui";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { useAuthSession } from "@/components/auth/auth-session-provider";

export function StudentOverview() {
  const { workspace } = useAuthSession();
  const { records, studentAttendance, activities, liveLoading } =
    useAdminPreview();
  const student = records.students.find(
    (record) => record.membershipId === workspace?.membershipId,
  );
  const classNames = new Set(
    (student?.className ?? "")
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean),
  );
  const classes = records.classes.filter((record) =>
    classNames.has(record.name),
  );
  const timetable = records.timetable.filter((record) =>
    classNames.has(record.className),
  );
  const fees = records.fees;

  if (!student && !liveLoading) {
    return (
      <div className="admin-page">
        <h1>Student workspace</h1>
        <AdminEmptyState
          description="Ask your centre administrator to link your active membership to a student record."
          title="Student profile unavailable"
        />
      </div>
    );
  }

  return (
    <div className="admin-page">
      <h1>Welcome{workspace?.profile.displayName
        ? `, ${workspace.profile.displayName.split(" ")[0]}`
        : ""}.</h1>
      <p>{workspace?.centre.name} · Student workspace</p>
      <section aria-label="Your centre summary" className="admin-stat-grid">
        <article className="admin-stat-card"><span className="admin-stat-value">{classes.length}</span><span className="admin-stat-label">Enrolled classes</span></article>
        <article className="admin-stat-card"><span className="admin-stat-value">{studentAttendance.length}</span><span className="admin-stat-label">Attendance entries</span></article>
        <article className="admin-stat-card"><span className="admin-stat-value">{activities.length}</span><span className="admin-stat-label">Learning activities</span></article>
        <article className="admin-stat-card"><span className="admin-stat-value">{fees.length}</span><span className="admin-stat-label">Fee records</span></article>
      </section>
      <section className="admin-overview-bottom">
        <article className="admin-note-panel">
          <p className="admin-eyebrow">Next lessons</p>
          {timetable.slice(0, 3).map((lesson) => (
            <p key={lesson.id}>
              {lesson.day} · {lesson.time} · {lesson.className} · {lesson.subject}
            </p>
          ))}
          {!timetable.length ? <p>No timetable entries are available.</p> : null}
          <Link className="admin-text-link" href="/student/timetable">Open timetable</Link>
        </article>
        <article className="admin-note-panel">
          <p className="admin-eyebrow">Centre updates</p>
          {records.announcements.slice(0, 3).map((announcement) => (
            <p key={announcement.id}>
              <strong>{announcement.title}</strong> · {announcement.published}
            </p>
          ))}
          {!records.announcements.length ? <p>No announcements are available.</p> : null}
          <Link className="admin-text-link" href="/student/announcements">Open announcements</Link>
        </article>
      </section>
    </div>
  );
}
