import { useMemo } from "react";
import { TrendingUp, Calendar, BookOpen, Hand, Timer } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { useSholatTrackerStore } from "@/stores/sholat-tracker.store";
import { useTasbihStore } from "@/stores/tasbih.store";
import { useBookmarkStore } from "@/stores/bookmark.store";

const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function getDateStr(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export default function StatistikPage() {
  const records = useSholatTrackerStore((s) => s.records);
  const streak = useSholatTrackerStore((s) => s.streak);
  const bestStreak = useSholatTrackerStore((s) => s.bestStreak);
  const tasbihHistory = useTasbihStore((s) => s.history);
  const bookmarks = useBookmarkStore((s) => s.bookmarks);

  // Last 30 days sholat data
  const last30Days = useMemo(() => {
    const days: { date: string; completed: number; total: 5 }[] = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = getDateStr(d);
      const record = records.find((r) => r.date === dateStr);
      const completed = record
        ? Object.values(record.prayers).filter(Boolean).length
        : 0;
      days.push({ date: dateStr, completed, total: 5 });
    }
    return days;
  }, [records]);

  // Weekly heatmap (last 7 weeks) — aligned to Mon-Sun grid
  const weeklyHeatmap = useMemo(() => {
    // Find Monday of current week
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Mon...
    const daysSinceMonday = (dayOfWeek + 6) % 7; // Mon=0, Tue=1, ..., Sun=6
    const monday = new Date(today);
    monday.setDate(monday.getDate() - daysSinceMonday);

    const weeks: { date: string; completed: number; isFuture: boolean }[][] = [];
    // 7 weeks total (current week + 6 previous)
    for (let w = 6; w >= 0; w--) {
      const week: { date: string; completed: number; isFuture: boolean }[] = [];
      const weekStart = new Date(monday);
      weekStart.setDate(weekStart.getDate() - w * 7);
      for (let d = 0; d < 7; d++) {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + d);
        const dateStr = getDateStr(date);
        const record = records.find((r) => r.date === dateStr);
        const completed = record
          ? Object.values(record.prayers).filter(Boolean).length
          : 0;
        week.push({ date: dateStr, completed, isFuture: date > today });
      }
      weeks.push(week);
    }
    return weeks;
  }, [records]);

  // Summary stats
  const stats = useMemo(() => {
    const totalPrayers = last30Days.reduce((sum, d) => sum + d.completed, 0);
    const totalPossible = last30Days.length * 5;
    const percentage = totalPossible > 0 ? Math.round((totalPrayers / totalPossible) * 100) : 0;
    const perfectDays = last30Days.filter((d) => d.completed === 5).length;
    const totalTasbih = tasbihHistory.reduce((sum, h) => sum + h.count, 0);
    return { totalPrayers, percentage, perfectDays, totalTasbih };
  }, [last30Days, tasbihHistory]);

  function getHeatmapColor(completed: number): string {
    if (completed === 0) return "bg-surface-100";
    if (completed <= 1) return "bg-primary-100";
    if (completed <= 2) return "bg-primary-200";
    if (completed <= 3) return "bg-primary-300";
    if (completed <= 4) return "bg-primary-400";
    return "bg-primary-600";
  }

  return (
    <div className="animate-fade-in">
      <AppBar title="Statistik Ibadah" subtitle="Pantau progress ibadahmu" showBack />

      <div className="px-4 py-4 space-y-4">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="!p-4">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-4 h-4 text-primary-600" />
              <span className="text-[10px] font-medium text-surface-500">30 Hari Terakhir</span>
            </div>
            <p className="text-2xl font-bold text-surface-900">{stats.percentage}%</p>
            <p className="text-[10px] text-surface-400">{stats.totalPrayers}/{last30Days.length * 5} sholat</p>
          </Card>

          <Card className="!p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-amber-600" />
              <span className="text-[10px] font-medium text-surface-500">Streak</span>
            </div>
            <p className="text-2xl font-bold text-surface-900">{streak} <span className="text-sm font-normal">hari</span></p>
            <p className="text-[10px] text-surface-400">Terbaik: {bestStreak} hari</p>
          </Card>

          <Card className="!p-4">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <span className="text-[10px] font-medium text-surface-500">Hari Sempurna</span>
            </div>
            <p className="text-2xl font-bold text-surface-900">{stats.perfectDays}</p>
            <p className="text-[10px] text-surface-400">5/5 sholat lengkap</p>
          </Card>

          <Card className="!p-4">
            <div className="flex items-center gap-2 mb-2">
              <Timer className="w-4 h-4 text-purple-600" />
              <span className="text-[10px] font-medium text-surface-500">Total Tasbih</span>
            </div>
            <p className="text-2xl font-bold text-surface-900">{stats.totalTasbih}</p>
            <p className="text-[10px] text-surface-400">{tasbihHistory.length} sesi</p>
          </Card>
        </div>

        {/* Heatmap */}
        <Card>
          <h4 className="text-xs font-semibold text-surface-700 mb-3">Aktivitas Sholat (7 Minggu)</h4>

          {/* Day labels */}
          <div className="flex gap-1">
            <div className="w-6 flex flex-col gap-1">
              {DAYS.map((d) => (
                <div key={d} className="h-4 flex items-center">
                  <span className="text-[9px] text-surface-400">{d}</span>
                </div>
              ))}
            </div>
            <div className="flex-1 flex gap-1">
              {weeklyHeatmap.map((week, wi) => (
                <div key={wi} className="flex-1 flex flex-col gap-1">
                  {week.map((day, di) => (
                    <div
                      key={di}
                      className={cn(
                        "h-4 rounded-sm transition-colors",
                        day.isFuture
                          ? "bg-surface-100/50 opacity-50"
                          : getHeatmapColor(day.completed)
                      )}
                      title={`${day.date}: ${day.completed}/5 sholat`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="flex items-center justify-end gap-1 mt-3">
            <span className="text-[9px] text-surface-400">Sedikit</span>
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <div key={n} className={cn("w-3 h-3 rounded-sm", getHeatmapColor(n))} />
            ))}
            <span className="text-[9px] text-surface-400">Lengkap</span>
          </div>
        </Card>

        {/* Weekly Bar Chart */}
        <Card>
          <h4 className="text-xs font-semibold text-surface-700 mb-3">Sholat 7 Hari Terakhir</h4>
          <div className="flex items-end gap-2 h-28">
            {last30Days.slice(-7).map((day, i) => {
              const pct = (day.completed / 5) * 100;
              const d = new Date(day.date);
              const dayName = d.toLocaleDateString("id-ID", { weekday: "short" });
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[10px] font-medium text-surface-700">{day.completed}</span>
                  <div className="w-full bg-surface-100 rounded-t-md relative" style={{ height: "80px" }}>
                    <div
                      className={cn(
                        "absolute bottom-0 w-full rounded-t-md transition-all",
                        day.completed === 5 ? "bg-primary-600" : day.completed > 0 ? "bg-primary-300" : "bg-surface-200"
                      )}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[9px] text-surface-400">{dayName}</span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Bookmarks stat */}
        <Card className="!p-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-rose-600/15 flex items-center justify-center">
              <Hand className="w-4 h-4 text-rose-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-surface-900">{bookmarks.length} Bookmark</p>
              <p className="text-[10px] text-surface-400">tersimpan</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
