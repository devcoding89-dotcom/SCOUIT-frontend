"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { AdminEmptyState, AdminPageHeader } from "@/components/admin/admin-ui";
import { PreviewDataTable } from "@/components/dashboard/preview-data-table";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { useAuthSession } from "@/components/auth/auth-session-provider";
import type { TeacherSection } from "@/content/teacher-sections";
import { compareWeekdayAndTime } from "@/lib/mock/admin-preview-data";

function TeacherAttendanceForm({
  classes,
  students,
  submitAttendance,
}: {
  classes: readonly Record<string, string>[];
  students: readonly Record<string, string>[];
  submitAttendance: (
    classId: string,
    lessonDate: string,
    entries: { studentId: string; status: string }[],
  ) => Promise<void>;
}) {
  const [classId, setClassId] = useState(classes[0]?.id ?? "");
  const [lessonDate, setLessonDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [statuses, setStatuses] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const selectedClass = classes.find((item) => item.id === classId);
  const roster = students.filter((student) =>
    (student.className ?? "")
      .split(",")
      .map((name) => name.trim())
      .includes(selectedClass?.name ?? ""),
  );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await submitAttendance(
        classId,
        lessonDate,
        roster.map((student) => ({
          studentId: student.id,
          status: (statuses[student.id] ?? "present").toLowerCase(),
        })),
      );
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Could not record attendance.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="teacher-filter-panel" onSubmit={submit}>
      <label>
        Assigned class
        <select
          onChange={(event) => setClassId(event.target.value)}
          required
          value={classId}
        >
          {classes.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Lesson date
        <input
          onChange={(event) => setLessonDate(event.target.value)}
          required
          type="date"
          value={lessonDate}
        />
      </label>
      {roster.length ? (
        <div className="teacher-attendance-roster">
          {roster.map((student) => (
            <label className="teacher-attendance-row" key={student.id}>
              <span>{student.name}</span>
              <select
                aria-label={`Attendance status for ${student.name}`}
                onChange={(event) =>
                  setStatuses((current) => ({
                    ...current,
                    [student.id]: event.target.value,
                  }))
                }
                value={statuses[student.id] ?? "present"}
              >
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="late">Late</option>
              </select>
            </label>
          ))}
        </div>
      ) : (
        <AdminEmptyState
          description="The backend returned no students enrolled in this class."
          title="Class roster unavailable"
        />
      )}
      {error ? <p role="alert">{error}</p> : null}
      <button
        className="admin-button"
        disabled={saving || !classId || !roster.length}
        type="submit"
      >
        {saving ? "Saving…" : "Record attendance"}
      </button>
    </form>
  );
}

export function TeacherSectionPage({ section }: { section: TeacherSection }) {
  const { workspace } = useAuthSession();
  const {
    records,
    activities,
    submitAttendance,
    liveLoading,
  } = useAdminPreview();
  const [query, setQuery] = useState("");
  const [dayFilter, setDayFilter] = useState("all");
  const teacher = records.teachers.find(
    (record) => record.membershipId === workspace?.membershipId,
  );
  const assignedClassNames = useMemo(
    () =>
      new Set(
        (teacher?.classes ?? "")
          .split(",")
          .map((name) => name.trim())
          .filter(Boolean),
      ),
    [teacher?.classes],
  );
  const assignedClasses = records.classes.filter(
    (record) =>
      record.teacher === teacher?.name || assignedClassNames.has(record.name),
  );
  const assignedNames = useMemo(
    () => new Set(assignedClasses.map((record) => record.name)),
    [assignedClasses],
  );
  const assignedStudents = records.students.filter((record) =>
    (record.className ?? "")
      .split(",")
      .map((name) => name.trim())
      .some((name) => assignedNames.has(name)),
  );
  const rows = useMemo(() => {
    switch (section.slug) {
      case "classes":
        return assignedClasses.map((record) => [
          record.name,
          record.subject,
          record.students,
        ]);
      case "students":
        return assignedStudents.map((record) => [
          record.name,
          record.className,
          record.pathway,
          record.status,
        ]);
      case "attendance":
        return records.attendance
          .filter((record) => assignedNames.has(record.className))
          .map((record) => [
            record.date,
            record.className,
            record.present,
            record.absent,
            record.status,
          ]);
      case "timetable":
        return records.timetable
          .filter(
            (record) =>
              assignedNames.has(record.className) &&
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
      case "activities":
        return activities.map((activity) => [
          activity.title,
          activity.className,
          activity.dueDate,
          activity.submissionCount,
        ]);
      case "announcements":
        return records.announcements.map((record) => [
          record.title,
          record.audience,
          record.published,
          record.status,
        ]);
    }
  }, [
    activities,
    assignedClasses,
    assignedNames,
    assignedStudents,
    dayFilter,
    records.announcements,
    records.attendance,
    records.timetable,
    section.slug,
  ]);
  const visibleRows = (rows ?? []).filter((row) =>
    row.join(" ").toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );

  if (!teacher && !liveLoading) {
    return (
      <div className="admin-page">
        <AdminPageHeader
          description="The backend has not returned a teacher record for this authenticated membership."
          eyebrow={section.eyebrow}
          title={section.title}
        />
        <AdminEmptyState
          description="Ask your centre administrator to link your active membership to a teacher profile."
          title="Teacher profile unavailable"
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
      {section.slug === "attendance" ? (
        <section className="admin-section" aria-label="Record class attendance">
          <h2>Record attendance</h2>
          <TeacherAttendanceForm
            classes={assignedClasses}
            students={assignedStudents}
            submitAttendance={submitAttendance}
          />
        </section>
      ) : null}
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
      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <p className="admin-eyebrow">{teacher?.name ?? "Teacher account"}</p>
            <h2>{section.label}</h2>
          </div>
          <span className="admin-record-count">{visibleRows.length} records</span>
        </div>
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
          <PreviewDataTable columns={section.columns ?? []} rows={visibleRows} />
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
