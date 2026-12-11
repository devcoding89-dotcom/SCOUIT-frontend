"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { AdminSectionSlug } from "@/content/admin-sections";
import { useAuthSession } from "@/components/auth/auth-session-provider";
import {
  type AdminPreviewRecord,
} from "@/lib/mock/admin-preview-data";

type PreviewRecords = Record<AdminSectionSlug, AdminPreviewRecord[]>;

type AdminPreviewContextValue = {
  records: PreviewRecords;
  studentAttendance: AdminPreviewRecord[];
  isLiveMode: boolean;
  liveLoading: boolean;
  liveError: string | null;
  activities: AdminPreviewRecord[];
  materials: AdminPreviewRecord[];
  refreshLiveRecords: () => void;
  submitAttendance: (
    classId: string,
    lessonDate: string,
    entries: { studentId: string; status: string }[],
  ) => Promise<void>;
  addRecord: (
    section: AdminSectionSlug,
    record: AdminPreviewRecord,
  ) => Promise<void>;
  updateRecord: (
    section: AdminSectionSlug,
    record: AdminPreviewRecord,
  ) => Promise<void>;
  removeRecord: (
    section: AdminSectionSlug,
    recordId: string,
  ) => Promise<void>;
};

const AdminPreviewContext = createContext<AdminPreviewContextValue | null>(null);

const emptyLiveRecords: PreviewRecords = {
  students: [],
  teachers: [],
  classes: [],
  attendance: [],
  timetable: [],
  announcements: [],
  fees: [],
};
const emptyStudentAttendance: AdminPreviewRecord[] = [];

async function fetchBffJson(
  path: string,
  csrfToken: string,
  method: "GET" | "POST" | "PATCH" | "DELETE" = "GET",
  body?: Record<string, unknown>,
) {
  const response = await fetch(path, {
    method,
    cache: "no-store",
    headers: {
      "x-csrf-token": csrfToken,
      ...(body ? { "content-type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const json: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const msg =
      typeof json === "object" &&
      json !== null &&
      "error" in json &&
      typeof json.error === "string"
        ? json.error
        : `Request failed (${response.status})`;
    throw new Error(msg);
  }
  return json as Record<string, unknown>;
}

export function AdminPreviewProvider({ children }: { children: ReactNode }) {
  const { status, workspace, getCsrfToken } = useAuthSession();
  const isLiveMode = status === "authenticated" && workspace !== null;

  const [liveRecords, setLiveRecords] = useState<PreviewRecords>(emptyLiveRecords);
  const [activities, setActivities] = useState<AdminPreviewRecord[]>([]);
  const [materials, setMaterials] = useState<AdminPreviewRecord[]>([]);
  const [liveStudentAttendance, setLiveStudentAttendance] = useState<
    AdminPreviewRecord[]
  >([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const refreshLiveRecords = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    const csrf = getCsrfToken();
    if (!isLiveMode || !csrf || !workspace) return;
    let cancelled = false;

    const loadAll = async () => {
      const role = workspace.role;
      const [
        studentsRes,
        teachersRes,
        classesRes,
        timetableRes,
        attendanceRes,
        announcementsRes,
        feesRes,
        activitiesRes,
        materialsRes,
      ] = await Promise.all([
        role === "centre_admin" || role === "teacher" || role === "student"
          ? fetchBffJson("/api/centre/students", csrf)
          : Promise.resolve({ students: [] }),
        role === "centre_admin" || role === "teacher"
          ? fetchBffJson("/api/centre/teachers", csrf)
          : Promise.resolve({ teachers: [] }),
        role === "centre_admin" || role === "teacher" || role === "student"
          ? fetchBffJson("/api/centre/classes", csrf)
          : Promise.resolve({ classes: [] }),
        role === "centre_admin" || role === "teacher" || role === "student"
          ? fetchBffJson("/api/centre/timetable", csrf)
          : Promise.resolve({ sessions: [] }),
        role === "centre_admin" || role === "teacher" || role === "student"
          ? fetchBffJson("/api/centre/attendance", csrf)
          : Promise.resolve({
              sessions: [],
              studentEntries: [],
            }),
        fetchBffJson("/api/centre/announcements", csrf),
        role === "centre_admin" || role === "student"
          ? fetchBffJson("/api/centre/fees", csrf)
          : Promise.resolve({ fees: [] }),
        role === "centre_admin" || role === "teacher" || role === "student"
          ? fetchBffJson("/api/centre/activities", csrf)
          : Promise.resolve({ activities: [] }),
        role === "centre_admin" || role === "teacher" || role === "student"
          ? fetchBffJson("/api/centre/materials", csrf)
          : Promise.resolve({ materials: [] }),
      ]);

      if (cancelled) return;

      const rawStudents = Array.isArray(studentsRes.students)
        ? (studentsRes.students as Array<Record<string, unknown>>)
        : [];
      const rawTeachers = Array.isArray(teachersRes.teachers)
        ? (teachersRes.teachers as Array<Record<string, unknown>>)
        : [];
      const rawClasses = Array.isArray(classesRes.classes)
        ? (classesRes.classes as Array<Record<string, unknown>>)
        : [];
      const rawTimetable = Array.isArray(timetableRes.sessions)
        ? (timetableRes.sessions as Array<Record<string, unknown>>)
        : [];
      const rawAttendance = Array.isArray(attendanceRes.sessions)
        ? (attendanceRes.sessions as Array<Record<string, unknown>>)
        : [];
      const rawStudentEntries = Array.isArray(attendanceRes.studentEntries)
        ? (attendanceRes.studentEntries as Array<Record<string, unknown>>)
        : [];
      const rawAnnouncements = Array.isArray(announcementsRes.announcements)
        ? (announcementsRes.announcements as Array<Record<string, unknown>>)
        : [];
      const rawFees = Array.isArray(feesRes.fees)
        ? (feesRes.fees as Array<Record<string, unknown>>)
        : [];
      const rawActivities = Array.isArray(activitiesRes.activities)
        ? (activitiesRes.activities as Array<Record<string, unknown>>)
        : [];
      const rawMaterials = Array.isArray(materialsRes.materials)
        ? (materialsRes.materials as Array<Record<string, unknown>>)
        : [];

      const next: PreviewRecords = {
        students: rawStudents.map((s) => ({
          id: String(s.id ?? ""),
          membershipId: String(s.membershipId ?? ""),
          name: String(s.fullName ?? ""),
          email: String(s.email ?? ""),
          phone: String(s.phone ?? ""),
          pathway: String(s.learningPathway ?? ""),
          className: Array.isArray(s.classNames)
            ? s.classNames.map(String).join(", ")
            : "",
          status: String(s.status ?? "active"),
        })),
        teachers: rawTeachers.map((t) => ({
          id: String(t.id ?? ""),
          membershipId: String(t.membershipId ?? ""),
          name: String(t.fullName ?? ""),
          email: String(t.email ?? ""),
          phone: String(t.phone ?? ""),
          specialism: String(t.specialism ?? ""),
          classes: Array.isArray(t.classNames)
            ? t.classNames.map(String).join(", ")
            : "",
          status: String(t.status ?? "active"),
        })),
        classes: rawClasses.map((c) => ({
          id: String(c.id ?? ""),
          name: String(c.name ?? ""),
          subject: String(c.subject ?? ""),
          pathway: String(c.learningPathway ?? ""),
          teacher: String(c.teacherName ?? "Unassigned"),
          students: String(c.studentCount ?? "0"),
        })),
        attendance: rawAttendance.map((a) => ({
          id: String(a.id ?? ""),
          date: String(a.lessonDate ?? ""),
          className: String(a.className ?? ""),
          present: String(a.presentCount ?? 0),
          absent: String(a.absentCount ?? 0),
          status: String(a.status ?? "recorded"),
        })),
        timetable: rawTimetable.map((t) => ({
          id: String(t.id ?? ""),
          day: String(t.weekday ?? ""),
          time: String(t.startTime ?? ""),
          className: String(t.className ?? ""),
          teacher: String(t.teacherName ?? "Unassigned"),
          location: String(t.location ?? ""),
          subject: String(t.subject ?? ""),
        })),
        announcements: rawAnnouncements.map((a) => ({
          id: String(a.id ?? ""),
          title: String(a.title ?? ""),
          message: String(a.message ?? ""),
          audience: String(a.audience ?? "all_centre"),
          published: String(a.published_at ?? ""),
          status: String(a.status ?? "draft"),
        })),
        fees: rawFees.map((f) => ({
          id: String(f.id ?? ""),
          student: String(f.studentName ?? ""),
          feeItem: String(f.feeItem ?? ""),
          dueDate: String(f.dueDate ?? ""),
          amount: String(f.amountNgn ?? 0),
          status: String(f.status ?? "outstanding"),
        })),
      };

      setLiveRecords(next);
      setActivities(
        rawActivities.map((activity) => {
          const submission =
            typeof activity.mySubmission === "object" &&
            activity.mySubmission !== null
              ? (activity.mySubmission as Record<string, unknown>)
              : null;
          return {
            id: String(activity.id ?? ""),
            classId: String(activity.classId ?? ""),
            className: String(activity.className ?? ""),
            title: String(activity.title ?? ""),
            instructions: String(activity.instructions ?? ""),
            dueDate: String(activity.dueDate ?? ""),
            submissionCount: String(activity.submissionCount ?? 0),
            submissionStatus: String(submission?.status ?? "not_submitted"),
          };
        }),
      );
      setMaterials(
        rawMaterials.map((material) => ({
          id: String(material.id ?? ""),
          classId: String(material.class_id ?? ""),
          subject: String(material.subject ?? ""),
          title: String(material.title ?? ""),
          kind: String(material.kind ?? ""),
          description: String(material.description ?? ""),
          contentExcerpt: String(material.content_excerpt ?? ""),
        })),
      );
      setLiveStudentAttendance(
        rawStudentEntries.map((entry, index) => ({
          id: String(entry.sessionId ?? index),
          studentId: workspace.userId,
          student: workspace.profile.displayName ?? "Student",
          date: String(entry.lessonDate ?? ""),
          className: String(entry.className ?? ""),
          subject: String(entry.subject ?? ""),
          status: String(entry.status ?? ""),
        })),
      );
    };

    void Promise.resolve()
      .then(() => {
        if (cancelled) return;
        setLiveLoading(true);
        setLiveError(null);
        return loadAll();
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setLiveError(
            caught instanceof Error
              ? caught.message
              : "Could not load centre workspace records.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLiveLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [getCsrfToken, isLiveMode, reloadNonce, workspace]);

  const mutateLive = useCallback(async (action: () => Promise<unknown>) => {
    try {
      setLiveError(null);
      await action();
      setReloadNonce((n) => n + 1);
    } catch (caught) {
      const message =
        caught instanceof Error
          ? caught.message
          : "Could not save centre record.";
      setLiveError(message);
      throw new Error(message);
    }
  }, []);

  const records = isLiveMode ? liveRecords : emptyLiveRecords;
  const studentAttendance = isLiveMode
    ? liveStudentAttendance
    : emptyStudentAttendance;

  const value = useMemo<AdminPreviewContextValue>(
    () => ({
      records,
      studentAttendance,
      isLiveMode,
      liveLoading,
      liveError,
      activities: isLiveMode ? activities : [],
      materials: isLiveMode ? materials : [],
      refreshLiveRecords,
      submitAttendance: async (classId, lessonDate, entries) => {
        const csrf = getCsrfToken();
        if (!isLiveMode || !csrf) {
          throw new Error("A verified centre session is required.");
        }
        await mutateLive(() =>
          fetchBffJson("/api/centre/attendance", csrf, "POST", {
            classId,
            lessonDate,
            entries,
          }),
        );
      },
      addRecord: async (section, record) => {
        const csrf = getCsrfToken();
        if (isLiveMode && csrf) {
          await mutateLive(async () => {
            if (section === "students") {
              const cls = liveRecords.classes.find(
                (c) => c.name === record.className,
              );
              await fetchBffJson("/api/centre/students", csrf, "POST", {
                fullName: record.name,
                email: record.email || undefined,
                phone: record.phone || undefined,
                learningPathway: record.pathway || undefined,
                status: (record.status || "active").toLowerCase(),
                classId: cls?.id,
              });
            } else if (section === "teachers") {
              await fetchBffJson("/api/centre/teachers", csrf, "POST", {
                fullName: record.name,
                email: record.email || undefined,
                specialism: record.specialism || undefined,
                status: (record.status || "active").toLowerCase(),
              });
            } else if (section === "classes") {
              const teacher = liveRecords.teachers.find(
                (t) => t.name === record.teacher,
              );
              await fetchBffJson("/api/centre/classes", csrf, "POST", {
                name: record.name,
                subject: record.subject,
                learningPathway: record.pathway,
                teacherId: teacher?.id,
              });
            } else if (section === "timetable") {
              const cls = liveRecords.classes.find(
                (c) => c.name === record.className,
              );
              const teacher = liveRecords.teachers.find(
                (t) => t.name === record.teacher,
              );
              if (!cls) throw new Error("Select an existing class first.");
              await fetchBffJson("/api/centre/timetable", csrf, "POST", {
                classId: cls.id,
                teacherId: teacher?.id,
                weekday: record.day,
                startTime: record.time,
                subject: record.subject,
                location: record.location,
              });
            } else if (section === "announcements") {
              await fetchBffJson("/api/centre/announcements", csrf, "POST", {
                title: record.title,
                message: record.message,
                audience:
                  record.audience === "Students"
                    ? "students"
                    : record.audience === "Teachers"
                      ? "teachers"
                      : "all_centre",
                status: "published",
              });
            } else if (section === "fees") {
              const stu = liveRecords.students.find(
                (s) => s.name === record.student,
              );
              if (!stu) throw new Error("Select an existing student first.");
              await fetchBffJson("/api/centre/fees", csrf, "POST", {
                studentId: stu.id,
                feeItem: record.feeItem,
                amountNgn: Number(record.amount),
                dueDate: record.dueDate,
                status: "outstanding",
              });
            } else {
              throw new Error(`Creating ${section} is not supported by the backend.`);
            }
          });
          return;
        }
        throw new Error("A verified centre session is required.");
      },
      updateRecord: async (section, record) => {
        const csrf = getCsrfToken();
        if (isLiveMode && csrf) {
          await mutateLive(async () => {
            if (section === "students") {
              await fetchBffJson(
                `/api/centre/students/${record.id}`,
                csrf,
                "PATCH",
                {
                  fullName: record.name,
                  email: record.email || undefined,
                  phone: record.phone || undefined,
                  learningPathway: record.pathway || undefined,
                  status: (record.status || "active").toLowerCase(),
                },
              );
            } else if (section === "teachers") {
              await fetchBffJson(
                `/api/centre/teachers/${record.id}`,
                csrf,
                "PATCH",
                {
                  fullName: record.name,
                  email: record.email || undefined,
                  specialism: record.specialism || undefined,
                  status: (record.status || "active").toLowerCase(),
                },
              );
            } else if (section === "classes") {
              const teacher = liveRecords.teachers.find(
                (t) => t.name === record.teacher,
              );
              await fetchBffJson(
                `/api/centre/classes/${record.id}`,
                csrf,
                "PATCH",
                {
                  name: record.name,
                  subject: record.subject,
                  learningPathway: record.pathway,
                  teacherId: teacher?.id ?? null,
                },
              );
            } else {
              throw new Error(`Updating ${section} is not supported by the backend.`);
            }
          });
          return;
        }
        throw new Error("A verified centre session is required.");
      },
      removeRecord: async (section, recordId) => {
        const csrf = getCsrfToken();
        if (isLiveMode && csrf) {
          await mutateLive(async () => {
            if (section === "students") {
              await fetchBffJson(
                `/api/centre/students/${recordId}`,
                csrf,
                "DELETE",
              );
            } else if (section === "teachers") {
              await fetchBffJson(
                `/api/centre/teachers/${recordId}`,
                csrf,
                "DELETE",
              );
            } else if (section === "classes") {
              await fetchBffJson(
                `/api/centre/classes/${recordId}`,
                csrf,
                "DELETE",
              );
            } else if (section === "timetable") {
              await fetchBffJson(
                `/api/centre/timetable/${recordId}`,
                csrf,
                "DELETE",
              );
            } else {
              throw new Error(`Removing ${section} is not supported by the backend.`);
            }
          });
          return;
        }
        throw new Error("A verified centre session is required.");
      },
    }),
    [
      getCsrfToken,
      isLiveMode,
      liveError,
      liveLoading,
      liveRecords,
      activities,
      materials,
      mutateLive,
      records,
      refreshLiveRecords,
      studentAttendance,
    ],
  );

  return (
    <AdminPreviewContext.Provider value={value}>
      {isLiveMode && liveError ? (
        <div className="preview-data-notice" role="alert">
          <p>Could not load live centre records: {liveError}</p>
          <button onClick={refreshLiveRecords} type="button">Retry</button>
        </div>
      ) : null}
      {children}
    </AdminPreviewContext.Provider>
  );
}

export function useAdminPreview() {
  const context = useContext(AdminPreviewContext);
  if (!context) {
    throw new Error("useAdminPreview must be used inside AdminPreviewProvider");
  }
  return context;
}
