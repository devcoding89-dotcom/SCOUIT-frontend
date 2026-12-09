"use client";

import Link from "next/link";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { DashboardWelcome } from "@/components/admin/admin-ui";
import type { AdminSectionSlug } from "@/content/admin-sections";

const moduleLinks: {
  slug: AdminSectionSlug;
  label: string;
  note: string;
  marker: string;
}[] = [
  { slug: "students", label: "Students", note: "Profiles and enrolment", marker: "ST" },
  { slug: "teachers", label: "Teachers", note: "Team and assignments", marker: "TE" },
  { slug: "classes", label: "Classes", note: "Subjects and groups", marker: "CL" },
  { slug: "timetable", label: "Timetable", note: "Weekly schedule", marker: "TT" },
  { slug: "attendance", label: "Attendance", note: "Daily participation", marker: "AT" },
  { slug: "fees", label: "Fees & payments", note: "Balances and review", marker: "FE" },
  { slug: "announcements", label: "Announcements", note: "Centre communications", marker: "AN" },
];

const activityItems = [
  { time: "09:15", title: "JSS 2 Blue attendance captured", type: "Attendance" },
  { time: "Yesterday", title: "WAEC preparation session updated", type: "Timetable" },
  { time: "Dec 5", title: "New term welcome draft created", type: "Announcement" },
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

export function AdminOverview() {
  const { records } = useAdminPreview();
  const present = records.attendance.reduce(
    (total, record) => total + Number(record.present || 0),
    0,
  );
  const totalAttendance = records.attendance.reduce(
    (total, record) => total + Number(record.present || 0) + Number(record.absent || 0),
    0,
  );
  const attendanceRate = totalAttendance
    ? Math.round((present / totalAttendance) * 100)
    : 0;
  const outstanding = records.fees
    .filter((record) => record.status !== "Needs verification")
    .reduce((total, record) => total + Number(record.amount || 0), 0);

  const stats = [
    { label: "Students", value: String(records.students.length), note: "Illustrative records" },
    { label: "Teaching team", value: String(records.teachers.length), note: "Illustrative records" },
    { label: "Active classes", value: String(records.classes.length), note: "Illustrative records" },
    { label: "Attendance", value: `${attendanceRate}%`, note: "From demo records only" },
  ];

  return (
    <div className="admin-page admin-dashboard">
      <DashboardWelcome
        asideDescription="Your centre workspace at a glance. These figures are illustrative and are not connected to a live account."
        asideTitle="Centre operations"
        eyebrow="Monday · Centre overview"
        links={[
          { href: "/admin/students", label: "Browse students" },
          { href: "/admin/attendance", label: "Record attendance" },
        ]}
        role="admin"
        title="Good morning. Let’s get organised."
        description="A clear view of your learning community, today’s activity and the work that needs attention."
      />

      <div className="preview-data-notice" role="status">
        <span aria-hidden="true">i</span>
        <p>
          <strong>Demonstration workspace.</strong> All names, records and
          figures below are sample data. Changes remain in this browser session
          only; nothing is sent to or saved by the Stoics backend.
        </p>
      </div>

      <section aria-label="Centre summary statistics" className="admin-stat-grid">
        {stats.map((stat, index) => (
          <article className={`admin-stat-card admin-stat-card-${index + 1}`} key={stat.label}>
            <span className="admin-stat-label">{stat.label}</span>
            <strong className="admin-stat-value">{stat.value}</strong>
            <span className="admin-stat-note">{stat.note}</span>
          </article>
        ))}
      </section>

      <section aria-label="Quick actions" className="admin-quick-actions">
        <div>
          <p className="admin-eyebrow">Quick actions</p>
          <h2>Start with what matters</h2>
        </div>
        <div className="admin-quick-action-links">
          <Link href="/admin/students"><span aria-hidden="true">＋</span> Register student</Link>
          <Link href="/admin/teachers"><span aria-hidden="true">＋</span> Add teacher</Link>
          <Link href="/admin/announcements"><span aria-hidden="true">↗</span> Draft announcement</Link>
          <Link href="/admin/fees"><span aria-hidden="true">₦</span> Review fees</Link>
        </div>
      </section>

      <div className="admin-dashboard-grid">
        <section aria-labelledby="admin-activity-title" className="admin-dashboard-panel">
          <div className="admin-section-heading">
            <div>
              <p className="admin-eyebrow">Centre pulse</p>
              <h2 id="admin-activity-title">Recent activity</h2>
            </div>
            <Link className="admin-text-link" href="/admin/attendance">View attendance <span aria-hidden="true">→</span></Link>
          </div>
          <ol className="admin-activity-list">
            {activityItems.map((item) => (
              <li key={item.title}>
                <span className="admin-activity-dot" aria-hidden="true" />
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.type}</span>
                </div>
                <time>{item.time}</time>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="admin-fees-title" className="admin-dashboard-panel admin-fees-panel">
          <div className="admin-section-heading">
            <div>
              <p className="admin-eyebrow">Finance overview</p>
              <h2 id="admin-fees-title">Fee records</h2>
            </div>
            <Link className="admin-text-link" href="/admin/fees">Open fees <span aria-hidden="true">→</span></Link>
          </div>
          <strong className="admin-fees-total">{formatCurrency(outstanding)}</strong>
          <span className="admin-fees-caption">Sample outstanding records · not actual collections</span>
          <div aria-label="Sample fee categories" className="admin-fee-breakdown">
            {[
              { label: "Tuition", width: "72%" },
              { label: "Preparation", width: "48%" },
              { label: "Materials", width: "24%" },
            ].map((item) => (
              <div className="admin-fee-row" key={item.label}>
                <span>{item.label}</span>
                <span className="admin-fee-track"><span style={{ width: item.width }} /></span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section aria-labelledby="admin-announcements-title" className="admin-dashboard-panel admin-announcements-panel">
        <div className="admin-section-heading">
          <div>
            <p className="admin-eyebrow">Centre communication</p>
            <h2 id="admin-announcements-title">Announcements</h2>
          </div>
          <Link className="admin-text-link" href="/admin/announcements">Manage drafts <span aria-hidden="true">→</span></Link>
        </div>
        <div className="admin-announcement-list">
          {records.announcements.slice(0, 3).map((announcement) => (
            <article key={announcement.id}>
              <span aria-hidden="true" className="admin-announcement-mark">N</span>
              <div>
                <strong>{announcement.title}</strong>
                <p>{announcement.audience} · {announcement.published}</p>
              </div>
              <span className="preview-status status-draft-local">
                {announcement.status}
              </span>
            </article>
          ))}
          {records.announcements.length === 0 ? (
            <p className="admin-announcement-empty">
              No announcement drafts in this local preview.
            </p>
          ) : null}
        </div>
      </section>

      <section aria-labelledby="admin-modules-title" className="admin-section admin-module-section">
        <div className="admin-section-heading">
          <div>
            <p className="admin-eyebrow">Your workspace</p>
            <h2 id="admin-modules-title">Centre operations</h2>
          </div>
          <span className="admin-record-count">7 modules</span>
        </div>
        <div className="admin-module-grid">
          {moduleLinks.map((module, index) => (
            <Link className="admin-module-card" href={`/admin/${module.slug}`} key={module.slug}>
              <span className="admin-module-index">{module.marker}</span>
              <span className="admin-module-copy">
                <strong>{module.label}</strong>
                <span>{module.note}</span>
              </span>
              <span aria-hidden="true" className="admin-module-arrow">↗</span>
              <span aria-hidden="true" className="admin-module-number">{String(index + 1).padStart(2, "0")}</span>
            </Link>
          ))}
          <Link className="admin-module-card" href="/admin/subscription">
            <span className="admin-module-index">SM</span>
            <span className="admin-module-copy">
              <strong>StudyMate access</strong>
              <span>View access status</span>
            </span>
            <span aria-hidden="true" className="admin-module-arrow">↗</span>
            <span aria-hidden="true" className="admin-module-number">08</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
