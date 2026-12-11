import { describe, expect, it } from "vitest";
import { compareWeekdayAndTime } from "@/lib/mock/admin-preview-data";

describe("workspace timetable utilities", () => {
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
