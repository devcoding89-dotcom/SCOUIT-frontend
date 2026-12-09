"use client";

import Link from "next/link";
import { DashboardWelcome } from "@/components/admin/admin-ui";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { compareWeekdayAndTime } from "@/lib/mock/admin-preview-data";

const demoStudentId = "stu-001";

export function StudentOverview() {
  const { records, studentAttendance } = useAdminPreview();
  const student = records.students.find((record) => record.id === demoStudentId);
  const classes = student
    ? records.classes.filter((record) => record.name === student.className)
    : [];
  const lessons = records.timetable
    .filter((record) => classes.some((classRecord) => classRecord.name === record.className))
    .sort(compareWeekdayAndTime);
  const attendance = studentAttendance.filter((record) => record.studentId === demoStudentId);
  const present = attendance.filter((record) => record.status === "Present").length;
  const announcements = records.announcements.filter((record) =>
    ["All centre", "Students", student?.className].includes(record.audience),
  );
  const fees = records.fees.filter((record) => record.student === student?.name);
  const outstanding = fees
    .filter((record) => record.status === "Outstanding")
    .reduce((sum, record) => sum + Number(record.amount || 0), 0);

  return (
    <div className="admin-page">
      <DashboardWelcome
        asideDescription={
          student
            ? `${student.name} · ${student.className || "No class assigned"}`
            : "The illustrative student record is not available in this preview."
        }
        asideTitle="Your learning space"
        eyebrow="Student workspace · demo preview"
        links={[
          { href: "/student/classes", label: "My classes" },
          { href: "/student/timetable", label: "View timetable" },
        ]}
        role="student"
        title={student ? `Welcome, ${student.name.split(" ")[0]}.` : "Student preview"}
        description="Explore an illustrative student workspace. This sample is not an authenticated account or live centre record."
      />

      <div className="preview-data-notice" role="note">
        <span aria-hidden="true">i</span>
        <p>
          <strong>Illustrative demo data.</strong> The sample learner, records
          and totals are local frontend preview content only; they are not
          verified against a student account or saved by the backend.
        </p>
      </div>

      <section aria-label="Sample student statistics" className="admin-stat-grid">
        {[
          ["Enrolled classes", String(classes.length)],
          ["Subjects", String(new Set(classes.map((item) => item.subject)).size)],
          ["Attendance", attendance.length ? `${Math.round((present / attendance.length) * 100)}%` : "—"],
          ["Outstanding sample fees", new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(outstanding)],
        ].map(([label, value]) => (
          <article aria-label={`${label}: ${value} in demo data`} className="admin-stat-card" key={label}>
            <span className="admin-stat-value">{value}</span>
            <span className="admin-stat-label">{label}</span>
            <span className="admin-stat-note">Illustrative sample only</span>
          </article>
        ))}
      </section>

      <section className="student-overview-grid">
        <article className="admin-note-panel">
          <p className="admin-eyebrow">Sample lessons this week</p>
          <h2>{lessons[0]?.subject ?? "No sample lessons available"}</h2>
          <p>
            {lessons[0]
              ? `${lessons[0].day} at ${lessons[0].time} · ${lessons[0].location}`
              : "A lesson schedule will appear here when the sample class has lessons."}
          </p>
          <Link className="admin-text-link" href="/student/timetable">
            Open sample timetable <span aria-hidden="true">→</span>
          </Link>
        </article>
        <article className="admin-note-panel admin-note-panel-dark">
          <p className="admin-eyebrow">Fees preview</p>
          <h2>{fees.length} sample fee records</h2>
          <p>
            No payment is processed or confirmed here. Any pending amount is an
            illustrative record, not a balance due from a real student.
          </p>
          <Link className="admin-text-link" href="/student/fees">
            Review sample fee records <span aria-hidden="true">→</span>
          </Link>
        </article>
      </section>

      <section aria-label="Student preview updates" className="admin-info-grid">
        <article className="admin-info-card">
          <span className="admin-info-label">Sample attendance</span>
          <strong>{attendance.length ? `${present} of ${attendance.length} present` : "No sample records"}</strong>
          <p>These are illustrative individual roll-call entries only.</p>
          <Link className="admin-text-link" href="/student/attendance">Review attendance</Link>
        </article>
        <article className="admin-info-card">
          <span className="admin-info-label">Sample announcements</span>
          <strong>{announcements.length} visible in demo</strong>
          <p>Actual announcement access must be checked by the backend.</p>
          <Link className="admin-text-link" href="/student/announcements">Read updates</Link>
        </article>
        <article className="admin-info-card">
          <span className="admin-info-label">StudyMate</span>
          <strong>Access not confirmed</strong>
          <p>This preview does not grant learning-resource access.</p>
          <Link className="admin-text-link" href="/student/studymate">View StudyMate status</Link>
        </article>
      </section>

      <section className="student-study-callout">
        <div>
          <p className="admin-eyebrow">StudyMate</p>
          <h2>Learning access depends on your confirmed account status.</h2>
          <p>No active subscription or entitlement is assumed in this preview.</p>
        </div>
        <Link className="admin-text-link" href="/student/studymate">
          Check StudyMate status <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  );
}
