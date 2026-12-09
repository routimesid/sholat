import { describe, it, expect } from "vitest";
import {
  toLocalDateKey,
  parseLocalDateKey,
  addLocalDays,
  diffLocalDateKeys,
} from "../date-utils";

describe("date-utils (local timezone safety)", () => {
  it("formats local early morning (Subuh 04:30) as today, never UTC yesterday", () => {
    const subuhMorning = new Date(2026, 4, 26, 4, 30, 0); // May 26, 2026 04:30 local
    expect(toLocalDateKey(subuhMorning)).toBe("2026-05-26");
  });

  it("formats local late night (23:55) as today", () => {
    const lateNight = new Date(2026, 11, 9, 23, 55, 0);
    expect(toLocalDateKey(lateNight)).toBe("2026-12-09");
  });

  it("parses YYYY-MM-DD as local midnight without shifting day", () => {
    const d = parseLocalDateKey("2026-03-01");
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(2);
    expect(d.getDate()).toBe(1);
    expect(toLocalDateKey(d)).toBe("2026-03-01");
  });

  it("adds/subtracts local days accurately across month & leap boundaries", () => {
    const feb28 = new Date(2024, 1, 28);
    expect(toLocalDateKey(addLocalDays(feb28, 1))).toBe("2024-02-29");
    expect(toLocalDateKey(addLocalDays(feb28, 2))).toBe("2024-03-01");
    expect(toLocalDateKey(addLocalDays(new Date(2026, 0, 1), -1))).toBe(
      "2025-12-31"
    );
  });

  it("computes exact day differences between date keys", () => {
    expect(diffLocalDateKeys("2026-05-26", "2026-05-25")).toBe(1);
    expect(diffLocalDateKeys("2026-03-01", "2026-02-28")).toBe(1);
    expect(diffLocalDateKeys("2026-05-26", "2026-05-26")).toBe(0);
  });
});
