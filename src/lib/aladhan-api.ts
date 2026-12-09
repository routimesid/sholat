import type { HijriDate } from "@/types";

const BASE_URL = "https://api.aladhan.com/v1";
const FETCH_TIMEOUT_MS = 8000;

function fetchWithTimeout(input: string, ms = FETCH_TIMEOUT_MS): Promise<Response> {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), ms);
  return fetch(input, { signal: controller.signal }).finally(() =>
    clearTimeout(t)
  );
}

export async function getHijriDate(date?: Date): Promise<HijriDate> {
  const d = date ?? new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();

  const res = await fetchWithTimeout(`${BASE_URL}/gToH/${dd}-${mm}-${yyyy}`);

  if (!res.ok) throw new Error("Gagal mengambil data kalender Hijriah");

  const json = await res.json();
  const hijri = json?.data?.hijri;

  if (!hijri) throw new Error("Format data Hijriah tidak valid");

  return {
    day: parseInt(hijri.day, 10),
    month: parseInt(hijri.month.number, 10),
    monthName: hijri.month.en,
    monthNameAr: hijri.month.ar,
    year: parseInt(hijri.year, 10),
    weekday: hijri.weekday.en,
    weekdayAr: hijri.weekday.ar,
    holidays: hijri.holidays ?? [],
  };
}

export async function getHijriCalendarMonth(
  month: number,
  year: number
): Promise<HijriDate[][]> {
  const res = await fetchWithTimeout(
    `${BASE_URL}/hToGCalendar/${month}/${year}`
  );

  if (!res.ok) throw new Error("Gagal mengambil kalender Hijriah");

  const json = await res.json();
  const days: HijriDate[][] = [];

  if (Array.isArray(json?.data)) {
    // Data comes as flat array, group by week
    const mapped = json.data.map(
      (entry: {
        hijri: {
          day: string;
          month: { number: string; en: string; ar: string };
          year: string;
          weekday: { en: string; ar: string };
          holidays: string[];
        };
      }) => ({
        day: parseInt(entry.hijri.day, 10),
        month: parseInt(entry.hijri.month.number, 10),
        monthName: entry.hijri.month.en,
        monthNameAr: entry.hijri.month.ar,
        year: parseInt(entry.hijri.year, 10),
        weekday: entry.hijri.weekday.en,
        weekdayAr: entry.hijri.weekday.ar,
        holidays: entry.hijri.holidays ?? [],
      })
    );

    // Group into weeks
    for (let i = 0; i < mapped.length; i += 7) {
      days.push(mapped.slice(i, i + 7));
    }
  }

  return days;
}

export async function getPrayerTimesFromAPI(
  latitude: number,
  longitude: number,
  date?: Date,
  method = 20
): Promise<Record<string, string>> {
  const d = date ?? new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();

  const res = await fetchWithTimeout(
    `${BASE_URL}/timings/${dd}-${mm}-${yyyy}?latitude=${latitude}&longitude=${longitude}&method=${method}`
  );

  if (!res.ok) throw new Error("Gagal mengambil jadwal sholat");

  const json = await res.json();
  return json?.data?.timings ?? {};
}
