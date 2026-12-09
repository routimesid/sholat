import { useMemo } from "react";
import { Check, Flame } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn, vibrate } from "@/lib/utils";
import { toLocalDateKey, addLocalDays } from "@/lib/date-utils";
import {
  useSholatTrackerStore,
  calculateCurrentStreak,
  FARDH_PRAYERS,
  type FardhPrayer,
  type DailyRecord,
} from "@/stores/sholat-tracker.store";

const PRAYER_LABELS: Record<FardhPrayer, string> = {
  fajr: "Subuh",
  dhuhr: "Dzuhur",
  asr: "Ashar",
  maghrib: "Maghrib",
  isha: "Isya",
};

const EMPTY_PRAYERS: Record<FardhPrayer, boolean> = {
  fajr: false,
  dhuhr: false,
  asr: false,
  maghrib: false,
  isha: false,
};

export function SholatTrackerWidget() {
  const records = useSholatTrackerStore((s) => s.records);
  const togglePrayer = useSholatTrackerStore((s) => s.togglePrayer);

  const todayStr = toLocalDateKey();

  // Compute live streak relative to today's local date so missed days never show a stale streak
  const streak = useMemo(
    () => calculateCurrentStreak(records),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [records, todayStr]
  );

  const today = useMemo((): DailyRecord => {
    return (
      records.find((r) => r.date === todayStr) ?? {
        date: todayStr,
        prayers: { ...EMPTY_PRAYERS },
      }
    );
  }, [records, todayStr]);

  const weekRecords = useMemo((): DailyRecord[] => {
    const base = new Date();
    const result: DailyRecord[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = toLocalDateKey(addLocalDays(base, -i));
      const record = records.find((r) => r.date === d);
      result.push(record ?? { date: d, prayers: { ...EMPTY_PRAYERS } });
    }
    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records, todayStr]);

  const completedCount = FARDH_PRAYERS.filter((p) => today.prayers[p]).length;
  const progress = (completedCount / 5) * 100;

  return (
    <Card className="p-0 overflow-hidden">
      <div className="p-4 pb-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-surface-900">
              Sholat Hari Ini
            </h3>
            {streak > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-accent-500/15 text-[var(--color-accent-on-surface)] text-[11px] font-semibold">
                <Flame className="w-3 h-3" aria-hidden="true" />
                {streak} hari
              </span>
            )}
          </div>
          <span className="text-xs font-medium text-surface-500 tabular-nums">
            {completedCount}/5
          </span>
        </div>

        {/* Progress bar */}
        <div
          className="w-full h-1.5 bg-surface-200 rounded-full overflow-hidden mb-3"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={5}
          aria-valuenow={completedCount}
          aria-label={`Progres sholat hari ini ${completedCount} dari 5`}
        >
          <div
            className="h-full bg-primary-600 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Prayer toggles */}
        <div className="flex items-center justify-between gap-1.5">
          {FARDH_PRAYERS.map((prayer) => {
            const done = today.prayers[prayer];
            return (
              <button
                key={prayer}
                type="button"
                onClick={() => {
                  vibrate(10);
                  togglePrayer(prayer);
                }}
                aria-label={`${PRAYER_LABELS[prayer]} ${done ? "selesai" : "belum"}`}
                aria-pressed={done}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 flex-1 min-h-14 py-2 rounded-lg transition-all duration-200 active:scale-95",
                  done
                    ? "bg-primary-600/15"
                    : "bg-surface-100 hover:bg-surface-200"
                )}
              >
                <div
                  className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200",
                    done
                      ? "bg-primary-600 text-white"
                      : "border-2 border-surface-300"
                  )}
                >
                  {done && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                </div>
                <span
                  className={cn(
                    "text-[11px] font-medium",
                    done
                      ? "text-[var(--color-primary-on-surface)]"
                      : "text-surface-600"
                  )}
                >
                  {PRAYER_LABELS[prayer]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Weekly mini heatmap (opacity scale works identically in light & dark modes) */}
      <div className="px-4 py-2.5 bg-surface-100/60 border-t border-surface-200">
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-surface-500 font-medium">
            7 hari terakhir
          </span>
          <div className="flex items-center gap-1.5">
            {weekRecords.map((record) => {
              const count = FARDH_PRAYERS.filter(
                (p) => record.prayers[p]
              ).length;
              const isToday = record.date === todayStr;
              return (
                <div
                  key={record.date}
                  className={cn(
                    "w-5 h-5 rounded-sm text-[10px] font-bold flex items-center justify-center",
                    count === 5
                      ? "bg-primary-600 text-white"
                      : count >= 3
                        ? "bg-primary-600/50 text-surface-900 dark:text-white"
                        : count >= 1
                          ? "bg-primary-600/20 text-[var(--color-primary-on-surface)]"
                          : "bg-surface-200 text-surface-500",
                    isToday &&
                      "ring-1.5 ring-primary-600 ring-offset-1 ring-offset-surface-50"
                  )}
                  title={`${record.date}: ${count}/5`}
                >
                  {count > 0 ? count : ""}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
}
