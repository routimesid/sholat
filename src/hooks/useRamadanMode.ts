import { useMemo } from "react";
import { useSettingsStore } from "@/stores/settings.store";
import { getHijriDateLocal } from "@/lib/hijri";
import { toLocalDateKey } from "@/lib/date-utils";

interface RamadanInfo {
  isRamadan: boolean;
  dayOfRamadan: number;
  totalDays: 30;
}

export function useRamadanMode(): RamadanInfo {
  const ramadanSetting = useSettingsStore((s) => s.ramadanMode);
  const todayKey = toLocalDateKey();

  return useMemo(() => {
    if (ramadanSetting === "off") {
      return { isRamadan: false, dayOfRamadan: 0, totalDays: 30 };
    }

    const hijri = getHijriDateLocal();

    if (ramadanSetting === "on") {
      return {
        isRamadan: true,
        dayOfRamadan: hijri.month === 9 ? hijri.day : 1,
        totalDays: 30,
      };
    }

    // Auto mode — detect from accurate Umm al-Qura Hijri calendar
    const isRamadan = hijri.month === 9;
    return {
      isRamadan,
      dayOfRamadan: isRamadan ? hijri.day : 0,
      totalDays: 30,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ramadanSetting, todayKey]);
}
