"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import type { AdminSectionSlug } from "@/content/admin-sections";
import { useAuthSession } from "@/components/auth/auth-session-provider";
import {
  initialAdminPreviewData,
  initialStudentAttendancePreview,
  type AdminPreviewRecord,
} from "@/lib/mock/admin-preview-data";

type PreviewRecords = Record<AdminSectionSlug, AdminPreviewRecord[]>;

type AdminPreviewContextValue = {
  records: PreviewRecords;
  studentAttendance: AdminPreviewRecord[];
  isLiveMode: boolean;
  liveLoading: boolean;
  liveError: string | null;
  refreshLiveRecords: () => void;
  studentReadAnnouncementIds: string[];
  studentSavedResourceIds: string[];
  studentReviewedActivityIds: string[];
  teacherReadAnnouncementIds: string[];
  addStudentAttendance: (record: AdminPreviewRecord) => void;
  addRecord: (section: AdminSectionSlug, record: AdminPreviewRecord) => void;
  updateRecord: (section: AdminSectionSlug, record: AdminPreviewRecord) => void;
  removeRecord: (section: AdminSectionSlug, recordId: string) => void;
  toggleStudentAnnouncementRead: (id: string) => void;
  toggleStudentResourceSaved: (id: string) => void;
  toggleStudentActivityReviewed: (id: string) => void;
  toggleTeacherAnnouncementRead: (id: string) => void;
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

function synchronizeRelationships(records: PreviewRecords): PreviewRecords {
  const classes: AdminPreviewRecord[] = records.classes.map((classRecord) => ({
    ...classRecord,
    students: String(
      records.students.filter(
        (student) => student.className === classRecord.name,
      ).length,
    ),
  }));
  const teachers = records.teachers.map((teacher) => ({
    ...teacher,
    classes: classes
      .filter((classRecord) => classRecord.teacher === teacher.name)
      .map((classRecord) => classRecord.name)
      .join(", "),
  }));

  return { ...records, classes, teachers };
}

function toggleId(
  setIds: Dispatch<SetStateAction<string[]>>,
  id: string,
) {
  setIds((current) =>
    current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id],
  );
}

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

  const [previewRecords, setPreviewRecords] = useState<PreviewRecords>(() =>
    synchronizeRelationships(initialAdminPreviewData),
  );
  const [liveRecords, setLiveRecords] = useState<PreviewRecords>(emptyLiveRecords);
  const [liveStudentAttendance, setLiveStudentAttendance] = useState<
    AdminPreviewRecord[]
  >([]);
  const [previewStudentAttendance, setPreviewStudentAttendance] = useState(
    initialStudentAttendancePreview,
  );
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [studentReadAnnouncementIds, setStudentReadAnnouncementIds] = useState<string[]>([]);
  const [studentSavedResourceIds, setStudentSavedResourceIds] = useState<string[]>([]);
  const [studentReviewedActivityIds, setStudentReviewedActivityIds] = useState<string[]>([]);
  const [teacherReadAnnouncementIds, setTeacherReadAnnouncementIds] = useState<string[]>([]);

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
      ] = await Promise.all([
        role === "centre_admin" || role === "teacher" || role === "student"
          ? fetchBffJson("/api/centre/students", csrf).catch(() => ({ students: [] }))
          : Promise.resolve({ students: [] }),
        role === "centre_admin"
          ? fetchBffJson("/api/centre/teachers", csrf).catch(() => ({ teachers: [] }))
          : Promise.resolve({ teachers: [] }),
        role === "centre_admin" || role === "teacher" || role === "student"
          ? fetchBffJson("/api/centre/classes", csrf).catch(() => ({ classes: [] }))
          : Promise.resolve({ classes: [] }),
        role === "centre_admin" || role === "teacher" || role === "student"
          ? fetchBffJson("/api/centre/timetable", csrf).catch(() => ({ sessions: [] }))
          : Promise.resolve({ sessions: [] }),
        role === "centre_admin" || role === "teacher" || role === "student"
          ? fetchBffJson("/api/centre/attendance", csrf).catch(() => ({
              sessions: [],
              studentEntries: [],
            }))
          : Promise.resolve({ sessions: [], studentEntries: [] }),
        fetchBffJson("/api/centre/announcements", csrf).catch(() => ({
          announcements: [],
        })),
        role === "centre_admin" || role === "student"
          ? fetchBffJson("/api/centre/fees", csrf).catch(() => ({ fees: [] }))
          : Promise.resolve({ fees: [] }),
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

      const next: PreviewRecords = {
        students: rawStudents.map((s) => ({
          id: String(s.id ?? ""),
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

  const mutateLive = useCallback(
    async (
      action: () => Promise<unknown>,
    ) => {
      try {
        setLiveError(null);
        await action();
        setReloadNonce((n) => n + 1);
      } catch (caught) {
        setLiveError(
          caught instanceof Error
            ? caught.message
            : "Could not save centre record.",
        );
      }
    },
    [],
  );

  const records = isLiveMode ? liveRecords : previewRecords;
  const studentAttendance = isLiveMode
    ? liveStudentAttendance
    : previewStudentAttendance;

  const value = useMemo<AdminPreviewContextValue>(
    () => ({
      records,
      studentAttendance,
      isLiveMode,
      liveLoading,
      liveError,
      refreshLiveRecords,
      studentReadAnnouncementIds,
      studentSavedResourceIds,
      studentReviewedActivityIds,
      teacherReadAnnouncementIds,
      addStudentAttendance: (record) => {
        if (!isLiveMode) {
          setPreviewStudentAttendance((current) => [record, ...current]);
        }
      },
      toggleStudentAnnouncementRead: (id) =>
        toggleId(setStudentReadAnnouncementIds, id),
      toggleStudentResourceSaved: (id) =>
        toggleId(setStudentSavedResourceIds, id),
      toggleStudentActivityReviewed: (id) =>
        toggleId(setStudentReviewedActivityIds, id),
      toggleTeacherAnnouncementRead: (id) =>
        toggleId(setTeacherReadAnnouncementIds, id),
      addRecord: (section, record) => {
        const csrf = getCsrfToken();
        if (isLiveMode && csrf) {
          void mutateLive(async () => {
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
            }
          });
          return;
        }
        setPreviewRecords((current) =>
          synchronizeRelationships({
            ...current,
            [section]: [record, ...current[section]],
          }),
        );
      },
      updateRecord: (section, record) => {
        const csrf = getCsrfToken();
        if (isLiveMode && csrf) {
          void mutateLive(async () => {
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
            }
          });
          return;
        }
        const previousRecord = previewRecords[section].find(
          (item) => item.id === record.id,
        );
        setPreviewRecords((current) => {
          const next: PreviewRecords = {
            ...current,
            [section]: current[section].map((item) =>
              item.id === record.id ? record : item,
            ),
          };
          if (previousRecord && section === "students") {
            next.fees = current.fees.map((fee) =>
              fee.student === previousRecord.name
                ? { ...fee, student: record.name }
                : fee,
            );
          }
          if (previousRecord && section === "teachers") {
            next.classes = current.classes.map((classRecord) =>
              classRecord.teacher === previousRecord.name
                ? { ...classRecord, teacher: record.name }
                : classRecord,
            );
            next.timetable = current.timetable.map((entry) =>
              entry.teacher === previousRecord.name
                ? { ...entry, teacher: record.name }
                : entry,
            );
          }
          if (previousRecord && section === "classes") {
            next.students = current.students.map((student) =>
              student.className === previousRecord.name
                ? { ...student, className: record.name }
                : student,
            );
          }
          return synchronizeRelationships(next);
        });
      },
      removeRecord: (section, recordId) => {
        const csrf = getCsrfToken();
        if (isLiveMode && csrf) {
          void mutateLive(async () => {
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
            }
          });
          return;
        }
        setPreviewRecords((current) =>
          synchronizeRelationships({
            ...current,
            [section]: current[section].filter((item) => item.id !== recordId),
          }),
        );
      },
    }),
    [
      getCsrfToken,
      isLiveMode,
      liveError,
      liveLoading,
      liveRecords,
      mutateLive,
      previewRecords,
      records,
      refreshLiveRecords,
      studentAttendance,
      studentReadAnnouncementIds,
      studentReviewedActivityIds,
      studentSavedResourceIds,
      teacherReadAnnouncementIds,
    ],
  );

  return (
    <AdminPreviewContext.Provider value={value}>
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
