"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminEmptyState, AdminPageHeader } from "@/components/admin/admin-ui";
import { PreviewDataTable } from "@/components/dashboard/preview-data-table";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import type { StudentSection } from "@/content/student-sections";
import { compareWeekdayAndTime } from "@/lib/mock/admin-preview-data";

const demoStudentId = "stu-001";
const demoActivities = [
  { id: "activity-001", title: "Fractions practice", className: "JSS 2 Blue", dueDate: "2026-12-12", status: "Not submitted", instructions: "Complete the fraction comparison exercises and show your working for each answer." },
  { id: "activity-002", title: "Reading reflection", className: "JSS 2 Blue", dueDate: "2026-12-16", status: "Draft preview", instructions: "Write a short reflection on the reading passage and identify its main idea." },
];

const learningResources = [
  { id: "resource-001", subject: "Mathematics", title: "Fractions: equivalent values", kind: "Revision notes", description: "A quick guide to comparing and simplifying fractions.", excerpt: "To find equivalent fractions, multiply or divide the numerator and denominator by the same non-zero number.", className: "JSS 2 Blue" },
  { id: "resource-002", subject: "Mathematics", title: "Working with ratios", kind: "Practice sheet", description: "Worked examples for writing and simplifying ratios.", excerpt: "A ratio compares quantities in the same order. Simplify a ratio by dividing each part by their highest common factor.", className: "JSS 2 Blue" },
  { id: "resource-003", subject: "Study skills", title: "A five-day revision plan", kind: "Study guide", description: "A simple plan for spacing revision across a school week.", excerpt: "Plan short sessions, revisit difficult topics, and leave time for a final review before an assessment.", className: "JSS 2 Blue" },
];

const historicPayments = [
  { id: "payment-001", feeItem: "Previous term tuition", date: "2026-09-10", amount: "75000", status: "Sample paid", reference: "DEMO-PAY-001" },
];

function PreviewNotice() {
  return (
    <div className="preview-data-notice" role="note">
      <span aria-hidden="true">i</span>
      <p><strong>Student demo preview.</strong> Sample content is illustrative, held only in this browser session and is not an authenticated account or backend data.</p>
    </div>
  );
}

function formatAmount(value: string) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount)
    : value;
}

export function StudentSectionPage({ section }: { section: StudentSection }) {
  const {
    records,
    studentAttendance,
    studentReadAnnouncementIds,
    studentSavedResourceIds,
    studentReviewedActivityIds,
    toggleStudentAnnouncementRead,
    toggleStudentResourceSaved,
    toggleStudentActivityReviewed,
  } = useAdminPreview();
  const [query, setQuery] = useState("");
  const [dayFilter, setDayFilter] = useState("all");
  const [feeFilter, setFeeFilter] = useState("all");
  const [receiptId, setReceiptId] = useState("");
  const student = records.students.find((record) => record.id === demoStudentId);
  const assignedClasses = student
    ? records.classes.filter((record) => record.name === student.className)
    : [];
  const classNames = new Set(assignedClasses.map((record) => record.name));
  const rows = (() => {
    if (!student) return [];
    switch (section.slug) {
      case "classes":
        return assignedClasses.map((record) => [
          record.name,
          record.subject,
          record.teacher,
          `${record.pathway} · ${record.students} demo learners`,
        ]);
      case "timetable":
        return records.timetable
          .filter((record) => classNames.has(record.className) && (dayFilter === "all" || record.day === dayFilter))
          .sort(compareWeekdayAndTime)
          .map((record) => [record.day, record.time, record.className, record.subject, record.location]);
      case "attendance":
        return studentAttendance
          .filter((record) => record.studentId === student.id)
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((record) => [record.date, record.className, record.subject, record.status]);
      case "assignments":
        return demoActivities
          .filter((record) => classNames.has(record.className))
          .map((record) => [record.title, record.className, record.dueDate, studentReviewedActivityIds.includes(record.id) ? "Viewed in preview" : record.status]);
      case "announcements":
        return records.announcements
          .filter((record) =>
            ["All centre", "Students", student.className].includes(record.audience),
          )
          .map((record) => [record.title, record.published, record.audience]);
      case "fees":
        return [
          ...historicPayments.map((record) => [record.feeItem, record.date, formatAmount(record.amount), record.status]),
          ...records.fees
            .filter((record) => record.student === student.name)
            .map((record) => [record.feeItem, record.dueDate, formatAmount(record.amount), record.status]),
        ].filter((row) => feeFilter === "all" || row[3] === feeFilter);
      default:
        return [];
    }
  })();
  const visibleRows = rows.filter((row) =>
    row.join(" ").toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );
  const attendanceRecords = studentAttendance.filter((record) => record.studentId === student?.id);
  const attendancePresent = attendanceRecords.filter((record) => record.status === "Present").length;
  const feeRecords = records.fees.filter((record) => record.student === student?.name);
  const outstandingTotal = feeRecords
    .filter((record) => record.status === "Outstanding")
    .reduce((sum, record) => sum + Number(record.amount || 0), 0);
  const announcements = records.announcements.filter((record) =>
    ["All centre", "Students", student?.className].includes(record.audience),
  );
  const orderedAnnouncements = [...announcements].sort((a, b) => b.published.localeCompare(a.published));
  const assignedResources = learningResources.filter((resource) => classNames.has(resource.className));
  const visibleResources = assignedResources.filter((resource) =>
    `${resource.subject} ${resource.title} ${resource.kind}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );
  const visibleAnnouncements = orderedAnnouncements.filter((record) =>
    `${record.title} ${record.message} ${record.audience}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );
  const visibleActivities = demoActivities.filter((record) =>
    classNames.has(record.className) &&
    `${record.title} ${record.className} ${record.dueDate} ${record.status}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );
  const rowHrefs = section.slug === "classes"
    ? assignedClasses.map((record) => `/student/classes/${record.id}`)
    : undefined;

  return (
    <div className="admin-page">
      <AdminPageHeader
        description={section.description}
        eyebrow={`${section.eyebrow} · demo preview`}
        title={section.title}
      />
      <PreviewNotice />
      {!student ? (
        <AdminEmptyState
          description="The sample student record has been removed. No real account data is loaded in this preview."
          title="Sample learner is unavailable"
        />
      ) : (
        <>
          {section.slug === "attendance" ? (
            <section aria-label="Sample attendance summary" className="admin-info-grid">
              <article className="admin-info-card"><span className="admin-info-label">Recorded lessons</span><strong>{attendanceRecords.length}</strong><p>Illustrative records only.</p></article>
              <article className="admin-info-card"><span className="admin-info-label">Present in sample</span><strong>{attendancePresent}</strong><p>These are not verified attendance records.</p></article>
              <article className="admin-info-card"><span className="admin-info-label">Sample attendance rate</span><strong>{attendanceRecords.length ? `${Math.round((attendancePresent / attendanceRecords.length) * 100)}%` : "—"}</strong><p>Calculated from this demo dataset only.</p></article>
            </section>
          ) : null}
          {section.slug === "fees" ? (
            <section aria-label="Sample fee totals" className="admin-info-grid">
              <article className="admin-info-card"><span className="admin-info-label">Outstanding sample fees</span><strong>{formatAmount(String(outstandingTotal))}</strong><p>This is not a verified balance.</p></article>
              <article className="admin-info-card"><span className="admin-info-label">Fee records</span><strong>{feeRecords.length}</strong><p>Payments are not processed or confirmed here.</p></article>
              <article className="admin-info-card"><span className="admin-info-label">StudyMate access</span><strong>Not confirmed</strong><p>Access depends on backend authorization.</p></article>
            </section>
          ) : null}
          {section.slug === "timetable" ? (
            <section aria-label="Filter sample timetable" className="student-filter-panel">
              <label>Teaching day
                <select onChange={(event) => setDayFilter(event.target.value)} value={dayFilter}>
                  <option value="all">All scheduled days</option>
                  {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((day) => <option key={day} value={day}>{day}</option>)}
                </select>
              </label>
              <p>Filter the illustrative weekly schedule. It is not connected to a live calendar.</p>
            </section>
          ) : null}
          {section.slug === "fees" ? (
            <section aria-label="Filter sample payment records" className="student-filter-panel">
              <label>Payment status
                <select onChange={(event) => setFeeFilter(event.target.value)} value={feeFilter}>
                  <option value="all">All payment records</option>
                  <option value="Sample paid">Sample paid</option>
                  <option value="Outstanding">Outstanding</option>
                  <option value="Needs verification">Needs verification</option>
                  <option value="Part-paid">Part-paid</option>
                </select>
              </label>
              <p>Payment history is illustrative only. No payment is processed or verified in this preview.</p>
            </section>
          ) : null}
          {section.slug === "assignments" ? (
            <p className="preview-workflow-note">Activity names and submission states are examples only. This preview does not accept or submit schoolwork.</p>
          ) : null}
          <section aria-label={`${section.title} demo records`} className="admin-section">
            <div className="admin-section-heading">
              <div><p className="admin-eyebrow">Sample learner · {student.name}</p><h2>{section.label}</h2></div>
              <span className="admin-record-count">
                {section.slug === "announcements"
                  ? `${orderedAnnouncements.filter((record) => !studentReadAnnouncementIds.includes(record.id)).length} unread · ${announcements.length} demo`
                  : section.slug === "resources"
                    ? `${visibleResources.length} sample material${visibleResources.length === 1 ? "" : "s"}`
                    : `${visibleRows.length} demo record${visibleRows.length === 1 ? "" : "s"}`}
              </span>
            </div>
            {rows.length ? (
              <label className="preview-search student-preview-search">
                <span>Search these sample records</span>
                <input onChange={(event) => setQuery(event.target.value)} placeholder="Search this page" type="search" value={query} />
              </label>
            ) : null}
            {section.slug === "resources" ? (
              <>
                <label className="preview-search">
                  <span>Search sample materials</span>
                  <input onChange={(event) => setQuery(event.target.value)} placeholder="Search title, subject or type" type="search" value={query} />
                </label>
                {visibleResources.length ? (
                  <div className="student-material-grid">
                    {visibleResources.map((resource) => {
                      const saved = studentSavedResourceIds.includes(resource.id);
                      return (
                        <article className="student-material-card" key={resource.id}>
                          <p className="admin-eyebrow">{resource.subject} · {resource.kind}</p>
                          <h3>{resource.title}</h3>
                          <p>{resource.description}</p>
                          <details>
                            <summary>Preview sample material</summary>
                            <p>{resource.excerpt}</p>
                            <span className="student-material-preview-label">Illustrative excerpt · not a downloadable course file</span>
                          </details>
                          <button aria-pressed={saved} className="student-save-resource" onClick={() => toggleStudentResourceSaved(resource.id)} type="button">
                            {saved ? "Saved to this preview" : "Save for later"}
                          </button>
                        </article>
                      );
                    })}
                  </div>
                ) : <AdminEmptyState description="Try another search or check back when more illustrative materials are added." title="No matching sample materials" />}
              </>
            ) : section.slug === "announcements" ? (
              <>
                <label className="preview-search">
                  <span>Search sample announcements</span>
                  <input onChange={(event) => setQuery(event.target.value)} placeholder="Search updates" type="search" value={query} />
                </label>
                {visibleAnnouncements.length ? (
                  <div className="student-announcement-list">
                    {visibleAnnouncements.map((record) => {
                      const read = studentReadAnnouncementIds.includes(record.id);
                      return (
                        <article className="student-announcement-card" key={record.id}>
                          <div><p className="admin-eyebrow">{record.audience} · {record.published}</p><h3><Link href={`/student/announcements/${record.id}`}>{record.title}</Link></h3><p>{record.message}</p></div>
                          <button aria-pressed={read} className="student-action-button" onClick={() => toggleStudentAnnouncementRead(record.id)} type="button">{read ? "Read" : "Mark as read"}</button>
                        </article>
                      );
                    })}
                  </div>
                ) : <AdminEmptyState description="Try a different search term." title="No matching announcements" />}
              </>
            ) : section.slug === "fees" ? (
              <>
                <PreviewDataTable columns={section.columns ?? []} rows={visibleRows} />
                {visibleRows.some((row) => row[3] === "Sample paid") ? (
                  <div className="student-receipt-preview">
                    <button className="student-action-button" onClick={() => setReceiptId(receiptId ? "" : historicPayments[0].id)} type="button">
                      {receiptId ? "Close sample receipt" : "View sample receipt"}
                    </button>
                    {receiptId ? <p role="status">Illustrative receipt {historicPayments[0].reference}: {historicPayments[0].feeItem}, {formatAmount(historicPayments[0].amount)} paid {historicPayments[0].date}. This is not a payment confirmation.</p> : null}
                  </div>
                ) : null}
              </>
            ) : section.slug === "assignments" ? (
              <>
                <label className="preview-search">
                  <span>Search sample assignments</span>
                  <input onChange={(event) => setQuery(event.target.value)} placeholder="Search assignments" type="search" value={query} />
                </label>
                {visibleActivities.length ? (
                  <div className="student-assignment-list">
                    {visibleActivities.map((activity) => {
                      const reviewed = studentReviewedActivityIds.includes(activity.id);
                      return (
                        <article className="student-assignment-card" key={activity.id}>
                          <div>
                            <p className="admin-eyebrow">{activity.className} · Due {activity.dueDate}</p>
                            <h3><Link href={`/student/assignments/${activity.id}`}>{activity.title}</Link></h3>
                            <p>{reviewed ? "Reviewed in this preview" : activity.status}</p>
                          </div>
                          <button aria-pressed={reviewed} className="student-action-button" onClick={() => toggleStudentActivityReviewed(activity.id)} type="button">
                            {reviewed ? "Undo review mark" : "Mark reviewed"}
                          </button>
                        </article>
                      );
                    })}
                  </div>
                ) : <AdminEmptyState description="Try a different search or check back when more sample activities are available." title="No matching assignments" />}
              </>
            ) : (
              <PreviewDataTable columns={section.columns ?? []} rowHrefs={rowHrefs} rows={visibleRows} />
            )}
          </section>
        </>
      )}
    </div>
  );
}
