import { describe, expect, it } from "vitest";
import {
  compareWeekdayAndTime,
  initialAdminPreviewData as records,
  initialStudentAttendancePreview,
} from "@/lib/mock/admin-preview-data";

describe("illustrative workspace records", () => {
  it("keeps the initial student, teacher, class, schedule and fee links consistent", () => {
    const studentsByClass = new Map<string, number>();
    for (const student of records.students) {
      studentsByClass.set(
        student.className,
        (studentsByClass.get(student.className) ?? 0) + 1,
      );
    }

    const studentNames = new Set(records.students.map((student) => student.name));
    const studentIds = new Set(records.students.map((student) => student.id));
    const teacherNames = new Set(records.teachers.map((teacher) => teacher.name));
    const classesByName = new Map(
      records.classes.map((classRecord) => [classRecord.name, classRecord]),
    );

    for (const classRecord of records.classes) {
      expect(Number(classRecord.students)).toBe(
        studentsByClass.get(classRecord.name) ?? 0,
      );
      expect(teacherNames.has(classRecord.teacher)).toBe(true);
    }

    for (const lesson of records.timetable) {
      const classRecord = classesByName.get(lesson.className);
      expect(classRecord).toBeDefined();
      expect(lesson.teacher).toBe(classRecord?.teacher);
      expect(teacherNames.has(lesson.teacher)).toBe(true);
    }

    for (const fee of records.fees) {
      expect(studentNames.has(fee.student)).toBe(true);
    }

    for (const attendance of initialStudentAttendancePreview) {
      expect(studentIds.has(attendance.studentId)).toBe(true);
      expect(classesByName.has(attendance.className)).toBe(true);
      expect(
        records.students.some(
          (student) =>
            student.id === attendance.studentId &&
            student.className === attendance.className,
        ),
      ).toBe(true);
    }
  });

  it("sorts timetable entries by weekday order and then start time", () => {
    const unsorted = [
      { id: "fri", day: "Friday", time: "09:00" },
      { id: "mon-late", day: "Monday", time: "11:00" },
      { id: "mon-early", day: "Monday", time: "09:00" },
      { id: "wed", day: "Wednesday", time: "10:00" },
    ];

    expect(unsorted.sort(compareWeekdayAndTime).map((entry) => entry.id)).toEqual([
      "mon-early",
      "mon-late",
      "wed",
      "fri",
    ]);
  });
});
