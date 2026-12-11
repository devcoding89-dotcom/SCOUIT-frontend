"use client";

import { useMemo, useState } from "react";
import { AdminEmptyState, AdminPageHeader } from "@/components/admin/admin-ui";
import { PreviewDataTable } from "@/components/dashboard/preview-data-table";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { useAuthSession } from "@/components/auth/auth-session-provider";
import type { StudentSection } from "@/content/student-sections";
import { compareWeekdayAndTime } from "@/lib/mock/admin-preview-data";

function formatAmount(value: string) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 0,
      }).format(amount)
    : value;
}

export function StudentSectionPage({ section }: { section: StudentSection }) {
  const { workspace } = useAuthSession();
  const { records, studentAttendance, activities, materials, liveLoading } =
    useAdminPreview();
  const [query, setQuery] = useState("");
  const [dayFilter, setDayFilter] = useState("all");
  const [feeFilter, setFeeFilter] = useState("all");
  const student = records.students.find(
    (record) => record.membershipId === workspace?.membershipId,
  );
  const classNames = useMemo(
    () =>
      new Set(
        (student?.className ?? "")
          .split(",")
          .map((name) => name.trim())
          .filter(Boolean),
      ),
    [student?.className],
  );
  const assignedClasses = records.classes.filter((record) =>
    classNames.has(record.name),
  );
  const rows = useMemo(() => {
    switch (section.slug) {
      case "classes":
        return assignedClasses.map((record) => [
          record.name,
          record.subject,
          record.teacher,
          record.pathway,
        ]);
      case "timetable":
        return records.timetable
          .filter(
            (record) =>
              classNames.has(record.className) &&
              (dayFilter === "all" || record.day === dayFilter),
          )
          .sort(compareWeekdayAndTime)
          .map((record) => [
            record.day,
            record.time,
            record.className,
            record.subject,
            record.location,
          ]);
      case "attendance":
        return [...studentAttendance]
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((record) => [
            record.date,
            record.className,
            record.subject,
            record.status,
          ]);
      case "assignments":
        return activities.map((activity) => [
          activity.title,
          activity.className,
          activity.dueDate,
          activity.submissionStatus === "not_submitted"
            ? "Not submitted"
            : activity.submissionStatus,
        ]);
      case "resources":
        return materials.map((material) => [
          material.subject,
          material.title,
          material.kind,
          material.description,
          material.contentExcerpt,
        ]);
      case "announcements":
        return records.announcements.map((record) => [
          record.title,
          record.published,
          record.audience,
          record.message,
        ]);
      case "fees":
        return records.fees
          .filter((record) => feeFilter === "all" || record.status === feeFilter)
          .map((record) => [
            record.feeItem,
            record.dueDate,
            formatAmount(record.amount),
            record.status,
          ]);
    }
  }, [
    activities,
    assignedClasses,
    classNames,
    dayFilter,
    feeFilter,
    materials,
    records.announcements,
    records.fees,
    records.timetable,
    section.slug,
    studentAttendance,
  ]);
  const visibleRows = (rows ?? []).filter((row) =>
    row.join(" ").toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );
  const columns = section.columns ?? [];

  if (!student && !liveLoading) {
    return (
      <div className="admin-page">
        <AdminPageHeader
          description="The backend has not returned a student record for this authenticated membership."
          eyebrow={section.eyebrow}
          title={section.title}
        />
        <AdminEmptyState
          description="Contact your centre administrator if you believe your account should be linked to a student record."
          title="Student record unavailable"
        />
      </div>
    );
  }

  return (
    <div className="admin-page">
      <AdminPageHeader
        description={section.description}
        eyebrow={section.eyebrow}
        title={section.title}
      />
      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <p className="admin-eyebrow">Verified student account</p>
            <h2>{section.label}</h2>
          </div>
          <span className="admin-record-count">{visibleRows.length} records</span>
        </div>
        {section.slug === "timetable" ? (
          <label className="preview-search">
            Teaching day
            <select
              onChange={(event) => setDayFilter(event.target.value)}
              value={dayFilter}
            >
              <option value="all">All days</option>
              {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(
                (day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ),
              )}
            </select>
          </label>
        ) : null}
        {section.slug === "fees" ? (
          <label className="preview-search">
            Payment status
            <select
              onChange={(event) => setFeeFilter(event.target.value)}
              value={feeFilter}
            >
              <option value="all">All statuses</option>
              {[...new Set(records.fees.map((fee) => fee.status))].map(
                (status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ),
              )}
            </select>
          </label>
        ) : null}
        <label className="preview-search">
          Search records
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search live records"
            type="search"
            value={query}
          />
        </label>
        {visibleRows.length ? (
          <PreviewDataTable columns={columns} rows={visibleRows} />
        ) : (
          <AdminEmptyState
            description={
              liveLoading
                ? "Loading records from your centre."
                : "No backend records are available for this section yet."
            }
            title={liveLoading ? "Loading" : "No records"}
          />
        )}
      </section>
    </div>
  );
}
