import { describe, it, expect } from "vitest";
import { computeFastDays } from "@/lib/fasting";
import { getHijriDateLocal, getForbiddenFastingInfo } from "@/lib/hijri";

describe("PuasaSunnahPage computeFastDays (fiqh accuracy)", () => {
  it("never classifies any forbidden fasting day (1 Syawal, 10–13 Dzulhijjah) as sunnah", () => {
    // Scan the entire year 2026 (12 months)
    for (let month = 0; month < 12; month++) {
      const days = computeFastDays(2026, month);
      for (const item of days) {
        const hijri = getHijriDateLocal(item.date);
        const forbidden = getForbiddenFastingInfo(hijri);
        if (forbidden.forbidden) {
          expect(item.type).toBe("haram");
        } else {
          expect(item.type).not.toBe("haram");
          // Must never schedule sunnah fasts during Ramadhan (month 9)
          expect(hijri.month).not.toBe(9);
        }
      }
    }
  });

  it("correctly identifies Arafah (9 Dzulhijjah) as khusus and Idul Adha/Tasyrik (10-13 Dzulhijjah) as haram in May 2026", () => {
    const may2026 = computeFastDays(2026, 4); // May 2026 contains Dzulhijjah 1447
    const arafah = may2026.find((d) => d.label.includes("Puasa Arafah"));
    const haramDays = may2026.filter((d) => d.type === "haram");

    expect(arafah).toBeDefined();
    expect(arafah?.type).toBe("khusus");
    expect(getHijriDateLocal(arafah!.date)).toMatchObject({
      month: 12,
      day: 9,
    });
    // 10, 11, 12, 13 Dzulhijjah = 4 haram days
    expect(haramDays.length).toBeGreaterThanOrEqual(4);
    // Specifically verify 13 Dzulhijjah is marked haram, NOT Ayyamul Bidh
    const tasyrik3 = haramDays.find(
      (d) => getHijriDateLocal(d.date).day === 13
    );
    expect(tasyrik3).toBeDefined();
    expect(tasyrik3?.label).toBe("Hari Haram Berpuasa");
  });
});
