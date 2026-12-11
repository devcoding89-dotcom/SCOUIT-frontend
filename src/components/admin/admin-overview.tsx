"use client";

import Link from "next/link";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { DashboardWelcome } from "@/components/admin/admin-ui";
import { useAuthSession } from "@/components/auth/auth-session-provider";

const modules = [
  ["students", "Students", "Profiles and enrolment"],
  ["teachers", "Teachers", "Team and assignments"],
  ["classes", "Classes", "Subjects and groups"],
  ["attendance", "Attendance", "Recorded sessions"],
  ["timetable", "Timetable", "Weekly schedule"],
  ["fees", "Fees", "Fee records"],
  ["announcements", "Announcements", "Centre communications"],
] as const;

export function AdminOverview() {
  const { workspace } = useAuthSession();
  const { records } = useAdminPreview();
  const stats = [
    ["Students", records.students.length],
    ["Teaching team", records.teachers.length],
    ["Classes", records.classes.length],
    ["Timetable entries", records.timetable.length],
  ];

  return (
    <div className="admin-page admin-dashboard">
      <DashboardWelcome
        asideDescription={workspace?.centre.name ?? "Your centre workspace"}
        asideTitle="Centre operations"
        eyebrow="Centre overview"
        links={[
          { href: "/admin/students", label: "Browse students" },
          { href: "/admin/attendance", label: "Record attendance" },
        ]}
        role="admin"
        title={`Welcome${workspace?.profile.displayName
          ? `, ${workspace.profile.displayName.split(" ")[0]}`
          : ""}.`}
        description="Live information returned for your verified centre membership."
      />
      <section aria-label="Centre summary statistics" className="admin-stat-grid">
        {stats.map(([label, count], index) => (
          <article className={`admin-stat-card admin-stat-card-${index + 1}`} key={label}>
            <span className="admin-stat-label">{label}</span>
            <strong className="admin-stat-value">{count}</strong>
            <span className="admin-stat-note">Live centre records</span>
          </article>
        ))}
      </section>
      <section aria-label="Quick actions" className="admin-quick-actions">
        <div>
          <p className="admin-eyebrow">Quick actions</p>
          <h2>Centre management</h2>
        </div>
        <div className="admin-quick-action-links">
          <Link href="/admin/students">Register student</Link>
          <Link href="/admin/teachers">Add teacher</Link>
          <Link href="/admin/announcements">Announcements</Link>
          <Link href="/admin/fees">Review fees</Link>
        </div>
      </section>
      <section aria-labelledby="admin-announcements-title" className="admin-dashboard-panel">
        <div className="admin-section-heading">
          <div>
            <p className="admin-eyebrow">Centre communications</p>
            <h2 id="admin-announcements-title">Recent announcements</h2>
          </div>
          <Link className="admin-text-link" href="/admin/announcements">View announcements</Link>
        </div>
        {records.announcements.slice(0, 4).map((announcement) => (
          <article key={announcement.id}>
            <strong>{announcement.title}</strong>
            <p>{announcement.message}</p>
            <time>{announcement.published || announcement.status}</time>
          </article>
        ))}
        {!records.announcements.length ? (
          <p>No announcements are available for this centre.</p>
        ) : null}
      </section>
      <section aria-label="Centre modules" className="admin-module-grid">
        {modules.map(([slug, title, description], index) => (
          <Link className="admin-module-card" href={`/admin/${slug}`} key={slug}>
            <span aria-hidden="true" className="admin-module-number">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="admin-module-copy">
              <strong>{title}</strong>
              <span>{description}</span>
            </span>
            <span aria-hidden="true" className="admin-module-arrow">→</span>
          </Link>
        ))}
      </section>
    </div>
  );
}
