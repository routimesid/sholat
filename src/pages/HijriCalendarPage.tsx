import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, WifiOff } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { getHijriCalendarMonth } from "@/lib/aladhan-api";
import {
  buildOfflineHijriMonth,
  getFullOfflineHijriDate,
  HIJRI_MONTHS_ID,
} from "@/lib/hijri";
import { useHijriToday } from "@/hooks/useHijriToday";
import type { HijriDate } from "@/types";

const WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export default function HijriCalendarPage() {
  const { data: today = getFullOfflineHijriDate() } = useHijriToday();

  const [monthOffset, setMonthOffset] = useState(0);

  // Derive viewed month/year cleanly from today + monthOffset (no effect sync needed)
  const totalMonths = today.year * 12 + (today.month - 1) + monthOffset;
  const currentYear = Math.floor(totalMonths / 12);
  const currentMonth = ((totalMonths % 12) + 12) % 12 + 1;

  const { data: calendarResult, isLoading } = useQuery<{
    weeks: (HijriDate | null)[][];
    offlineFallback: boolean;
  }>({
    queryKey: ["hijri-calendar", currentMonth, currentYear],
    queryFn: async ({ signal }) => {
      try {
        const weeks = await getHijriCalendarMonth(
          currentMonth,
          currentYear,
          signal
        );
        if (weeks.length > 0) return { weeks, offlineFallback: false };
      } catch {
        // Fall back to accurate offline Umm al-Qura calculation
      }
      return {
        weeks: buildOfflineHijriMonth(currentMonth, currentYear),
        offlineFallback: true,
      };
    },
    staleTime: 1000 * 60 * 60 * 12,
    retry: 1,
  });

  const calendar = calendarResult?.weeks ?? [];
  const isOfflineFallback = calendarResult?.offlineFallback ?? false;

  const holidaysInMonth = calendar
    .flat()
    .filter((d): d is HijriDate => d !== null && d.holidays.length > 0);

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title="Kalender Hijriah"
        subtitle={`${today.day} ${today.monthName} ${today.year} H`}
        showBack
      />

      <div className="px-4 py-4 space-y-4">
        {/* Today card */}
        <Card className="bg-primary-600/10 border border-primary-600/20">
          <div className="text-center">
            <p className="text-xs text-[var(--color-primary-on-surface)] font-medium">
              Hari Ini
            </p>
            <p
              dir="rtl"
              lang="ar"
              className="font-arabic text-xl text-[var(--color-primary-on-surface)]"
            >
              {today.weekdayAr}
            </p>
            <p className="text-3xl font-bold text-[var(--color-primary-on-surface)] mt-1 tabular-nums">
              {today.day}
            </p>
            <p className="text-sm font-medium text-[var(--color-primary-on-surface-muted)]">
              {today.monthName} {today.year} H
            </p>
            {today.holidays.length > 0 && (
              <div className="mt-2 flex flex-wrap justify-center gap-1">
                {today.holidays.map((h, i) => (
                  <Badge key={i} variant="accent">
                    {h}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Month navigator */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMonthOffset((o) => o - 1)}
            aria-label="Bulan Hijriah sebelumnya"
            className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-surface-100 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-surface-700" />
          </button>
          <div className="text-center">
            <h2 className="text-sm font-semibold text-surface-900">
              {HIJRI_MONTHS_ID[currentMonth - 1] ?? ""} {currentYear} H
            </h2>
            {monthOffset !== 0 && (
              <button
                type="button"
                onClick={() => setMonthOffset(0)}
                className="text-[11px] text-[var(--color-primary-on-surface)] hover:underline"
              >
                Kembali ke bulan ini
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setMonthOffset((o) => o + 1)}
            aria-label="Bulan Hijriah berikutnya"
            className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-surface-100 transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-surface-700" />
          </button>
        </div>

        {/* Calendar grid */}
        {isLoading ? (
          <LoadingSpinner className="py-8" text="Memuat kalender..." />
        ) : (
          <Card className="p-3">
            {isOfflineFallback && (
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-surface-500 mb-2 pb-2 border-b border-surface-200">
                <WifiOff className="w-3 h-3" aria-hidden="true" />
                <span>Menggunakan kalkulasi kalender Umm al-Qura lokal</span>
              </div>
            )}

            <div className="grid grid-cols-7 gap-1 mb-2">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="text-center text-xs font-medium text-surface-500 py-1"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="space-y-1">
              {calendar.map((week, weekIdx) => (
                <div key={weekIdx} className="grid grid-cols-7 gap-1">
                  {week.map((day, dayIdx) => {
                    if (!day) {
                      return <div key={`empty-${dayIdx}`} className="py-2" />;
                    }

                    const isToday =
                      day.day === today.day &&
                      day.month === today.month &&
                      day.year === today.year;

                    return (
                      <div
                        key={day.day}
                        className={cn(
                          "text-center py-2 rounded-lg text-sm tabular-nums",
                          isToday
                            ? "bg-primary-600 text-white font-bold"
                            : "text-surface-800",
                          day.holidays.length > 0 &&
                            !isToday &&
                            "bg-accent-500/15 text-[var(--color-accent-on-surface)] font-semibold"
                        )}
                        title={
                          day.holidays.length > 0
                            ? day.holidays.join(", ")
                            : day.gregorianDate
                        }
                      >
                        {day.day}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Holidays list in this month */}
        {holidaysInMonth.length > 0 && (
          <Card>
            <h3 className="text-xs font-semibold text-surface-700 mb-2">
              Hari Penting Bulan Ini
            </h3>
            <ul className="space-y-1.5">
              {holidaysInMonth.map((d) => (
                <li
                  key={d.day}
                  className="flex items-center justify-between text-xs gap-2"
                >
                  <span className="font-medium text-surface-800">
                    {d.holidays.join(", ")}
                  </span>
                  <span className="text-surface-500 shrink-0 tabular-nums">
                    {d.day} {d.monthName}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}
