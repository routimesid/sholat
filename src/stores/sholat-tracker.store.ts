import { create } from "zustand";
import { persist } from "zustand/middleware";

type FardhPrayer = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";

interface DailyRecord {
  date: string; // YYYY-MM-DD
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

function getTodayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function getDateStr(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function emptyRecord(date: string): DailyRecord {
  return {
    date,
    prayers: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false },
  };
}

const FARDH_PRAYERS: FardhPrayer[] = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

function calculateStreak(records: DailyRecord[]): number {
  const sorted = [...records]
    .filter((r) => Object.values(r.prayers).every(Boolean))
    .sort((a, b) => b.date.localeCompare(a.date));

  if (sorted.length === 0) return 0;

  const today = getTodayStr();
  const yesterday = getDateStr(new Date(Date.now() - 86400000));

  // Streak must include today or yesterday
  if (sorted[0].date !== today && sorted[0].date !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1].date);
    const curr = new Date(sorted[i].date);
    const diff = (prev.getTime() - curr.getTime()) / 86400000;
    if (diff === 1) {
      streak++;
    } else {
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
        const targetDate = date ?? getTodayStr();
        set((state) => {
          const existing = state.records.find((r) => r.date === targetDate);
          let newRecords: DailyRecord[];

          if (existing) {
            newRecords = state.records.map((r) =>
              r.date === targetDate
                ? { ...r, prayers: { ...r.prayers, [prayer]: !r.prayers[prayer] } }
                : r
            );
          } else {
            const record = emptyRecord(targetDate);
            record.prayers[prayer] = true;
            newRecords = [...state.records, record];
          }

          // Keep only last 90 days
          const cutoff = getDateStr(new Date(Date.now() - 90 * 86400000));
          newRecords = newRecords.filter((r) => r.date >= cutoff);

          const newStreak = calculateStreak(newRecords);
          const newBest = Math.max(state.bestStreak, newStreak);

          return { records: newRecords, streak: newStreak, bestStreak: newBest };
        });
      },

      getToday: () => {
        const today = getTodayStr();
        return get().records.find((r) => r.date === today) ?? emptyRecord(today);
      },

      getRecord: (date) => get().records.find((r) => r.date === date),

      getWeekRecords: () => {
        const result: DailyRecord[] = [];
        for (let i = 6; i >= 0; i--) {
          const d = getDateStr(new Date(Date.now() - i * 86400000));
          result.push(get().records.find((r) => r.date === d) ?? emptyRecord(d));
        }
        return result;
      },

      getCompletionCount: (date) => {
        const targetDate = date ?? getTodayStr();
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
