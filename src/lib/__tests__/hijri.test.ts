import { describe, it, expect } from "vitest";
import {
  getHijriDateLocal,
  kuwaitiHijri,
  getForbiddenFastingInfo,
  alignCalendarToWeeks,
  buildOfflineHijriMonth,
} from "../hijri";
import type { HijriDate } from "@/types";

describe("hijri calendar calculations", () => {
  it("computes accurate Hijri year (1447/1448 H, never off by 31 years)", () => {
    const ramadan2026 = getHijriDateLocal(new Date(2026, 2, 1)); // Mar 1, 2026
    expect(ramadan2026.year).toBe(1447);
    expect(ramadan2026.month).toBe(9); // Ramadhan

    const dec2026 = getHijriDateLocal(new Date(2026, 11, 9)); // Dec 9, 2026
    expect(dec2026.year).toBe(1448);
  });

  it("kuwaiti fallback computes accurate year (no 10632/30 bug)", () => {
    const h = kuwaitiHijri(new Date(2026, 2, 1));
    expect(h.year).toBe(1447);
    expect(h.month).toBe(9);
  });

  it("identifies all 5 forbidden fasting days in Islam", () => {
    expect(getForbiddenFastingInfo({ month: 10, day: 1 }).forbidden).toBe(true); // Idul Fitri
    expect(getForbiddenFastingInfo({ month: 12, day: 10 }).forbidden).toBe(true); // Idul Adha
    expect(getForbiddenFastingInfo({ month: 12, day: 11 }).forbidden).toBe(true); // Tasyrik 1
    expect(getForbiddenFastingInfo({ month: 12, day: 12 }).forbidden).toBe(true); // Tasyrik 2
    expect(getForbiddenFastingInfo({ month: 12, day: 13 }).forbidden).toBe(true); // Tasyrik 3

    // Valid fasting days
    expect(getForbiddenFastingInfo({ month: 12, day: 9 }).forbidden).toBe(false); // Arafah
    expect(getForbiddenFastingInfo({ month: 1, day: 10 }).forbidden).toBe(false); // Asyura
    expect(getForbiddenFastingInfo({ month: 10, day: 2 }).forbidden).toBe(false); // Syawal
    expect(getForbiddenFastingInfo({ month: 7, day: 13 }).forbidden).toBe(false); // Ayyamul Bidh Rajab
  });

  it("aligns calendar weeks so day 1 sits under its true weekday column", () => {
    const makeDay = (day: number, weekdayIdx: number): HijriDate => ({
      day,
      month: 6,
      monthName: "Jumadil Akhir",
      monthNameAr: "",
      year: 1448,
      weekday: "",
      weekdayAr: "",
      holidays: [],
      gregorianWeekdayIndex: weekdayIdx,
    });

    // Day 1 starts on Wednesday (index 3)
    const days = [makeDay(1, 3), makeDay(2, 4), makeDay(3, 5), makeDay(4, 6), makeDay(5, 0)];
    const weeks = alignCalendarToWeeks(days);

    expect(weeks).toHaveLength(2);
    expect(weeks[0][0]).toBeNull();
    expect(weeks[0][1]).toBeNull();
    expect(weeks[0][2]).toBeNull();
    expect(weeks[0][3]?.day).toBe(1);
    expect(weeks[0][6]?.day).toBe(4);
    expect(weeks[1][0]?.day).toBe(5);
    expect(weeks[1][6]).toBeNull();
  });

  it("builds a complete 29-30 day offline Hijri month grid", () => {
    const weeks = buildOfflineHijriMonth(9, 1447); // Ramadhan 1447 H
    const nonNullDays = weeks.flat().filter(Boolean);
    expect(nonNullDays.length).toBeGreaterThanOrEqual(29);
    expect(nonNullDays.length).toBeLessThanOrEqual(30);
    expect(nonNullDays[0]?.day).toBe(1);
  });
});
