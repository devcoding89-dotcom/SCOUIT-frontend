export type StudentSection = {
  slug: string;
  label: string;
  marker: string;
  title: string;
  eyebrow: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;
  columns?: readonly string[];
};

export const studentSections = [
  {
    slug: "classes",
    label: "My classes & subjects",
    marker: "CL",
    title: "My classes and subjects",
    eyebrow: "Learning",
    description:
      "Review your enrolled classes, subjects and class information.",
    emptyTitle: "Your enrolled classes will appear here",
    emptyDescription:
      "Class and subject information is unavailable until your authenticated account is connected.",
    columns: ["Class", "Subject", "Teacher", "Learning information"],
  },
  {
    slug: "timetable",
    label: "My timetable",
    marker: "TT",
    title: "My timetable",
    eyebrow: "Weekly schedule",
    description:
      "Review lesson times, classes, subjects and locations for your week.",
    emptyTitle: "Your weekly timetable is unavailable",
    emptyDescription:
      "Your timetable will appear here when the backend verifies your enrolments and returns your authorized lessons.",
    columns: ["Day", "Time", "Class", "Subject", "Location"],
  },
  {
    slug: "attendance",
    label: "My attendance",
    marker: "AT",
    title: "My attendance",
    eyebrow: "Participation",
    description:
      "Review attendance history and summaries for your enrolled classes.",
    emptyTitle: "Attendance history is unavailable",
    emptyDescription:
      "Attendance information is private to your student account and has not been loaded.",
    columns: ["Date", "Class", "Subject", "Attendance status"],
  },
  {
    slug: "assignments",
    label: "Assignments & activities",
    marker: "AS",
    title: "Assignments and learning activities",
    eyebrow: "Your learning",
    description:
      "Review available activities, due dates and your submission status.",
    emptyTitle: "Your assignments will appear here",
    emptyDescription:
      "Assignment information and submission status are unavailable until your student account is authorized.",
    columns: ["Assignment", "Class", "Due date", "Submission status"],
  },
  {
    slug: "resources",
    label: "Learning resources",
    marker: "LR",
    title: "Learning resources and materials",
    eyebrow: "Study library",
    description:
      "Browse illustrative revision notes and learning materials for your enrolled classes.",
    emptyTitle: "Learning resources are unavailable",
    emptyDescription:
      "Sample materials will appear here when available for your enrolled subjects.",
  },
  {
    slug: "announcements",
    label: "Announcements",
    marker: "AN",
    title: "Announcements",
    eyebrow: "Centre updates",
    description:
      "Read centre announcements that are authorized for your account.",
    emptyTitle: "Announcements are unavailable",
    emptyDescription:
      "Centre updates will appear when the backend confirms which announcements you may access.",
    columns: ["Announcement", "Published", "Audience"],
  },
  {
    slug: "fees",
    label: "Fees & payments",
    marker: "FE",
    title: "Fees and payment history",
    eyebrow: "Student account",
    description:
      "Review your tuition information, payment history and any outstanding balance.",
    emptyTitle: "Fee and payment details are unavailable",
    emptyDescription:
      "Financial information is sensitive and will only appear after the backend verifies your own student account.",
    columns: ["Fee item", "Due date", "Amount", "Payment status"],
  },
] as const satisfies readonly StudentSection[];

export type StudentSectionSlug = (typeof studentSections)[number]["slug"];

export const getStudentSection = (slug: string) =>
  studentSections.find((section) => section.slug === slug);
