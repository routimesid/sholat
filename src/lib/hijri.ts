import type { HijriDate } from "@/types";

export interface SimpleHijriDate {
  day: number;
  month: number;
  year: number;
}

export const HIJRI_MONTHS_ID = [
  "Muharram",
  "Safar",
  "Rabi'ul Awal",
  "Rabi'ul Akhir",
  "Jumadil Awal",
  "Jumadil Akhir",
  "Rajab",
  "Sya'ban",
  "Ramadhan",
  "Syawal",
  "Dzulqa'dah",
  "Dzulhijjah",
] as const;

export const HIJRI_MONTHS_AR = [
  "مُحَرَّم",
  "صَفَر",
  "رَبِيع الأَوَّل",
  "رَبِيع الثَّانِي",
  "جُمَادَى الأُولَى",
  "جُمَادَى الآخِرَة",
  "رَجَب",
  "شَعْبَان",
  "رَمَضَان",
  "شَوَّال",
  "ذُو القَعْدَة",
  "ذُو الحِجَّة",
] as const;

export const WEEKDAYS_EN = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const WEEKDAYS_AR = [
  "الأَحَد",
  "الإِثْنَيْن",
  "الثُّلَاثَاء",
  "الأَرْبِعَاء",
  "الخَمِيس",
  "الجُمُعَة",
  "السَّبْت",
] as const;

/**
 * Kuwaiti tabular Islamic calendar fallback (accurate integer arithmetic).
 * Uses local calendar date (not UTC epoch) to prevent timezone drift.
 */
export function kuwaitiHijri(date: Date): SimpleHijriDate {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();

  // Gregorian date to Julian Day Number (integer at noon)
  const a = Math.floor((14 - m) / 12);
  const yAdj = y + 4800 - a;
  const mAdj = m + 12 * a - 3;
  const jd =
    d +
    Math.floor((153 * mAdj + 2) / 5) +
    365 * yAdj +
    Math.floor(yAdj / 4) -
    Math.floor(yAdj / 100) +
    Math.floor(yAdj / 400) -
    32045;

  // Kuwaiti algorithm (exact +10632 = 30 Hijri years, matching -30 at the end)
  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const rem = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - rem) / 5316) * Math.floor((50 * rem) / 17719) +
    Math.floor(rem / 5670) * Math.floor((43 * rem) / 15238);
  const adjRem =
    rem -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * adjRem) / 709);
  const day = adjRem - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;

  return { day, month, year };
}

let umalquraFormatter: Intl.DateTimeFormat | null | undefined;

function getUmalquraFormatter(): Intl.DateTimeFormat | null {
  if (umalquraFormatter !== undefined) return umalquraFormatter;
  try {
    const fmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "numeric",
      year: "numeric",
    });
    // Verify browser actually resolved islamic-umalqura (not Gregorian fallback)
    const resolvedCal = fmt.resolvedOptions().calendar;
    umalquraFormatter = resolvedCal.startsWith("islamic") ? fmt : null;
  } catch {
    umalquraFormatter = null;
  }
  return umalquraFormatter;
}

/**
 * Accurate offline Hijri date for a local Date using native Intl Umm al-Qura
 * calendar with exact Kuwaiti arithmetic fallback.
 */
export function getHijriDateLocal(date: Date = new Date()): SimpleHijriDate {
  // Normalize to local noon to avoid any DST/timezone boundary shifts
  const localNoon = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    12,
    0,
    0
  );

  const fmt = getUmalquraFormatter();
  if (fmt) {
    try {
      const parts = fmt.formatToParts(localNoon);
      const day = parseInt(parts.find((p) => p.type === "day")?.value ?? "", 10);
      const month = parseInt(parts.find((p) => p.type === "month")?.value ?? "", 10);
      const year = parseInt(parts.find((p) => p.type === "year")?.value ?? "", 10);
      if (
        !Number.isNaN(day) &&
        !Number.isNaN(month) &&
        !Number.isNaN(year) &&
        month >= 1 &&
        month <= 12 &&
        year > 1300
      ) {
        return { day, month, year };
      }
    } catch {
      // Fall through to Kuwaiti fallback
    }
  }

  return kuwaitiHijri(localNoon);
}

/**
 * Full offline HijriDate object (for offline fallback in AppBar & HijriCalendarPage).
 */
export function getFullOfflineHijriDate(date: Date = new Date()): HijriDate {
  const h = getHijriDateLocal(date);
  const weekdayIdx = date.getDay();
  const holidays: string[] = [];

  if (h.month === 1 && h.day === 1) holidays.push("Tahun Baru Islam");
  if (h.month === 1 && h.day === 10) holidays.push("Hari Asyura");
  if (h.month === 3 && h.day === 12) holidays.push("Maulid Nabi Muhammad ﷺ");
  if (h.month === 7 && h.day === 27) holidays.push("Isra' Mi'raj");
  if (h.month === 9 && h.day === 1) holidays.push("Awal Ramadhan");
  if (h.month === 9 && h.day === 17) holidays.push("Nuzulul Qur'an");
  if (h.month === 10 && h.day === 1) holidays.push("Hari Raya Idul Fitri");
  if (h.month === 12 && h.day === 9) holidays.push("Hari Arafah");
  if (h.month === 12 && h.day === 10) holidays.push("Hari Raya Idul Adha");

  return {
    day: h.day,
    month: h.month,
    monthName: HIJRI_MONTHS_ID[h.month - 1] ?? "",
    monthNameAr: HIJRI_MONTHS_AR[h.month - 1] ?? "",
    year: h.year,
    weekday: WEEKDAYS_EN[weekdayIdx],
    weekdayAr: WEEKDAYS_AR[weekdayIdx],
    holidays,
    gregorianWeekdayIndex: weekdayIdx,
  };
}

/**
 * Returns whether a Hijri date is one of the 5 days on which fasting is HARAM in Islam:
 * - 1 Syawal (Idul Fitri)
 * - 10 Dzulhijjah (Idul Adha)
 * - 11, 12, 13 Dzulhijjah (Hari Tasyrik)
 */
export function getForbiddenFastingInfo(hijri: {
  day: number;
  month: number;
}): { forbidden: boolean; reason?: string } {
  if (hijri.month === 10 && hijri.day === 1) {
    return {
      forbidden: true,
      reason: "Hari Raya Idul Fitri — haram berpuasa (1 Syawal)",
    };
  }
  if (hijri.month === 12 && hijri.day === 10) {
    return {
      forbidden: true,
      reason: "Hari Raya Idul Adha — haram berpuasa (10 Dzulhijjah)",
    };
  }
  if (hijri.month === 12 && hijri.day >= 11 && hijri.day <= 13) {
    return {
      forbidden: true,
      reason: `Hari Tasyrik (${hijri.day} Dzulhijjah) — haram berpuasa`,
    };
  }
  return { forbidden: false };
}

/**
 * Align flat list of HijriDate entries for a month into 7-column weeks (Sun..Sat)
 * with null leading/trailing cells so day 1 sits under its true weekday column.
 */
export function alignCalendarToWeeks(days: HijriDate[]): (HijriDate | null)[][] {
  if (days.length === 0) return [];
  const firstWeekday = days[0].gregorianWeekdayIndex ?? 0;
  const cells: (HijriDate | null)[] = Array(firstWeekday).fill(null);
  cells.push(...days);
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  const weeks: (HijriDate | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

/**
 * Build an offline Hijri calendar month grid using Intl Umm al-Qura / Kuwaiti fallback.
 */
export function buildOfflineHijriMonth(
  targetMonth: number,
  targetYear: number
): (HijriDate | null)[][] {
  // Approximate Gregorian start near target Hijri month/year
  const approxGregYear = Math.floor((targetYear - 1) * 0.970224 + 622);
  const start = new Date(approxGregYear - 1, 0, 1, 12, 0, 0);
  const end = new Date(approxGregYear + 2, 11, 31, 12, 0, 0);

  const days: HijriDate[] = [];
  const cursor = new Date(start);

  while (cursor <= end) {
    const h = getHijriDateLocal(cursor);
    if (h.year === targetYear && h.month === targetMonth) {
      days.push(getFullOfflineHijriDate(cursor));
    } else if (days.length > 0) {
      break;
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return alignCalendarToWeeks(days);
}
