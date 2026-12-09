import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  toLocalDateKey,
  addLocalDays,
  diffLocalDateKeys,
} from "@/lib/date-utils";

type FardhPrayer = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";

interface DailyRecord {
  date: string; // YYYY-MM-DD in local timezone
  prayers: Record<FardhPrayer, boolean>;
}

interface SholatTrackerState {
  records: DailyRecord[];
  streak: number;
  bestStreak: number;
  togglePrayer: (prayer: FardhPrayer, date?: string) => void;
  getToday: () => DailyRecord;
  getRecord: (date: string) => DailyRecord | undefined;
  getWeekRecords: () => DailyRecord[];
  getCompletionCount: (date?: string) => number;
  isComplete: (date?: string) => boolean;
}

function emptyRecord(date: string): DailyRecord {
  return {
    date,
    prayers: {
      fajr: false,
      dhuhr: false,
      asr: false,
      maghrib: false,
      isha: false,
    },
  };
}

const FARDH_PRAYERS: FardhPrayer[] = [
  "fajr",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
];

/**
 * Pure, live streak calculation relative to `referenceDate` (local calendar day).
 * Ensures the displayed streak never stays stale when days pass without toggling.
 */
export function calculateCurrentStreak(
  records: DailyRecord[],
  referenceDate: Date = new Date()
): number {
  const sorted = [...records]
    .filter((r) => FARDH_PRAYERS.every((p) => r.prayers[p]))
    .sort((a, b) => b.date.localeCompare(a.date));

  if (sorted.length === 0) return 0;

  const today = toLocalDateKey(referenceDate);
  const yesterday = toLocalDateKey(addLocalDays(referenceDate, -1));

  // Streak must include today or yesterday
  if (sorted[0].date !== today && sorted[0].date !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const diff = diffLocalDateKeys(sorted[i - 1].date, sorted[i].date);
    if (diff === 1) {
      streak++;
    } else if (diff > 1) {
      break;
    }
  }
  return streak;
}

export const useSholatTrackerStore = create<SholatTrackerState>()(
  persist(
    (set, get) => ({
      records: [],
      streak: 0,
      bestStreak: 0,

      togglePrayer: (prayer, date) => {
        const now = new Date();
        const targetDate = date ?? toLocalDateKey(now);
        set((state) => {
          const existing = state.records.find((r) => r.date === targetDate);
          let newRecords: DailyRecord[];

          if (existing) {
            newRecords = state.records.map((r) =>
              r.date === targetDate
                ? {
                    ...r,
                    prayers: { ...r.prayers, [prayer]: !r.prayers[prayer] },
                  }
                : r
            );
          } else {
            const record = emptyRecord(targetDate);
            record.prayers[prayer] = true;
            newRecords = [...state.records, record];
          }

          // Keep only last 90 local days
          const cutoff = toLocalDateKey(addLocalDays(now, -90));
          newRecords = newRecords.filter((r) => r.date >= cutoff);

          const newStreak = calculateCurrentStreak(newRecords, now);
          const newBest = Math.max(state.bestStreak, newStreak);

          return { records: newRecords, streak: newStreak, bestStreak: newBest };
        });
      },

      getToday: () => {
        const today = toLocalDateKey();
        return get().records.find((r) => r.date === today) ?? emptyRecord(today);
      },

      getRecord: (date) => get().records.find((r) => r.date === date),

      getWeekRecords: () => {
        const now = new Date();
        const result: DailyRecord[] = [];
        for (let i = 6; i >= 0; i--) {
          const d = toLocalDateKey(addLocalDays(now, -i));
          result.push(get().records.find((r) => r.date === d) ?? emptyRecord(d));
        }
        return result;
      },

      getCompletionCount: (date) => {
        const targetDate = date ?? toLocalDateKey();
        const record = get().records.find((r) => r.date === targetDate);
        if (!record) return 0;
        return FARDH_PRAYERS.filter((p) => record.prayers[p]).length;
      },

      isComplete: (date) => get().getCompletionCount(date) === 5,
    }),
    { name: "sholat-tracker" }
  )
);

export type { FardhPrayer, DailyRecord };
export { FARDH_PRAYERS };
