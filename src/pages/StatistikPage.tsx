import { useMemo } from "react";
import { TrendingUp, Calendar, BookOpen, Bookmark, Timer } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import {
  toLocalDateKey,
  addLocalDays,
  parseLocalDateKey,
} from "@/lib/date-utils";
import {
  useSholatTrackerStore,
  calculateCurrentStreak,
} from "@/stores/sholat-tracker.store";
import { useTasbihStore } from "@/stores/tasbih.store";
import { useBookmarkStore } from "@/stores/bookmark.store";

const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export default function StatistikPage() {
  const records = useSholatTrackerStore((s) => s.records);
  const bestStreak = useSholatTrackerStore((s) => s.bestStreak);
  const tasbihHistory = useTasbihStore((s) => s.history);
  const bookmarks = useBookmarkStore((s) => s.bookmarks);

  const todayStr = toLocalDateKey();

  // Compute live streak so missed days never leave a stale streak number
  const streak = useMemo(
    () => calculateCurrentStreak(records),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [records, todayStr]
  );

  // Last 30 local days sholat data
  const last30Days = useMemo(() => {
    const base = new Date();
    const days: { date: string; completed: number; total: 5 }[] = [];
    for (let i = 29; i >= 0; i--) {
      const dateStr = toLocalDateKey(addLocalDays(base, -i));
      const record = records.find((r) => r.date === dateStr);
      const completed = record
        ? Object.values(record.prayers).filter(Boolean).length
        : 0;
      days.push({ date: dateStr, completed, total: 5 });
    }
    return days;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records, todayStr]);

  // Weekly heatmap (last 7 weeks) — aligned to Mon-Sun local grid
  const weeklyHeatmap = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dayOfWeek = today.getDay();
    const daysSinceMonday = (dayOfWeek + 6) % 7;
    const monday = addLocalDays(today, -daysSinceMonday);

    const weeks: { date: string; completed: number; isFuture: boolean }[][] =
      [];
    for (let w = 6; w >= 0; w--) {
      const week: { date: string; completed: number; isFuture: boolean }[] = [];
      const weekStart = addLocalDays(monday, -w * 7);
      for (let d = 0; d < 7; d++) {
        const date = addLocalDays(weekStart, d);
        const dateStr = toLocalDateKey(date);
        const record = records.find((r) => r.date === dateStr);
        const completed = record
          ? Object.values(record.prayers).filter(Boolean).length
          : 0;
        week.push({ date: dateStr, completed, isFuture: date > today });
      }
      weeks.push(week);
    }
    return weeks;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records, todayStr]);

  const stats = useMemo(() => {
    const totalPrayers = last30Days.reduce((sum, d) => sum + d.completed, 0);
    const totalPossible = last30Days.length * 5;
    const percentage =
      totalPossible > 0 ? Math.round((totalPrayers / totalPossible) * 100) : 0;
    const perfectDays = last30Days.filter((d) => d.completed === 5).length;
    const totalTasbih = tasbihHistory.reduce((sum, h) => sum + h.count, 0);
    return { totalPrayers, percentage, perfectDays, totalTasbih };
  }, [last30Days, tasbihHistory]);

  // Opacity progression works consistently in BOTH light and dark mode
  function getHeatmapColor(completed: number): string {
    if (completed === 0) return "bg-surface-200";
    if (completed === 1) return "bg-primary-600/20";
    if (completed === 2) return "bg-primary-600/35";
    if (completed === 3) return "bg-primary-600/55";
    if (completed === 4) return "bg-primary-600/75";
    return "bg-primary-600";
  }

  return (
    <div className="animate-fade-in">
      <AppBar
        title="Statistik Ibadah"
        subtitle="Pantau progres ibadahmu"
        showBack
      />

      <div className="px-4 py-4 space-y-4">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-4 h-4 text-[var(--color-primary-on-surface)]" />
              <span className="text-xs font-medium text-surface-500">
                30 Hari Terakhir
              </span>
            </div>
            <p className="text-2xl font-bold text-surface-900 tabular-nums">
              {stats.percentage}%
            </p>
            <p className="text-xs text-surface-500 tabular-nums">
              {stats.totalPrayers}/{last30Days.length * 5} sholat
            </p>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-[var(--color-accent-on-surface)]" />
              <span className="text-xs font-medium text-surface-500">
                Streak
              </span>
            </div>
            <p className="text-2xl font-bold text-surface-900 tabular-nums">
              {streak} <span className="text-sm font-normal">hari</span>
            </p>
            <p className="text-xs text-surface-500 tabular-nums">
              Terbaik: {Math.max(bestStreak, streak)} hari
            </p>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span className="text-xs font-medium text-surface-500">
                Hari Sempurna
              </span>
            </div>
            <p className="text-2xl font-bold text-surface-900 tabular-nums">
              {stats.perfectDays}
            </p>
            <p className="text-xs text-surface-500">5/5 sholat lengkap</p>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Timer className="w-4 h-4 text-purple-700 dark:text-purple-400" />
              <span className="text-xs font-medium text-surface-500">
                Total Tasbih
              </span>
            </div>
            <p className="text-2xl font-bold text-surface-900 tabular-nums">
              {stats.totalTasbih.toLocaleString("id-ID")}
            </p>
            <p className="text-xs text-surface-500 tabular-nums">
              {tasbihHistory.length} sesi
            </p>
          </Card>
        </div>

        {/* Heatmap */}
        <Card>
          <h2 className="text-xs font-semibold text-surface-700 mb-3">
            Aktivitas Sholat (7 Minggu)
          </h2>

          <div className="flex gap-1.5">
            <div className="w-7 flex flex-col gap-1">
              {DAYS.map((d) => (
                <div key={d} className="h-4 flex items-center">
                  <span className="text-[10px] text-surface-500">{d}</span>
                </div>
              ))}
            </div>
            <div className="flex-1 flex gap-1">
              {weeklyHeatmap.map((week, wi) => (
                <div key={wi} className="flex-1 flex flex-col gap-1">
                  {week.map((day) => (
                    <div
                      key={day.date}
                      className={cn(
                        "h-4 rounded-sm transition-colors",
                        day.isFuture
                          ? "bg-surface-200/40 opacity-50"
                          : getHeatmapColor(day.completed)
                      )}
                      title={`${day.date}: ${day.completed}/5 sholat`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-1 mt-3">
            <span className="text-[10px] text-surface-500">Sedikit</span>
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className={cn("w-3 h-3 rounded-sm", getHeatmapColor(n))}
              />
            ))}
            <span className="text-[10px] text-surface-500">Lengkap</span>
          </div>
        </Card>

        {/* Weekly Bar Chart */}
        <Card>
          <h2 className="text-xs font-semibold text-surface-700 mb-3">
            Sholat 7 Hari Terakhir
          </h2>
          <div className="flex items-end gap-2 h-28">
            {last30Days.slice(-7).map((day) => {
              const pct = (day.completed / 5) * 100;
              const d = parseLocalDateKey(day.date);
              const dayName = d.toLocaleDateString("id-ID", {
                weekday: "short",
              });
              return (
                <div
                  key={day.date}
                  className="flex-1 flex flex-col items-center gap-1"
                >
                  <span className="text-[11px] font-medium text-surface-700 tabular-nums">
                    {day.completed}
                  </span>
                  <div
                    className="w-full bg-surface-100 rounded-t-md relative"
                    style={{ height: "76px" }}
                  >
                    <div
                      className={cn(
                        "absolute bottom-0 w-full rounded-t-md transition-all",
                        day.completed === 5
                          ? "bg-primary-600"
                          : day.completed > 0
                            ? "bg-primary-600/50"
                            : "bg-surface-200"
                      )}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-surface-500">{dayName}</span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Bookmarks stat */}
        <Card className="p-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-rose-600/15 flex items-center justify-center">
              <Bookmark className="w-4 h-4 text-rose-700 dark:text-rose-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-surface-900 tabular-nums">
                {bookmarks.length} Bookmark
              </p>
              <p className="text-xs text-surface-500">tersimpan</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
