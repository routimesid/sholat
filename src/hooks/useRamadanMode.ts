import { useMemo } from "react";
import { useSettingsStore } from "@/stores/settings.store";

interface RamadanInfo {
  isRamadan: boolean;
  dayOfRamadan: number;
  totalDays: 30;
}

/**
 * Approximate check if current Hijri month is Ramadan (month 9).
 * Uses a simple Julian Day → Hijri calculation.
 */
function getHijriMonth(date: Date): { month: number; day: number; year: number } {
  const jd = Math.floor(date.getTime() / 86400000) + 2440587.5;
  const l = Math.floor(jd - 1948439.5 + 10632 / 30);
  const n = Math.floor((l - 1) / 10631);
  const remaining = l - 10631 * n - 354;
  const j =
    Math.floor((10985 - remaining) / 5316) * Math.floor((50 * remaining) / 17719) +
    Math.floor(remaining / 5670) * Math.floor((43 * remaining) / 15238);
  const adjustedRemaining =
    remaining -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * adjustedRemaining) / 709);
  const day = adjustedRemaining - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { month, day, year };
}

export function useRamadanMode(): RamadanInfo {
  const ramadanSetting = useSettingsStore((s) => s.ramadanMode);

  return useMemo(() => {
    if (ramadanSetting === "off") {
      return { isRamadan: false, dayOfRamadan: 0, totalDays: 30 };
    }

    if (ramadanSetting === "on") {
      // Force Ramadan mode — approximate day from Hijri
      const hijri = getHijriMonth(new Date());
      return {
        isRamadan: true,
        dayOfRamadan: hijri.month === 9 ? hijri.day : 1,
        totalDays: 30,
      };
    }

    // Auto mode — detect from Hijri
    const hijri = getHijriMonth(new Date());
    const isRamadan = hijri.month === 9;
    return {
      isRamadan,
      dayOfRamadan: isRamadan ? hijri.day : 0,
      totalDays: 30,
    };
  }, [ramadanSetting]);
}
