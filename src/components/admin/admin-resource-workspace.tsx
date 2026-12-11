"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { AdminSectionSlug } from "@/content/admin-sections";
import {
  adminPreviewDefinitions,
  type AdminPreviewRecord,
} from "@/lib/mock/admin-preview-data";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { AdminPageHeader } from "@/components/admin/admin-ui";

type DialogState =
  | { kind: "create" }
  | { kind: "edit"; record: AdminPreviewRecord }
  | { kind: "details"; record: AdminPreviewRecord }
  | null;

const sectionCopy: Record<
  AdminSectionSlug,
  { eyebrow: string; title: string; description: string; addLabel: string }
> = {
  students: {
    eyebrow: "Learning community",
    title: "Student management",
    description:
      "Review student profiles, learning pathways, class assignments and current status.",
    addLabel: "Register student",
  },
  teachers: {
    eyebrow: "Teaching team",
    title: "Teacher management",
    description:
      "Manage teacher profiles, subject specialisms, assignments and availability.",
    addLabel: "Register teacher",
  },
  classes: {
    eyebrow: "Academic structure",
    title: "Class management",
    description:
      "Organise learning groups, subjects, teacher assignments and enrolment.",
    addLabel: "Create class",
  },
  attendance: {
    eyebrow: "Daily operations",
    title: "Attendance management",
    description:
      "Review attendance sessions recorded by teachers. Administrator attendance entry is not yet available.",
    addLabel: "Record attendance",
  },
  timetable: {
    eyebrow: "Learning schedule",
    title: "Timetable management",
    description:
      "Plan sessions and coordinate teacher, class, subject and room availability.",
    addLabel: "Add session",
  },
  announcements: {
    eyebrow: "Centre communication",
    title: "Announcements",
    description:
      "Draft centre updates and choose the audience they are intended for.",
    addLabel: "Create announcement",
  },
  fees: {
    eyebrow: "Centre finance",
    title: "Fees and payments",
    description:
      "Review fee records, outstanding balances and payment verification status.",
    addLabel: "Add fee record",
  },
};

function formatCell(key: string, value: string) {
  if (key === "amount" && value && !Number.isNaN(Number(value))) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(Number(value));
  }
  return value || "—";
}

function RecordDialog({
  section,
  state,
  close,
}: {
  section: AdminSectionSlug;
  state: Exclude<DialogState, null>;
  close: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { addRecord, updateRecord } = useAdminPreview();
  const { records } = useAdminPreview();
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = state.kind === "edit";
  const isDetails = state.kind === "details";
  const currentRecord =
    state.kind === "edit" || state.kind === "details" ? state.record : null;
  const fields = adminPreviewDefinitions[section].fields;
  const title = isDetails
    ? "Record details"
    : isEditing
      ? `Edit ${sectionCopy[section].title.toLowerCase()}`
      : sectionCopy[section].addLabel;
  const classOptions = useMemo(
    () =>
      section === "classes"
        ? []
        : (records.classes ?? []).map((record) => record.name),
    [records.classes, section],
  );

  useEffect(() => {
    const element = dialogRef.current;
    if (element && !element.open) element.showModal();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const fields = Object.fromEntries(
      Array.from(formData.entries()).map(([key, value]) => [key, String(value).trim()]),
    ) as Record<string, string>;
    const nextRecord: AdminPreviewRecord = {
      id: currentRecord?.id ?? "",
      ...fields,
    };

    const relevantRecords = records[section];
    const identityField =
      section === "classes" ? "name" : section === "students" || section === "teachers" ? "name" : null;
    if (
      identityField &&
      relevantRecords.some(
        (record) =>
          record.id !== currentRecord?.id &&
          record[identityField]?.toLocaleLowerCase() ===
            fields[identityField]?.toLocaleLowerCase(),
      )
    ) {
      setFormError(`A ${section === "classes" ? "class" : section.slice(0, -1)} with this name already exists.`);
      return;
    }
    if (
      (section === "students" || section === "teachers") &&
      records[section].some(
        (record) =>
          record.id !== currentRecord?.id &&
          record.email?.toLocaleLowerCase() === fields.email?.toLocaleLowerCase(),
      )
    ) {
      setFormError("A centre record already uses this email address.");
      return;
    }
    if (section === "fees" && fields.amount && (!Number.isInteger(Number(fields.amount)) || Number(fields.amount) <= 0)) {
      setFormError("Enter an amount greater than zero using whole NGN.");
      return;
    }
    if (section === "attendance") {
      const attendanceClass = records.classes.find(
        (record) => record.name === fields.className,
      );
      const enrolledStudents = records.students.filter(
        (student) => student.className === fields.className,
      ).length;
      const present = Number(fields.present);
      const absent = Number(fields.absent);
      if (!attendanceClass || enrolledStudents === 0) {
        setFormError("Choose a class with enrolled students before recording attendance.");
        return;
      }
      if (
        !Number.isInteger(present) ||
        !Number.isInteger(absent) ||
        present < 0 ||
        absent < 0 ||
        present + absent !== enrolledStudents
      ) {
        setFormError(`Present and absent counts must total the ${enrolledStudents} students assigned to ${fields.className}.`);
        return;
      }
    }
    if (section === "timetable") {
      const scheduledClass = records.classes.find(
        (record) => record.name === fields.className,
      );
      if (!scheduledClass) {
        setFormError("Choose an existing class for this session.");
        return;
      }
      if (
        scheduledClass.teacher &&
        scheduledClass.teacher !== "Unassigned" &&
        scheduledClass.teacher !== fields.teacher
      ) {
        setFormError(`This class is assigned to ${scheduledClass.teacher}. Update the class assignment before scheduling another teacher.`);
        return;
      }
      const hasConflict = records.timetable.some(
        (record) =>
          record.id !== currentRecord?.id &&
          record.day === fields.day &&
          record.time === fields.time &&
          (record.className === fields.className ||
            (fields.teacher !== "Unassigned" &&
              record.teacher === fields.teacher)),
      );
      if (hasConflict) {
        setFormError("That class or teacher already has a session at this day and start time.");
        return;
      }
    }
    setFormError("");

    setIsSubmitting(true);
    try {
      if (isEditing && currentRecord) {
        await updateRecord(section, { ...currentRecord, ...nextRecord });
      } else {
        await addRecord(section, nextRecord);
      }
      close();
    } catch (caught) {
      setFormError(
        caught instanceof Error ? caught.message : "Could not save this record.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
      <dialog
        aria-labelledby="preview-dialog-title"
        aria-modal="true"
        className="preview-dialog"
        onClose={close}
        ref={dialogRef}
      >
        <div className="preview-dialog-heading">
          <div>
            <p className="admin-eyebrow">Centre record</p>
            <h2 id="preview-dialog-title">{title}</h2>
          </div>
          <button
            aria-label="Close dialog"
            className="preview-icon-button"
            onClick={close}
            type="button"
          >
            ×
          </button>
        </div>

        {isDetails && currentRecord ? (
          <>
            <dl className="preview-detail-grid">
              {Object.entries(currentRecord)
                .filter(([key]) => key !== "id")
                .map(([key, value]) => (
                  <div key={key}>
                    <dt>{key.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)}</dt>
                    <dd>{formatCell(key, value)}</dd>
                  </div>
                ))}
            </dl>
            {section === "classes" ? (
              <section aria-label="Students in class" className="preview-related-records">
                <h3>Students in this class</h3>
                {records.students.filter((student) => student.className === currentRecord.name).length > 0 ? (
                  <ul>
                    {records.students
                      .filter((student) => student.className === currentRecord.name)
                      .map((student) => (
                        <li key={student.id}>
                          <span>{student.name}</span>
                          <small>{student.status}</small>
                        </li>
                      ))}
                  </ul>
                ) : (
                  <p>No students are assigned to this class.</p>
                )}
              </section>
            ) : null}
          </>
        ) : (
          <form className="preview-form" onSubmit={handleSubmit}>
            {fields.map((field) => {
              const value = currentRecord?.[field.name] ?? "";
              let options = field.options;
              if (field.name === "className") {
                options = classOptions.length > 0 ? classOptions : ["Unassigned"];
              } else if (field.name === "teacher") {
                options = [
                  ...records.teachers.map((teacher) => teacher.name),
                  "Unassigned",
                ];
              } else if (field.name === "student") {
                options = records.students.map((student) => student.name);
              } else if (field.name === "audience") {
                options = [
                  "All centre",
                  "Students",
                  "Teachers",
                  ...classOptions,
                  "Unassigned",
                ];
              }
              if (value && options && !options.includes(value)) {
                options = [value, ...options];
              }

              return (
                <label className="preview-field" key={field.name}>
                  <span>{field.label}</span>
                  {options ? (
                    <select
                      defaultValue={value || options[0]}
                      name={field.name}
                      required={field.required}
                    >
                      {options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : field.name === "message" ? (
                    <textarea
                      defaultValue={value}
                      minLength={8}
                      name={field.name}
                      required={field.required}
                      rows={4}
                    />
                  ) : (
                    <input
                      defaultValue={value}
                      min={field.type === "number" ? (field.min ?? 1) : undefined}
                      step={field.type === "number" ? "1" : undefined}
                      name={field.name}
                      required={field.required}
                      type={field.type ?? "text"}
                    />
                  )}
                </label>
              );
            })}
            {formError ? <p className="preview-form-error" role="alert">{formError}</p> : null}
            <div className="preview-form-actions">
              <button
                className="admin-button admin-button-secondary"
                onClick={close}
                type="button"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button className="admin-button" disabled={isSubmitting} type="submit">
                {isSubmitting ? "Saving…" : isEditing ? "Save changes" : "Create record"}
              </button>
            </div>
          </form>
        )}
      </dialog>
  );
}

export function AdminResourceWorkspace({
  section,
}: {
  section: AdminSectionSlug;
}) {
  const { records, removeRecord } = useAdminPreview();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dialog, setDialog] = useState<DialogState>(null);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const definition = adminPreviewDefinitions[section];
  const copy = sectionCopy[section];
  const sourceRecords = records[section];
  const statuses = Array.from(
    new Set(sourceRecords.map((record) => record.status).filter(Boolean)),
  );
  const visibleRecords = sourceRecords.filter((record) => {
    const matchesQuery = Object.entries(record)
      .filter(([key]) => key !== "id")
      .some(([, value]) => value.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
    return (
      matchesQuery &&
      (statusFilter === "all" || record.status === statusFilter)
    );
  });
  const attendanceTotals = records.attendance.reduce(
    (totals, record) => ({
      present: totals.present + Number(record.present || 0),
      absent: totals.absent + Number(record.absent || 0),
    }),
    { present: 0, absent: 0 },
  );
  const needsVerificationTotal = records.fees
    .filter((record) => record.status.toLowerCase() === "needs_verification")
    .reduce((total, record) => total + Number(record.amount || 0), 0);
  const outstandingTotal = records.fees
    .filter((record) => record.status.toLowerCase() === "outstanding")
    .reduce((total, record) => total + Number(record.amount || 0), 0);
  const canEdit = ["students", "teachers", "classes"].includes(section);
  const canRemove = ["students", "teachers", "classes", "timetable"].includes(section);
  const canCreate = section !== "attendance";

  function openCreate() {
    setDialog({ kind: "create" });
  }

  async function deleteRecord(record: AdminPreviewRecord) {
    if (!window.confirm(`Remove "${record.name ?? record.title ?? "this record"}" from this centre?`)) {
      return;
    }
    setActionError("");
    try {
      await removeRecord(section, record.id);
      setNotice("Record removed.");
    } catch (caught) {
      setActionError(
        caught instanceof Error ? caught.message : "Could not remove this record.",
      );
    }
  }

  return (
    <div className="admin-page">
      <AdminPageHeader
        action={canCreate ? (
            <button className="admin-button" onClick={openCreate} type="button">
              <span aria-hidden="true">＋</span> {copy.addLabel}
            </button>
          ) : undefined}
        description={copy.description}
        eyebrow={copy.eyebrow}
        title={copy.title}
      />

      {section === "attendance" ? (
      <div className="preview-data-notice" role="status">
        <span aria-hidden="true">i</span>
        <p>
          <strong>Live centre records.</strong> This page displays attendance
          returned by the backend. Recording attendance is currently available
          in the teacher workspace.
        </p>
      </div>
      ) : null}
      {section === "fees" ? (
        <div className="preview-payment-warning" role="note">
          Fee records can be created, but payment processing and verification
          are not yet supported.
        </div>
      ) : null}
      {notice ? (
        <p aria-live="polite" className="preview-action-notice" role="status">
          {notice}
        </p>
      ) : null}
      {actionError ? (
        <p aria-live="assertive" className="preview-form-error" role="alert">
          {actionError}
        </p>
      ) : null}

      {section === "attendance" ? (
        <section aria-label="Attendance statistics" className="preview-summary-grid">
          <article><span>Present</span><strong>{attendanceTotals.present}</strong></article>
          <article><span>Absent</span><strong>{attendanceTotals.absent}</strong></article>
          <article><span>Sessions</span><strong>{records.attendance.length}</strong></article>
        </section>
      ) : null}
      {section === "fees" ? (
        <section aria-label="Fee record summary" className="preview-summary-grid">
          <article><span>Outstanding fees</span><strong>{formatCell("amount", String(outstandingTotal))}</strong></article>
          <article><span>Awaiting verification</span><strong>{formatCell("amount", String(needsVerificationTotal))}</strong></article>
          <article><span>Fee records</span><strong>{records.fees.length}</strong></article>
        </section>
      ) : null}

      <section aria-label={`${copy.title} filters`} className="preview-toolbar">
        <label className="preview-search">
          <span>Search records</span>
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${copy.title.toLowerCase()}`}
            type="search"
            value={query}
          />
        </label>
        {statuses.length > 0 ? (
          <label className="preview-filter">
            <span>Filter status</span>
            <select
              onChange={(event) => setStatusFilter(event.target.value)}
              value={statusFilter}
            >
              <option value="all">All statuses</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <span className="preview-result-count" aria-live="polite">
          {visibleRecords.length} {visibleRecords.length === 1 ? "record" : "records"}
        </span>
      </section>

      <section aria-label={`${copy.title} records`} className="preview-table-card">
        {visibleRecords.length > 0 ? (
          <div className="admin-table-scroll">
            <table className="admin-table preview-table">
              <thead>
                <tr>
                  {definition.columns.map((column) => (
                    <th key={column.key} scope="col">{column.label}</th>
                  ))}
                  <th scope="col"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {visibleRecords.map((record) => (
                  <tr key={record.id}>
                    {definition.columns.map((column) => (
                      <td key={column.key}>
                        {column.key === "status" ? (
                          <span className={`preview-status status-${record[column.key]?.toLowerCase().replace(/[^a-z]+/g, "-")}`}>
                            {formatCell(column.key, record[column.key] ?? "")}
                          </span>
                        ) : (
                          formatCell(column.key, record[column.key] ?? "")
                        )}
                      </td>
                    ))}
                    <td className="preview-row-actions">
                      <button
                        aria-label={`View ${record.name ?? record.title ?? "record"} details`}
                        className="preview-row-action"
                        onClick={() => setDialog({ kind: "details", record })}
                        type="button"
                      >
                        View
                      </button>
                      {canEdit ? (
                        <button
                          aria-label={`Edit ${record.name ?? record.title ?? "record"}`}
                          className="preview-row-action"
                          onClick={() => setDialog({ kind: "edit", record })}
                          type="button"
                        >
                          Edit
                        </button>
                      ) : null}
                      {canRemove ? (
                        <button
                          aria-label={`Remove ${record.name ?? record.title ?? "record"}`}
                          className="preview-row-action is-danger"
                          onClick={() => deleteRecord(record)}
                          type="button"
                        >
                          Remove
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="preview-empty-state">
            <span aria-hidden="true">⌕</span>
            <h2>{query || statusFilter !== "all" ? "No matching records" : `No ${copy.title.toLowerCase()} yet`}</h2>
            <p>
              {query || statusFilter !== "all"
                ? "Try another search or clear the status filter."
                : canCreate
                  ? "No records are available. Create a record to add it to this centre."
                  : "No records are available for this centre."}
            </p>
            {!query && statusFilter === "all" && canCreate ? (
              <button className="admin-button" onClick={openCreate} type="button">
                {copy.addLabel}
              </button>
            ) : null}
          </div>
        )}
      </section>
      {dialog ? (
        <RecordDialog
          close={() => setDialog(null)}
          section={section}
          state={dialog}
        />
      ) : null}
    </div>
  );
}
