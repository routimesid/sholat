import type { HijriDate } from "@/types";
import {
  alignCalendarToWeeks,
  HIJRI_MONTHS_ID,
  WEEKDAYS_EN,
} from "@/lib/hijri";

const BASE_URL = "https://api.aladhan.com/v1";
const FETCH_TIMEOUT_MS = 8000;

function fetchWithTimeout(
  input: string,
  externalSignal?: AbortSignal,
  ms = FETCH_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }
  const timer = setTimeout(() => controller.abort(), ms);
  return fetch(input, { signal: controller.signal }).finally(() => {
    clearTimeout(timer);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  });
}

function resolveWeekdayIndex(gregorianWeekdayEn?: string): number {
  if (!gregorianWeekdayEn) return 0;
  const idx = WEEKDAYS_EN.findIndex(
    (w) => w.toLowerCase() === gregorianWeekdayEn.toLowerCase()
  );
  return idx >= 0 ? idx : 0;
}

export async function getHijriDate(
  date?: Date,
  signal?: AbortSignal
): Promise<HijriDate> {
  const d = date ?? new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();

  const res = await fetchWithTimeout(
    `${BASE_URL}/gToH/${dd}-${mm}-${yyyy}`,
    signal
  );

  if (!res.ok) throw new Error("Gagal mengambil data kalender Hijriah");

  const json = await res.json();
  const hijri = json?.data?.hijri;
  const gregorian = json?.data?.gregorian;

  if (!hijri) throw new Error("Format data Hijriah tidak valid");

  const monthNum = parseInt(hijri.month.number, 10);

  return {
    day: parseInt(hijri.day, 10),
    month: monthNum,
    monthName: HIJRI_MONTHS_ID[monthNum - 1] ?? hijri.month.en,
    monthNameAr: hijri.month.ar,
    year: parseInt(hijri.year, 10),
    weekday: hijri.weekday.en,
    weekdayAr: hijri.weekday.ar,
    holidays: hijri.holidays ?? [],
    gregorianDate: gregorian?.date,
    gregorianWeekdayIndex: resolveWeekdayIndex(gregorian?.weekday?.en),
  };
}

interface RawAladhanCalendarEntry {
  hijri: {
    day: string;
    month: { number: string | number; en: string; ar: string };
    year: string;
    weekday: { en: string; ar: string };
    holidays: string[];
  };
  gregorian?: {
    date?: string;
    weekday?: { en?: string };
  };
}

export async function getHijriCalendarMonth(
  month: number,
  year: number,
  signal?: AbortSignal
): Promise<(HijriDate | null)[][]> {
  if (month < 1 || month > 12 || year < 1) {
    throw new Error("Bulan atau tahun Hijriah tidak valid");
  }

  const res = await fetchWithTimeout(
    `${BASE_URL}/hToGCalendar/${month}/${year}`,
    signal
  );

  if (!res.ok) throw new Error("Gagal mengambil kalender Hijriah");

  const json = await res.json();
  if (!Array.isArray(json?.data)) return [];

  const mapped: HijriDate[] = (json.data as RawAladhanCalendarEntry[]).map(
    (entry) => {
      const monthNum = parseInt(String(entry.hijri.month.number), 10);
      return {
        day: parseInt(entry.hijri.day, 10),
        month: monthNum,
        monthName: HIJRI_MONTHS_ID[monthNum - 1] ?? entry.hijri.month.en,
        monthNameAr: entry.hijri.month.ar,
        year: parseInt(entry.hijri.year, 10),
        weekday: entry.hijri.weekday.en,
        weekdayAr: entry.hijri.weekday.ar,
        holidays: entry.hijri.holidays ?? [],
        gregorianDate: entry.gregorian?.date,
        gregorianWeekdayIndex: resolveWeekdayIndex(
          entry.gregorian?.weekday?.en
        ),
      };
    }
  );

  return alignCalendarToWeeks(mapped);
}
