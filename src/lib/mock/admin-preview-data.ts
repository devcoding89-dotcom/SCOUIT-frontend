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

export const initialAdminPreviewData: Record<
  AdminSectionSlug,
  AdminPreviewRecord[]
> = {
  students: [
    { id: "stu-001", name: "Tomi Adeyemi", email: "tomi.demo@example.test", phone: "+234 800 555 0101", pathway: "Secondary", className: "JSS 2 Blue", status: "Active" },
    { id: "stu-002", name: "Nneka Okoro", email: "nneka.demo@example.test", phone: "+234 800 555 0102", pathway: "Examination preparation", className: "WAEC Preparation", status: "Active" },
    { id: "stu-003", name: "Ibrahim Musa", email: "ibrahim.demo@example.test", phone: "+234 800 555 0103", pathway: "Secondary", className: "SS 1 Gold", status: "Pending" },
    { id: "stu-004", name: "Zara Bello", email: "zara.demo@example.test", phone: "+234 800 555 0104", pathway: "Basic education", className: "JSS 2 Blue", status: "Active" },
  ],
  teachers: [
    { id: "tch-001", name: "Adaeze Okafor", email: "adaeze.demo@example.test", specialism: "Mathematics", classes: "JSS 2 Blue", status: "Active" },
    { id: "tch-002", name: "Samuel Bello", email: "samuel.demo@example.test", specialism: "English language", classes: "SS 1 Gold", status: "Active" },
    { id: "tch-003", name: "Mariam Yusuf", email: "mariam.demo@example.test", specialism: "Integrated science", classes: "WAEC Preparation", status: "Pending" },
  ],
  classes: [
    { id: "cls-001", name: "JSS 2 Blue", subject: "Mathematics", pathway: "Basic education", teacher: "Adaeze Okafor", students: "2" },
    { id: "cls-002", name: "SS 1 Gold", subject: "English language", pathway: "Secondary", teacher: "Samuel Bello", students: "1" },
    { id: "cls-003", name: "WAEC Preparation", subject: "Integrated science", pathway: "Examination preparation", teacher: "Mariam Yusuf", students: "1" },
  ],
  attendance: [
    { id: "att-001", date: "2026-12-07", className: "JSS 2 Blue", present: "2", absent: "0", status: "Recorded locally" },
    { id: "att-002", date: "2026-12-07", className: "SS 1 Gold", present: "1", absent: "0", status: "Recorded locally" },
    { id: "att-003", date: "2026-12-06", className: "WAEC Preparation", present: "1", absent: "0", status: "Recorded locally" },
  ],
  timetable: [
    { id: "tt-001", day: "Monday", time: "09:00", className: "JSS 2 Blue", teacher: "Adaeze Okafor", location: "Room 2", subject: "Mathematics" },
    { id: "tt-002", day: "Monday", time: "11:00", className: "SS 1 Gold", teacher: "Samuel Bello", location: "Room 4", subject: "English language" },
    { id: "tt-003", day: "Tuesday", time: "10:00", className: "WAEC Preparation", teacher: "Mariam Yusuf", location: "Science room", subject: "Integrated science" },
    { id: "tt-004", day: "Wednesday", time: "13:00", className: "JSS 2 Blue", teacher: "Adaeze Okafor", location: "Room 2", subject: "Mathematics" },
  ],
  announcements: [
    { id: "ann-001", title: "Welcome to the new learning term", message: "We look forward to learning together this term.", audience: "All centre", published: "2026-12-01", status: "Ready for review" },
    { id: "ann-002", title: "WAEC preparation schedule", message: "The updated preparation timetable is available for review.", audience: "WAEC Preparation", published: "2026-12-03", status: "Draft (local)" },
  ],
  fees: [
    { id: "fee-001", student: "Tomi Adeyemi", feeItem: "Term tuition", dueDate: "2026-12-15", amount: "85000", status: "Outstanding" },
    { id: "fee-002", student: "Nneka Okoro", feeItem: "Examination preparation", dueDate: "2026-12-20", amount: "45000", status: "Needs verification" },
    { id: "fee-003", student: "Ibrahim Musa", feeItem: "Learning materials", dueDate: "2026-12-18", amount: "12000", status: "Part-paid" },
  ],
};

export const initialStudentAttendancePreview: AdminPreviewRecord[] = [
  { id: "roll-001", studentId: "stu-001", student: "Tomi Adeyemi", date: "2026-12-07", className: "JSS 2 Blue", subject: "Mathematics", status: "Present" },
  { id: "roll-002", studentId: "stu-001", student: "Tomi Adeyemi", date: "2026-12-04", className: "JSS 2 Blue", subject: "Mathematics", status: "Present" },
  { id: "roll-003", studentId: "stu-001", student: "Tomi Adeyemi", date: "2026-12-02", className: "JSS 2 Blue", subject: "Mathematics", status: "Absent" },
  { id: "roll-004", studentId: "stu-004", student: "Zara Bello", date: "2026-12-07", className: "JSS 2 Blue", subject: "Mathematics", status: "Present" },
  { id: "roll-005", studentId: "stu-002", student: "Nneka Okoro", date: "2026-12-07", className: "WAEC Preparation", subject: "Integrated science", status: "Present" },
  { id: "roll-006", studentId: "stu-003", student: "Ibrahim Musa", date: "2026-12-07", className: "SS 1 Gold", subject: "English language", status: "Present" },
];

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
