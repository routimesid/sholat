import { useMemo, useState } from "react";
import {
  Moon,
  ChevronLeft,
  ChevronRight,
  Check,
  CalendarDays,
  Ban,
} from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { computeFastDays, type FastDay } from "@/lib/fasting";

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const TYPE_COLORS: Record<FastDay["type"], string> = {
  "senin-kamis": "bg-primary-600/15 text-[var(--color-primary-on-surface)]",
  "ayyamul-bidh": "bg-accent-500/15 text-[var(--color-accent-on-surface)]",
  khusus: "bg-rose-600/15 text-rose-700 dark:text-rose-400",
  haram: "bg-red-600/15 text-red-700 dark:text-red-400",
};

export default function PuasaSunnahPage() {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const allDays = useMemo(
    () => computeFastDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const sunnahDays = useMemo(
    () => allDays.filter((d) => d.type !== "haram"),
    [allDays]
  );
  const haramDays = useMemo(
    () => allDays.filter((d) => d.type === "haram"),
    [allDays]
  );

  const goToPrev = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goToNext = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingDays = sunnahDays.filter((d) => d.date >= today);
  const pastDays = sunnahDays.filter((d) => d.date < today);

  return (
    <div className="animate-fade-in">
      <AppBar
        title="Puasa Sunnah"
        subtitle="Jadwal & kalkulasi kalender Umm al-Qura"
        showBack
      />

      <div className="px-4 py-4 space-y-4">
        {/* Month Navigator */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={goToPrev}
            aria-label="Bulan sebelumnya"
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-surface-100 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-surface-700" />
          </button>
          <h2 className="text-sm font-semibold text-surface-900">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </h2>
          <button
            type="button"
            onClick={goToNext}
            aria-label="Bulan berikutnya"
            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-surface-100 transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-surface-700" />
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-2">
          <Card className="p-3 text-center">
            <p className="text-lg font-bold text-[var(--color-primary-on-surface)] tabular-nums">
              {sunnahDays.length}
            </p>
            <p className="text-[11px] text-surface-500">Total Sunnah</p>
          </Card>
          <Card className="p-3 text-center">
            <p className="text-lg font-bold text-[var(--color-accent-on-surface)] tabular-nums">
              {
                sunnahDays.filter(
                  (d) => d.type === "ayyamul-bidh" || d.type === "khusus"
                ).length
              }
            </p>
            <p className="text-[11px] text-surface-500">Khusus</p>
          </Card>
          <Card className="p-3 text-center">
            <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {upcomingDays.length}
            </p>
            <p className="text-[11px] text-surface-500">Mendatang</p>
          </Card>
        </div>

        {/* Forbidden fasting days alert if any fall in this month */}
        {haramDays.length > 0 && (
          <Card className="bg-red-600/10 border border-red-600/20">
            <div className="flex items-start gap-2.5">
              <Ban
                className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="text-xs font-semibold text-red-700 dark:text-red-400">
                  Hari Haram Berpuasa Bulan Ini
                </p>
                {haramDays.map((d) => (
                  <p
                    key={d.date.toISOString()}
                    className="text-xs text-surface-700"
                  >
                    <span className="font-medium">
                      {d.date.toLocaleDateString("id-ID", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      })}
                    </span>{" "}
                    — {d.description}
                  </p>
                ))}
              </div>
            </div>
          </Card>
        )}

        {/* Upcoming */}
        {upcomingDays.length > 0 && (
          <section>
            <h3 className="text-xs font-semibold text-surface-500 mb-2">
              Mendatang
            </h3>
            <div className="space-y-2">
              {upcomingDays.map((day) => (
                <div
                  key={day.date.getTime()}
                  className="card p-3 flex items-center gap-3"
                >
                  <div
                    className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
                      TYPE_COLORS[day.type]
                    )}
                  >
                    <Moon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-900">
                      {day.label}
                    </p>
                    <p className="text-xs text-surface-500">
                      {day.date.toLocaleDateString("id-ID", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}{" "}
                      · {day.hijriLabel}
                    </p>
                    {day.description && (
                      <p className="text-[11px] text-surface-500 mt-0.5">
                        {day.description}
                      </p>
                    )}
                  </div>
                  <CalendarDays
                    className="w-4 h-4 text-surface-400 shrink-0"
                    aria-hidden="true"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Past */}
        {pastDays.length > 0 && (
          <section>
            <h3 className="text-xs font-semibold text-surface-500 mb-2">
              Telah Lewat
            </h3>
            <div className="space-y-2">
              {pastDays.map((day) => (
                <div
                  key={day.date.getTime()}
                  className="card p-3 flex items-center gap-3 opacity-65"
                >
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-surface-100 shrink-0">
                    <Check className="w-4 h-4 text-surface-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-700">
                      {day.label}
                    </p>
                    <p className="text-xs text-surface-500">
                      {day.date.toLocaleDateString("id-ID", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })}{" "}
                      · {day.hijriLabel}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {sunnahDays.length === 0 && (
          <div className="py-12 text-center">
            <Moon className="w-10 h-10 text-surface-400 mx-auto mb-3" />
            <p className="text-sm text-surface-600">
              Tidak ada jadwal puasa sunnah bulan ini (bertepatan dengan bulan
              puasa wajib Ramadhan).
            </p>
          </div>
        )}

        {/* Info */}
        <Card className="border border-surface-200">
          <h3 className="text-xs font-semibold text-surface-700 mb-2">
            Panduan Puasa Sunnah &amp; Hari Terlarang
          </h3>
          <div className="space-y-1.5 text-xs text-surface-600 leading-relaxed">
            <p>
              <span className="font-medium text-surface-800">Senin-Kamis:</span>{" "}
              Disunnahkan setiap minggu (HR. Tirmidzi)
            </p>
            <p>
              <span className="font-medium text-surface-800">Ayyamul Bidh:</span>{" "}
              Tanggal 13, 14, 15 bulan Hijriah kecuali 13 Dzulhijjah (HR. Nasa&apos;i)
            </p>
            <p>
              <span className="font-medium text-surface-800">Puasa Arafah:</span>{" "}
              9 Dzulhijjah bagi yang tidak berhaji (HR. Muslim)
            </p>
            <p>
              <span className="font-medium text-surface-800">Puasa Asyura:</span>{" "}
              10 Muharram + 9 Muharram (Tasu&apos;a) (HR. Muslim)
            </p>
            <p>
              <span className="font-medium text-surface-800">Haram Berpuasa:</span>{" "}
              Idul Fitri (1 Syawal), Idul Adha (10 Dzulhijjah), dan Hari Tasyrik
              (11–13 Dzulhijjah).
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
