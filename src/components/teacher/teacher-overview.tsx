"use client";

import Link from "next/link";
import { DashboardWelcome } from "@/components/admin/admin-ui";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { compareWeekdayAndTime } from "@/lib/mock/admin-preview-data";

const demoTeacherId = "tch-001";

export function TeacherOverview() {
  const { records } = useAdminPreview();
  const teacher = records.teachers.find((record) => record.id === demoTeacherId);
  const assignedClasses = teacher
    ? records.classes.filter((record) => record.teacher === teacher.name)
    : [];
  const classNames = new Set(assignedClasses.map((record) => record.name));
  const students = records.students.filter((record) => classNames.has(record.className));
  const lessons = records.timetable
    .filter((record) => record.teacher === teacher?.name)
    .sort(compareWeekdayAndTime);
  const attendanceRecords = records.attendance.filter((record) => classNames.has(record.className));
  const totalLearners = students.length;
  const nextLesson = lessons[0];
  const announcements = records.announcements.filter((record) =>
    ["All centre", "Teachers", ...classNames].includes(record.audience),
  );

  return (
    <div className="admin-page">
      <DashboardWelcome
        asideDescription={
          teacher
            ? `${teacher.name} · ${teacher.specialism} · ${assignedClasses.length} assigned sample class${assignedClasses.length === 1 ? "" : "es"}`
            : "The illustrative teacher record is not available in this preview."
        }
        asideTitle="A focused teaching day"
        eyebrow="Teacher workspace · demo preview"
        links={[
          { href: "/teacher/attendance", label: "Take sample attendance" },
          { href: "/teacher/timetable", label: "View timetable" },
        ]}
        role="teacher"
        title={teacher ? `Welcome, ${teacher.name.split(" ")[0]}.` : "Teacher preview"}
        description="Review sample classes, learners and teaching schedules. These records are illustrative and are not tied to an authenticated teacher account."
      />
      <div className="preview-data-notice" role="note">
        <span aria-hidden="true">i</span>
        <p><strong>Illustrative demo data.</strong> Changes stay in this browser session and are not sent to or saved by the Stoics backend.</p>
      </div>

      <section aria-label="Sample teaching statistics" className="admin-stat-grid">
        {[
          ["Assigned sample classes", String(assignedClasses.length)],
          ["Sample learners", String(totalLearners)],
          ["Lessons in sample timetable", String(lessons.length)],
          ["Sample attendance records", String(attendanceRecords.length)],
        ].map(([label, value]) => (
          <article aria-label={`${label}: ${value}`} className="admin-stat-card" key={label}>
            <span className="admin-stat-value">{value}</span>
            <span className="admin-stat-label">{label}</span>
            <span className="admin-stat-note">Illustrative sample only</span>
          </article>
        ))}
      </section>

      <section className="admin-overview-bottom teacher-overview-panels">
        <article className="admin-note-panel">
          <p className="admin-eyebrow">Sample upcoming lessons</p>
          <h2>{nextLesson?.subject ?? "No sample lessons available"}</h2>
          <p>{nextLesson ? `${nextLesson.day} · ${nextLesson.time} · ${nextLesson.className} · ${nextLesson.location}` : "Sample timetable entries will appear here when available."}</p>
          <Link className="admin-text-link" href="/teacher/timetable">Open sample timetable <span aria-hidden="true">→</span></Link>
        </article>
        <article className="admin-note-panel admin-note-panel-dark">
          <p className="admin-eyebrow">Centre announcements</p>
          <h2>{announcements.length} sample update{announcements.length === 1 ? "" : "s"}</h2>
          <p>These illustrative notices are not authorized account-specific communications.</p>
          <Link className="admin-text-link" href="/teacher/announcements">Read sample announcements <span aria-hidden="true">→</span></Link>
        </article>
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div><p className="admin-eyebrow">Your teaching tools</p><h2>Quick navigation</h2></div>
          <span className="admin-record-count">Demo workspace</span>
        </div>
        <div className="admin-module-grid">
          {[
            ["classes", "My classes"],
            ["students", "My students"],
            ["attendance", "Attendance"],
            ["timetable", "Timetable"],
            ["activities", "Assignments & activities"],
            ["announcements", "Announcements"],
          ].map(([slug, label], index) => (
            <Link className="admin-module-card" href={`/teacher/${slug}`} key={slug}>
              <span className="admin-module-index">{String(index + 1).padStart(2, "0")}</span>
              <span className="admin-module-copy"><strong>{label}</strong><span>Open demo workspace</span></span>
              <span aria-hidden="true" className="admin-module-arrow">→</span>
            </Link>
          ))}
          <Link className="admin-module-card" href="/teacher/profile"><span className="admin-module-index">07</span><span className="admin-module-copy"><strong>My profile</strong><span>View teacher preview</span></span><span aria-hidden="true" className="admin-module-arrow">→</span></Link>
          <Link className="admin-module-card" href="/teacher/settings"><span className="admin-module-index">08</span><span className="admin-module-copy"><strong>Settings</strong><span>Manage local preferences</span></span><span aria-hidden="true" className="admin-module-arrow">→</span></Link>
        </div>
      </section>
    </div>
  );
}
