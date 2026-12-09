"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { AdminSectionSlug } from "@/content/admin-sections";
import {
  adminPreviewDefinitions,
  type AdminPreviewField,
  type AdminPreviewRecord,
} from "@/lib/mock/admin-preview-data";
import { useAdminPreview } from "@/components/admin/admin-preview-provider";
import { AdminPageHeader } from "@/components/admin/admin-ui";

type DialogState =
  | { kind: "create" }
  | { kind: "edit"; record: AdminPreviewRecord }
  | { kind: "details"; record: AdminPreviewRecord }
  | { kind: "payment" }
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
      "Review class attendance records and capture a session for local preview.",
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

const paymentFields: readonly AdminPreviewField[] = [
  { name: "student", label: "Student name", required: true },
  { name: "amount", label: "Amount received (NGN)", type: "number", required: true },
  { name: "paymentReference", label: "Reference or receipt note", required: true },
];

function createRecordId() {
  return `demo-${globalThis.crypto.randomUUID()}`;
}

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
  const isPayment = state.kind === "payment";
  const isEditing = state.kind === "edit";
  const isDetails = state.kind === "details";
  const currentRecord =
    state.kind === "edit" || state.kind === "details" ? state.record : null;
  const fields = isPayment
    ? paymentFields
    : adminPreviewDefinitions[section].fields;
  const title = isDetails
    ? "Record details"
    : isPayment
      ? "Record payment for review"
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const fields = Object.fromEntries(
      Array.from(formData.entries()).map(([key, value]) => [key, String(value).trim()]),
    ) as Record<string, string>;
    const nextRecord: AdminPreviewRecord = {
      id: currentRecord?.id ?? "",
      ...fields,
    };

    const relevantRecords = isPayment ? records.fees : records[section];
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
      setFormError(`A ${section === "classes" ? "class" : section.slice(0, -1)} with this name already exists in the preview.`);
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
      setFormError("A preview record already uses this email address.");
      return;
    }
    if (fields.amount && (!Number.isInteger(Number(fields.amount)) || Number(fields.amount) <= 0)) {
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
        setFormError("Choose a class with demo students before recording attendance.");
        return;
      }
      if (
        !Number.isInteger(present) ||
        !Number.isInteger(absent) ||
        present < 0 ||
        absent < 0 ||
        present + absent !== enrolledStudents
      ) {
        setFormError(`Present and absent counts must total the ${enrolledStudents} demo students assigned to ${fields.className}.`);
        return;
      }
    }
    if (section === "timetable") {
      const scheduledClass = records.classes.find(
        (record) => record.name === fields.className,
      );
      if (!scheduledClass) {
        setFormError("Choose an existing preview class for this session.");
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

    if (isPayment) {
      nextRecord.feeItem = "Payment recorded in local preview";
      nextRecord.dueDate = "Not applicable";
      nextRecord.status = "Needs verification";
    } else if (section === "announcements") {
      nextRecord.status = "Draft (local)";
    } else if (section === "attendance") {
      nextRecord.status = "Recorded locally";
    }

    if (isEditing && currentRecord) {
      updateRecord(section, { ...currentRecord, ...nextRecord });
    } else {
      addRecord(section, { ...nextRecord, id: createRecordId() });
    }
    close();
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
            <p className="admin-eyebrow">Session-only preview</p>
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
                  <p>No students are assigned in this local preview.</p>
                )}
              </section>
            ) : null}
          </>
        ) : (
          <form className="preview-form" onSubmit={handleSubmit}>
            {isPayment ? (
              <p className="preview-form-note">
                This only creates a local “Needs verification” entry. It does
                not confirm or process a payment.
              </p>
            ) : null}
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
              >
                Cancel
              </button>
              <button className="admin-button" type="submit">
                {isPayment
                  ? "Save as needs verification"
                  : isEditing
                    ? "Save preview changes"
                    : "Add to this preview"}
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
    .filter((record) => record.status === "Needs verification")
    .reduce((total, record) => total + Number(record.amount || 0), 0);
  const outstandingTotal = records.fees
    .filter((record) => record.status === "Outstanding")
    .reduce((total, record) => total + Number(record.amount || 0), 0);

  function openCreate() {
    setDialog({ kind: "create" });
  }

  function deleteRecord(record: AdminPreviewRecord) {
    if (!window.confirm(`Remove "${record.name ?? record.title ?? "this record"}" from this local preview?`)) {
      return;
    }
    removeRecord(section, record.id);
    setNotice("The record was removed from this session-only preview.");
  }

  return (
    <div className="admin-page">
      <AdminPageHeader
        action={
          section === "fees" ? (
            <div className="preview-header-actions">
              <button className="admin-button admin-button-secondary" onClick={openCreate} type="button">
                Add fee record
              </button>
              <button
                className="admin-button"
                onClick={() => setDialog({ kind: "payment" })}
                type="button"
              >
                Record payment
              </button>
            </div>
          ) : (
            <button className="admin-button" onClick={openCreate} type="button">
              <span aria-hidden="true">＋</span> {copy.addLabel}
            </button>
          )
        }
        description={copy.description}
        eyebrow={copy.eyebrow}
        title={copy.title}
      />

      <div className="preview-data-notice" role="status">
        <span aria-hidden="true">i</span>
        <p>
          <strong>Local demo data.</strong> Sample records are illustrative.
          Changes last only for this browser session and are not sent to or
          saved by the Stoics backend.
        </p>
      </div>
      {section === "fees" ? (
        <div className="preview-payment-warning" role="note">
          Payment records remain <strong>Needs verification</strong> until a
          real backend confirms them. This preview cannot verify or process
          payments.
        </div>
      ) : null}
      {notice ? (
        <p aria-live="polite" className="preview-action-notice" role="status">
          {notice}
        </p>
      ) : null}

      {section === "attendance" ? (
        <section aria-label="Attendance statistics from sample records" className="preview-summary-grid">
          <article><span>Present in sample records</span><strong>{attendanceTotals.present}</strong></article>
          <article><span>Absent in sample records</span><strong>{attendanceTotals.absent}</strong></article>
          <article><span>Sessions captured locally</span><strong>{records.attendance.length}</strong></article>
        </section>
      ) : null}
      {section === "fees" ? (
        <section aria-label="Fee record summary from sample data" className="preview-summary-grid">
          <article><span>Outstanding sample fees</span><strong>{formatCell("amount", String(outstandingTotal))}</strong></article>
          <article><span>Awaiting verification</span><strong>{formatCell("amount", String(needsVerificationTotal))}</strong></article>
          <article><span>Fee records in preview</span><strong>{records.fees.length}</strong></article>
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
                      <button
                        aria-label={`Edit ${record.name ?? record.title ?? "record"}`}
                        className="preview-row-action"
                        onClick={() => setDialog({ kind: "edit", record })}
                        type="button"
                      >
                        Edit
                      </button>
                      <button
                        aria-label={`Remove ${record.name ?? record.title ?? "record"}`}
                        className="preview-row-action is-danger"
                        onClick={() => deleteRecord(record)}
                        type="button"
                      >
                        Remove
                      </button>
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
                : "Add a preview record to explore this workspace. It will not be sent to the backend."}
            </p>
            {!query && statusFilter === "all" ? (
              <button className="admin-button" onClick={openCreate} type="button">
                {copy.addLabel}
              </button>
            ) : null}
          </div>
        )}
      </section>
      <p className="preview-workflow-note">
        {section === "announcements"
          ? "Announcements created here are drafts for interface review only; they are not published to students or teachers."
          : section === "attendance"
            ? "Attendance entries are local previews and are not official attendance submissions."
            : "This workspace is a frontend preview until authenticated backend services are connected."}
      </p>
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
