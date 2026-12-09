export type TeacherSection = {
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

export const teacherSections = [
  {
    slug: "classes",
    label: "My classes",
    marker: "CL",
    title: "My classes",
    eyebrow: "Teaching workspace",
    description:
      "View the classes assigned to you and review their subject information.",
    emptyTitle: "Assigned classes will appear here",
    emptyDescription:
      "Class assignments are unavailable until the backend can verify your teacher identity and permitted classes.",
    columns: ["Class", "Subject", "Schedule", "Students"],
  },
  {
    slug: "students",
    label: "My students",
    marker: "ST",
    title: "My students",
    eyebrow: "Learner support",
    description:
      "Find learners in your assigned classes and open permitted student information.",
    emptyTitle: "Students in your assigned classes will appear here",
    emptyDescription:
      "Student details are unavailable until backend authorization can restrict results to your assigned classes.",
    columns: ["Student", "Assigned class", "Learning pathway", "Status"],
  },
  {
    slug: "attendance",
    label: "Attendance",
    marker: "AT",
    title: "Attendance",
    eyebrow: "Class participation",
    description:
      "Select an assigned class, record attendance and review previous submissions.",
    emptyTitle: "Attendance history is unavailable",
    emptyDescription:
      "Attendance records can only be loaded and submitted through the protected attendance service.",
    columns: ["Date", "Class", "Present", "Absent", "Submission"],
  },
  {
    slug: "timetable",
    label: "Timetable",
    marker: "TT",
    title: "My timetable",
    eyebrow: "Teaching schedule",
    description:
      "Review your weekly lessons, subjects and assigned class locations.",
    emptyTitle: "Your weekly timetable is unavailable",
    emptyDescription:
      "Lesson information will appear when the backend returns the timetable for your assigned classes.",
    columns: ["Day", "Time", "Class", "Subject", "Location"],
  },
  {
    slug: "activities",
    label: "Assignments & activities",
    marker: "LA",
    title: "Assignments and learning activities",
    eyebrow: "Learning activities",
    description:
      "Review assigned activities, details, due dates and student submission status.",
    emptyTitle: "Assignments and activities are unavailable",
    emptyDescription:
      "Activity records and submission status require a protected backend connection.",
    columns: ["Activity", "Class", "Due date", "Submissions"],
  },
  {
    slug: "announcements",
    label: "Announcements",
    marker: "AN",
    title: "Announcements",
    eyebrow: "Centre communication",
    description:
      "Read centre announcements and updates relevant to your teaching work.",
    emptyTitle: "Centre announcements are unavailable",
    emptyDescription:
      "Announcements will appear here when the backend provides updates for your authorized teacher account.",
    columns: ["Announcement", "Audience", "Published", "Status"],
  },
] as const satisfies readonly TeacherSection[];

export type TeacherSectionSlug = (typeof teacherSections)[number]["slug"];

export const getTeacherSection = (slug: string) =>
  teacherSections.find((section) => section.slug === slug);
