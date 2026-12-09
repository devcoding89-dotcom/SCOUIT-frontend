"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { AdminEmptyState, AdminPageHeader } from "@/components/admin/admin-ui";
import { PreviewDataTable } from "@/components/dashboard/preview-data-table";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import type { AdminPreviewRecord } from "@/lib/mock/admin-preview-data";
import { compareWeekdayAndTime } from "@/lib/mock/admin-preview-data";
import type { TeacherSection } from "@/content/teacher-sections";

const demoTeacherId = "tch-001";
const demoActivities = [
  { title: "Fractions practice", className: "JSS 2 Blue", dueDate: "2026-12-12", submissions: "1 of 2 demo learners" },
  { title: "Problem-solving worksheet", className: "JSS 2 Blue", dueDate: "2026-12-16", submissions: "0 of 2 demo learners" },
];

function TeacherAnnouncements({
  announcements,
  readIds,
  toggleRead,
}: {
  announcements: readonly AdminPreviewRecord[];
  readIds: readonly string[];
  toggleRead: (id: string) => void;
}) {
  if (!announcements.length) {
    return (
      <AdminEmptyState
        description="There are no illustrative announcements for this teaching workspace."
        title="No sample announcements"
      />
    );
  }

  return (
    <div className="teacher-announcement-list">
      {announcements.map((announcement) => {
        const isRead = readIds.includes(announcement.id);
        return (
          <article className="teacher-announcement-card" key={announcement.id}>
            <div className="teacher-announcement-copy">
              <p className="admin-eyebrow">{announcement.audience} · {announcement.published}</p>
              <h3>
                <Link href={`/teacher/announcements/${announcement.id}`}>
                  {announcement.title}
                </Link>
              </h3>
              <p>{announcement.message}</p>
            </div>
            <button
              aria-pressed={isRead}
              className="teacher-announcement-toggle"
              onClick={() => toggleRead(announcement.id)}
              type="button"
            >
              {isRead ? "Marked read" : "Mark as read"}
            </button>
          </article>
        );
      })}
    </div>
  );
}

function PreviewNotice() {
  return (
    <div className="preview-data-notice" role="note">
      <span aria-hidden="true">i</span>
      <p><strong>Teacher demo preview.</strong> Sample learner information and actions are local only. Attendance submissions are not sent to or saved by the backend.</p>
    </div>
  );
}

function newPreviewId() {
  return `demo-${globalThis.crypto.randomUUID()}`;
}

function TeacherAttendanceForm({
  className,
  classOptions,
  classes,
  students,
  addRecord,
  addStudentAttendance,
}: {
  className: string;
  classOptions: readonly string[];
  classes: readonly AdminPreviewRecord[];
  students: readonly AdminPreviewRecord[];
  addRecord: (section: "attendance", record: AdminPreviewRecord) => void;
  addStudentAttendance: (record: AdminPreviewRecord) => void;
}) {
  const [selectedClass, setSelectedClass] = useState(className);
  const [date, setDate] = useState("2026-12-08");
  const [statuses, setStatuses] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const activeClass = classOptions.includes(selectedClass)
    ? selectedClass
    : classOptions[0] ?? "";
  const classStudents = students.filter((student) => student.className === activeClass);
  const subject = classes.find((record) => record.name === activeClass)?.subject ?? "";

  function submitAttendance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeClass || classStudents.length === 0) {
      setNotice("No sample learners are assigned to this class; nothing was recorded.");
      return;
    }
    if (!window.confirm(`Record this attendance list in the local preview for ${activeClass}?`)) {
      return;
    }

    const submitted = classStudents.map((student) => ({
      student,
      status: statuses[student.id] ?? "Present",
    }));
    const present = submitted.filter((item) => item.status === "Present").length;
    const absent = submitted.length - present;
    addRecord("attendance", {
      id: newPreviewId(),
      date,
      className: activeClass,
      present: String(present),
      absent: String(absent),
      status: "Recorded locally",
    });
    for (const { student, status } of submitted) {
      addStudentAttendance({
        id: newPreviewId(),
        studentId: student.id,
        student: student.name,
        date,
        className: activeClass,
        subject,
        status,
      });
    }
    setNotice(`Attendance is recorded in this browser preview only: ${present} present, ${absent} absent. No backend submission was made.`);
  }

  return (
    <form aria-label="Record sample class attendance" className="teacher-preview-attendance" onSubmit={submitAttendance}>
      <div className="teacher-filter-panel">
        <label>
          Assigned sample class
          <select onChange={(event) => setSelectedClass(event.target.value)} required value={activeClass}>
            {classOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>
        <label>
          Lesson date
          <input onChange={(event) => setDate(event.target.value)} required type="date" value={date} />
        </label>
        <p>Choose an illustrative class and record a session-local roll call. This is not a real attendance submission.</p>
        <div className="teacher-attendance-roster">
          {!classStudents.length ? (
            <AdminEmptyState description="There are no demo learners assigned to the selected class." title="No sample learners" />
          ) : classStudents.map((student) => (
            <label className="teacher-attendance-row" key={student.id}>
              <span><strong>{student.name}</strong><small>{student.pathway}</small></span>
              <select
                aria-label={`Attendance status for ${student.name}`}
                onChange={(event) => setStatuses((current) => ({ ...current, [student.id]: event.target.value }))}
                value={statuses[student.id] ?? "Present"}
              >
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
              </select>
            </label>
          ))}
        </div>
        <div className="teacher-attendance-actions">
          <span>{classStudents.length} demo learner{classStudents.length === 1 ? "" : "s"}</span>
          <button className="admin-button" disabled={!classStudents.length} type="submit">Record in local preview</button>
        </div>
        {notice ? <p aria-live="polite" className="preview-action-notice" role="status">{notice}</p> : null}
      </div>
    </form>
  );
}

export function TeacherSectionPage({ section }: { section: TeacherSection }) {
  const {
    records,
    addRecord,
    addStudentAttendance,
    teacherReadAnnouncementIds,
    toggleTeacherAnnouncementRead,
  } = useAdminPreview();
  const [query, setQuery] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [dayFilter, setDayFilter] = useState("all");
  const teacher = records.teachers.find((record) => record.id === demoTeacherId);
  const assignedClasses = teacher
    ? records.classes.filter((record) => record.teacher === teacher.name)
    : [];
  const assignedClassNames = assignedClasses.map((record) => record.name);
  const classNames = new Set(assignedClassNames);
  const assignedStudents = records.students.filter((record) => classNames.has(record.className));
  const filteredStudents = assignedStudents.filter((record) =>
    (classFilter === "all" || record.className === classFilter) &&
    `${record.name} ${record.className} ${record.pathway} ${record.status}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );
  const visibleRows = (() => {
    switch (section.slug) {
      case "classes":
        return assignedClasses.map((record) => [
          record.name,
          record.subject,
          records.timetable.filter((lesson) => lesson.className === record.name).length + " sample lessons",
          record.students,
        ]);
      case "students":
        return filteredStudents.map((record) => [record.name, record.className, record.pathway, record.status]);
      case "attendance":
        return records.attendance
          .filter((record) => classNames.has(record.className))
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((record) => [record.date, record.className, record.present, record.absent, record.status]);
      case "timetable":
        return records.timetable
          .filter((record) => record.teacher === teacher?.name && (dayFilter === "all" || record.day === dayFilter))
          .sort(compareWeekdayAndTime)
          .map((record) => [record.day, record.time, record.className, record.subject, record.location]);
      case "activities":
        return demoActivities
          .filter((record) => classNames.has(record.className))
          .map((record) => [record.title, record.className, record.dueDate, record.submissions]);
      case "announcements":
        return records.announcements
          .filter((record) => ["All centre", "Teachers", ...classNames].includes(record.audience))
          .map((record) => [record.title, record.audience, record.published, record.status]);
      default:
        return [];
    }
  })();
  const assignedAnnouncements = records.announcements.filter((record) =>
    ["All centre", "Teachers", ...classNames].includes(record.audience),
  );
  const orderedAnnouncements = [...assignedAnnouncements].sort((a, b) =>
    b.published.localeCompare(a.published),
  );
  const rowHrefs = section.slug === "classes"
    ? assignedClasses.map((record) => `/teacher/classes/${record.id}`)
    : section.slug === "students"
      ? filteredStudents.map((record) => `/teacher/students/${record.id}`)
      : undefined;

  return (
    <div className="admin-page">
      <AdminPageHeader
        description={section.description}
        eyebrow={`${section.eyebrow} · demo preview`}
        title={section.title}
      />
      <PreviewNotice />
      {!teacher ? (
        <AdminEmptyState description="The illustrative teacher record has been removed. No real account data is connected." title="Sample teacher is unavailable" />
      ) : (
        <>
          {section.slug === "students" ? (
            <section aria-label="Search and filter sample learners" className="teacher-filter-panel">
              <label>
                Search assigned demo learners
                <input onChange={(event) => setQuery(event.target.value)} placeholder="Search name, class or status" type="search" value={query} />
              </label>
              <label>
                Assigned sample class
                <select onChange={(event) => setClassFilter(event.target.value)} value={classFilter}>
                  <option value="all">All assigned classes</option>
                  {assignedClassNames.map((name) => <option key={name} value={name}>{name}</option>)}
                </select>
              </label>
              <p>Search and filtering run only against the illustrative records in this session.</p>
            </section>
          ) : null}
          {section.slug === "timetable" ? (
            <section aria-label="Filter sample timetable" className="teacher-filter-panel teacher-timetable-filters">
              <label>
                Teaching day
                <select onChange={(event) => setDayFilter(event.target.value)} value={dayFilter}>
                  <option value="all">All scheduled days</option>
                  {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((day) => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
              </label>
              <p>Filter the illustrative weekly schedule. It is not connected to a live calendar.</p>
            </section>
          ) : null}
          {section.slug === "attendance" ? (
            <section aria-label="Sample attendance entry">
              <TeacherAttendanceForm
                addRecord={addRecord}
                addStudentAttendance={addStudentAttendance}
                className={assignedClassNames[0] ?? ""}
                classOptions={assignedClassNames}
                classes={assignedClasses}
                students={records.students}
              />
            </section>
          ) : null}
          {section.slug === "activities" ? (
            <p className="preview-workflow-note">Activity names and submission counts are illustrative. This preview does not accept or grade student work.</p>
          ) : null}
          <section aria-label={`${section.title} demo records`} className="admin-section">
            <div className="admin-section-heading">
              <div><p className="admin-eyebrow">Sample teacher · {teacher.name}</p><h2>{section.label}</h2></div>
              <span className="admin-record-count">
                {section.slug === "announcements"
                  ? `${orderedAnnouncements.length - teacherReadAnnouncementIds.filter((id) => orderedAnnouncements.some((item) => item.id === id)).length} unread · ${orderedAnnouncements.length} demo`
                  : `${visibleRows.length} demo record${visibleRows.length === 1 ? "" : "s"}`}
              </span>
            </div>
            {section.slug === "announcements" ? (
              <TeacherAnnouncements
                announcements={orderedAnnouncements}
                readIds={teacherReadAnnouncementIds}
                toggleRead={toggleTeacherAnnouncementRead}
              />
            ) : (
              <PreviewDataTable columns={section.columns ?? []} rowHrefs={rowHrefs} rows={visibleRows} />
            )}
          </section>
        </>
      )}
    </div>
  );
}
