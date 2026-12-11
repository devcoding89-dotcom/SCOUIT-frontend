export type AdminSection = {
  slug: string;
  shortLabel: string;
  title: string;
  eyebrow: string;
  description: string;
  actionLabel: string;
  columns: readonly string[];
  emptyTitle: string;
  emptyDescription: string;
};

export const adminSections = [
  {
    slug: "students",
    shortLabel: "Students",
    title: "Student management",
    eyebrow: "Learning community",
    description:
      "Review student records, enrolment details and learning pathways.",
    actionLabel: "Add student",
    columns: ["Student", "Learning pathway", "Class", "Status"],
    emptyTitle: "Student records will appear here",
    emptyDescription:
      "No student records were returned for this centre.",
  },
  {
    slug: "teachers",
    shortLabel: "Teachers",
    title: "Teacher management",
    eyebrow: "Teaching team",
    description:
      "Manage teacher profiles, assignments and teaching availability.",
    actionLabel: "Add teacher",
    columns: ["Teacher", "Specialism", "Classes", "Status"],
    emptyTitle: "Teacher records will appear here",
    emptyDescription:
      "No teacher records were returned for this centre.",
  },
  {
    slug: "classes",
    shortLabel: "Classes",
    title: "Class management",
    eyebrow: "Academic structure",
    description:
      "Organise learning groups, class assignments and enrolment capacity.",
    actionLabel: "Create class",
    columns: ["Class", "Learning pathway", "Teacher", "Students"],
    emptyTitle: "Classes will appear here",
    emptyDescription:
      "No classes were returned for this centre.",
  },
  {
    slug: "attendance",
    shortLabel: "Attendance",
    title: "Attendance management",
    eyebrow: "Daily operations",
    description:
      "Review attendance records and follow up on learner participation.",
    actionLabel: "Record attendance",
    columns: ["Date", "Class", "Present", "Absent"],
    emptyTitle: "Attendance records will appear here",
    emptyDescription:
      "No attendance records were returned for this centre.",
  },
  {
    slug: "timetable",
    shortLabel: "Timetable",
    title: "Timetable management",
    eyebrow: "Learning schedule",
    description:
      "Plan class sessions and coordinate teacher and room availability.",
    actionLabel: "Add session",
    columns: ["Day", "Time", "Class", "Teacher", "Location"],
    emptyTitle: "Timetable sessions will appear here",
    emptyDescription:
      "No timetable sessions were returned for this centre.",
  },
  {
    slug: "announcements",
    shortLabel: "Announcements",
    title: "Announcements",
    eyebrow: "Centre communication",
    description:
      "Prepare centre updates for the relevant student and teacher communities.",
    actionLabel: "Create announcement",
    columns: ["Announcement", "Audience", "Published", "Status"],
    emptyTitle: "Announcements will appear here",
    emptyDescription:
      "No announcements were returned for this centre.",
  },
  {
    slug: "fees",
    shortLabel: "Fees & payments",
    title: "Student fees and payments",
    eyebrow: "Centre finance",
    description:
      "Review fee schedules, payment records and outstanding balances.",
    actionLabel: "Record payment",
    columns: ["Student", "Fee item", "Due date", "Amount", "Payment status"],
    emptyTitle: "Fee and payment records will appear here",
    emptyDescription:
      "No fee records were returned for this centre.",
  },
] as const satisfies readonly AdminSection[];

export type AdminSectionSlug = (typeof adminSections)[number]["slug"];

export const getAdminSection = (slug: string) =>
  adminSections.find((section) => section.slug === slug);
