import { create } from "zustand";
import { persist } from "zustand/middleware";

type FardhPrayer = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";

interface PrayerAlarmSettings {
  enabled: Record<FardhPrayer, boolean>;
  offsetMinutes: number; // minutes before prayer time (0, 5, 10, 15, 30)
  setEnabled: (prayer: FardhPrayer, enabled: boolean) => void;
  setAllEnabled: (enabled: boolean) => void;
  setOffset: (minutes: number) => void;
}

export const usePrayerAlarmStore = create<PrayerAlarmSettings>()(
  persist(
    (set) => ({
      enabled: {
        fajr: true,
        dhuhr: true,
        asr: true,
        maghrib: true,
        isha: true,
      },
      offsetMinutes: 10,

      setEnabled: (prayer, enabled) =>
        set((state) => ({
          enabled: { ...state.enabled, [prayer]: enabled },
        })),

      setAllEnabled: (enabled) =>
        set({
          enabled: {
            fajr: enabled,
            dhuhr: enabled,
            asr: enabled,
            maghrib: enabled,
            isha: enabled,
          },
        }),

      setOffset: (offsetMinutes) => set({ offsetMinutes }),
    }),
    { name: "prayer-alarms" }
  )
);

export type { FardhPrayer };
