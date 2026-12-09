import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ErrorState } from "@/components/ui/ErrorState";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { getHijriDate, getHijriCalendarMonth } from "@/lib/aladhan-api";
import type { HijriDate } from "@/types";

const HIJRI_MONTHS = [
  "Muharram",
  "Safar",
  "Rabi'ul Awal",
  "Rabi'ul Akhir",
  "Jumadil Awal",
  "Jumadil Akhir",
  "Rajab",
  "Sya'ban",
  "Ramadhan",
  "Syawal",
  "Dzulqa'dah",
  "Dzulhijjah",
];

const WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export default function HijriCalendarPage() {
  const [today, setToday] = useState<HijriDate | null>(null);
  const [calendar, setCalendar] = useState<HijriDate[][]>([]);
  const [currentMonth, setCurrentMonth] = useState(0);
  const [currentYear, setCurrentYear] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchToday = async () => {
    try {
      const h = await getHijriDate();
      setToday(h);
      setCurrentMonth(h.month);
      setCurrentYear(h.year);
    } catch {
      setError("Gagal memuat kalender Hijriah.");
    }
  };

  const fetchCalendar = async (month: number, year: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getHijriCalendarMonth(month, year);
      setCalendar(data);
    } catch {
      setError("Gagal memuat kalender.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchToday();
  }, []);

  useEffect(() => {
    if (currentMonth > 0 && currentYear > 0) {
      fetchCalendar(currentMonth, currentYear);
    }
  }, [currentMonth, currentYear]);

  const prevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title="Kalender Hijriah"
        subtitle={today ? `${today.day} ${today.monthName} ${today.year} H` : undefined}
        showBack
      />

      <div className="px-4 py-4 space-y-4">
        {/* Today card */}
        {today && (
          <Card className="!bg-primary-600/10 border border-primary-600/20">
            <div className="text-center">
              <p className="text-xs text-[var(--color-primary-on-surface)] font-medium">Hari Ini</p>
              <p className="font-arabic text-xl text-[var(--color-primary-on-surface)]">
                {today.weekdayAr}
              </p>
              <p className="text-2xl font-bold text-[var(--color-primary-on-surface)] mt-1">
                {today.day}
              </p>
              <p className="text-sm text-[var(--color-primary-on-surface-muted)]">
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
        )}

        {/* Month navigator */}
        <div className="flex items-center justify-between">
          <button
            onClick={prevMonth}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-surface-100 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-surface-600" />
          </button>
          <h3 className="text-sm font-semibold text-surface-900">
            {HIJRI_MONTHS[currentMonth - 1] ?? ""} {currentYear} H
          </h3>
          <button
            onClick={nextMonth}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-surface-100 transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-surface-600" />
          </button>
        </div>

        {/* Calendar grid */}
        {isLoading ? (
          <LoadingSpinner className="py-8" text="Memuat kalender..." />
        ) : error ? (
          <ErrorState
            message={error}
            onRetry={() => fetchCalendar(currentMonth, currentYear)}
          />
        ) : (
          <Card className="!p-3">
            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="text-center text-xs font-medium text-surface-400 py-1"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar days */}
            {calendar.map((week, weekIdx) => (
              <div key={weekIdx} className="grid grid-cols-7 gap-1">
                {week.map((day, dayIdx) => {
                  const isToday =
                    today &&
                    day.day === today.day &&
                    day.month === today.month &&
                    day.year === today.year;

                  return (
                    <div
                      key={dayIdx}
                      className={cn(
                        "text-center py-2 rounded-lg text-sm",
                        isToday
                          ? "bg-primary-700 text-white font-bold"
                          : day.month === currentMonth
                            ? "text-surface-800"
                            : "text-surface-300",
                        day.holidays.length > 0 &&
                          !isToday &&
                          "bg-accent-500/10 text-[var(--color-accent-on-surface)] font-medium"
                      )}
                      title={
                        day.holidays.length > 0
                          ? day.holidays.join(", ")
                          : undefined
                      }
                    >
                      {day.day}
                    </div>
                  );
                })}
              </div>
            ))}
          </Card>
        )}
      </div>
    </div>
  );
}
