import type { AdminSectionSlug } from "@/content/admin-sections";

export type AdminPreviewRecord = {
  id: string;
  [key: string]: string;
};

export type AdminPreviewField = {
  name: string;
  label: string;
  type?: "text" | "email" | "date" | "time" | "number";
  min?: number;
  required?: boolean;
  options?: readonly string[];
};

export type AdminPreviewDefinition = {
  fields: readonly AdminPreviewField[];
  columns: readonly { key: string; label: string }[];
};

export const adminPreviewDefinitions: Record<
  AdminSectionSlug,
  AdminPreviewDefinition
> = {
  students: {
    fields: [
      { name: "name", label: "Full name", required: true },
      { name: "email", label: "Email address", type: "email", required: true },
      { name: "pathway", label: "Learning pathway", required: true },
      {
        name: "className",
        label: "Assigned class",
        options: ["JSS 2 Blue", "SS 1 Gold", "WAEC Preparation"],
      },
      {
        name: "status",
        label: "Status",
        options: ["Active", "Pending", "Inactive"],
      },
    ],
    columns: [
      { key: "name", label: "Student" },
      { key: "pathway", label: "Learning pathway" },
      { key: "className", label: "Class" },
      { key: "status", label: "Status" },
    ],
  },
  teachers: {
    fields: [
      { name: "name", label: "Full name", required: true },
      { name: "email", label: "Email address", type: "email", required: true },
      { name: "specialism", label: "Subject specialism", required: true },
      {
        name: "status",
        label: "Status",
        options: ["Active", "Pending", "Inactive"],
      },
    ],
    columns: [
      { key: "name", label: "Teacher" },
      { key: "specialism", label: "Specialism" },
      { key: "classes", label: "Classes" },
      { key: "status", label: "Status" },
    ],
  },
  classes: {
    fields: [
      { name: "name", label: "Class name", required: true },
      { name: "subject", label: "Subject", required: true },
      { name: "pathway", label: "Learning pathway", required: true },
      {
        name: "teacher",
        label: "Assigned teacher",
        options: ["Unassigned"],
      },
    ],
    columns: [
      { key: "name", label: "Class" },
      { key: "pathway", label: "Learning pathway" },
      { key: "teacher", label: "Teacher" },
      { key: "students", label: "Students" },
    ],
  },
  attendance: {
    fields: [
      { name: "date", label: "Lesson date", type: "date", required: true },
      {
        name: "className",
        label: "Class",
        options: ["JSS 2 Blue", "SS 1 Gold", "WAEC Preparation"],
      },
      { name: "present", label: "Present", type: "number", min: 0, required: true },
      { name: "absent", label: "Absent", type: "number", min: 0, required: true },
      {
        name: "status",
        label: "Record status",
        options: ["Recorded locally", "Draft"],
      },
    ],
    columns: [
      { key: "date", label: "Date" },
      { key: "className", label: "Class" },
      { key: "present", label: "Present" },
      { key: "absent", label: "Absent" },
      { key: "status", label: "Record status" },
    ],
  },
  timetable: {
    fields: [
      {
        name: "day",
        label: "Day",
        options: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      },
      { name: "time", label: "Start time", type: "time", required: true },
      {
        name: "className",
        label: "Class",
        options: ["JSS 2 Blue", "SS 1 Gold", "WAEC Preparation"],
      },
      {
        name: "teacher",
        label: "Teacher",
        options: ["Adaeze Okafor", "Samuel Bello", "Mariam Yusuf"],
      },
      { name: "location", label: "Room or location", required: true },
      { name: "subject", label: "Subject", required: true },
    ],
    columns: [
      { key: "day", label: "Day" },
      { key: "time", label: "Time" },
      { key: "className", label: "Class" },
      { key: "teacher", label: "Teacher" },
      { key: "location", label: "Location" },
    ],
  },
  announcements: {
    fields: [
      { name: "title", label: "Announcement title", required: true },
      { name: "message", label: "Message", required: true },
      {
        name: "audience",
        label: "Audience",
        options: ["All centre", "Students", "Teachers"],
      },
      { name: "published", label: "Date", type: "date", required: true },
      {
        name: "status",
        label: "Status",
        options: ["Draft (local)", "Ready for review"],
      },
    ],
    columns: [
      { key: "title", label: "Announcement" },
      { key: "audience", label: "Audience" },
      { key: "published", label: "Date" },
      { key: "status", label: "Status" },
    ],
  },
  fees: {
    fields: [
      { name: "student", label: "Student name", required: true },
      { name: "feeItem", label: "Fee item", required: true },
      { name: "dueDate", label: "Due date", type: "date", required: true },
      { name: "amount", label: "Amount (NGN)", type: "number", required: true },
      {
        name: "status",
        label: "Payment status",
        options: ["Outstanding", "Needs verification", "Part-paid"],
      },
    ],
    columns: [
      { key: "student", label: "Student" },
      { key: "feeItem", label: "Fee item" },
      { key: "dueDate", label: "Due date" },
      { key: "amount", label: "Amount" },
      { key: "status", label: "Payment status" },
    ],
  },
};

const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export function compareWeekdayAndTime(
  left: AdminPreviewRecord,
  right: AdminPreviewRecord,
) {
  const leftDay = weekDays.indexOf(left.day);
  const rightDay = weekDays.indexOf(right.day);
  const dayDifference =
    (leftDay < 0 ? weekDays.length : leftDay) -
    (rightDay < 0 ? weekDays.length : rightDay);
  return dayDifference || (left.time ?? "").localeCompare(right.time ?? "");
}
