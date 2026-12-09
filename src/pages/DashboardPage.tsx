import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  BookOpenText,
  Hand,
  Compass,
  Calculator,
  CalendarDays,
  Droplets,
  Timer,
  MapPin,
} from "lucide-react";
import { usePrayerTimes } from "@/hooks/usePrayerTimes";
import { useCountdown } from "@/hooks/useCountdown";
import { useRamadanMode } from "@/hooks/useRamadanMode";
import { formatTime, cn } from "@/lib/utils";
import { getLocalDayNumber } from "@/lib/date-utils";
import { Card } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ErrorState } from "@/components/ui/ErrorState";
import { AppBar } from "@/components/layout/AppBar";
import { SholatTrackerWidget } from "@/components/dashboard/SholatTrackerWidget";
import { PRAYER_NAMES_ID } from "@/types";
import type { PrayerName } from "@/types";
import rotatingDoaData from "@/data/rotating-doa.json";

const QUICK_ACTIONS = [
  {
    to: "/sholat",
    icon: BookOpen,
    label: "Sholat",
    color: "bg-primary-600/15 text-[var(--color-primary-on-surface)]",
  },
  {
    to: "/quran",
    icon: BookOpenText,
    label: "Al-Quran",
    color: "bg-blue-600/15 text-blue-700 dark:text-blue-400",
  },
  {
    to: "/dzikir",
    icon: Hand,
    label: "Dzikir & Doa",
    color: "bg-amber-600/15 text-[var(--color-accent-on-surface)]",
  },
  {
    to: "/tasbih",
    icon: Timer,
    label: "Tasbih",
    color: "bg-purple-600/15 text-purple-700 dark:text-purple-400",
  },
  {
    to: "/qibla",
    icon: Compass,
    label: "Kiblat",
    color: "bg-teal-600/15 text-teal-700 dark:text-teal-400",
  },
  {
    to: "/wudhu",
    icon: Droplets,
    label: "Wudhu",
    color: "bg-sky-600/15 text-sky-700 dark:text-sky-400",
  },
  {
    to: "/kalender",
    icon: CalendarDays,
    label: "Kalender",
    color: "bg-rose-600/15 text-rose-700 dark:text-rose-400",
  },
  {
    to: "/zakat",
    icon: Calculator,
    label: "Zakat",
    color: "bg-emerald-600/15 text-emerald-700 dark:text-emerald-400",
  },
] as const;

const PRAYER_KEYS: PrayerName[] = [
  "fajr",
  "sunrise",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
];

export default function DashboardPage() {
  const {
    times,
    nextPrayer,
    nextPrayerTime,
    isLoading,
    error,
    requestLocation,
  } = usePrayerTimes();
  const { formatted: countdown } = useCountdown(nextPrayerTime);
  const navigate = useNavigate();

  const { isRamadan, dayOfRamadan } = useRamadanMode();

  // Imsak time (Fajr - 10 minutes, Kemenag RI convention)
  const imsakTime = useMemo(() => {
    if (!isRamadan || !times) return null;
    return new Date(times.fajr.getTime() - 10 * 60000);
  }, [isRamadan, times]);

  // Rotating daily content (rotates at local midnight)
  const localDayNum = getLocalDayNumber();
  const dailyDoa = useMemo(() => {
    const dayIndex =
      ((localDayNum % rotatingDoaData.length) + rotatingDoaData.length) %
      rotatingDoaData.length;
    return rotatingDoaData[dayIndex];
  }, [localDayNum]);

  return (
    <div className="animate-fade-in">
      <AppBar variant="dashboard" title="Tuntunan Ibadah" />

      <div className="px-4 py-4 space-y-5">
        {/* Prayer Time Hero Card */}
        <Card className="p-0 overflow-hidden">
          <div className="gradient-primary pattern-islamic text-white p-5">
            {isLoading ? (
              <LoadingSpinner className="py-6" text="Memuat waktu sholat..." />
            ) : error ? (
              <div className="flex flex-col items-center">
                <ErrorState
                  message={error}
                  inverted
                  onRetry={requestLocation}
                  retryLabel="Deteksi Ulang"
                  className="py-4"
                />
                <button
                  type="button"
                  onClick={() => navigate("/pengaturan/lokasi")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-primary-800 text-xs font-semibold hover:bg-white/90 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Atur Lokasi Manual
                </button>
              </div>
            ) : nextPrayer && nextPrayerTime ? (
              <div className="text-center">
                <p className="text-sm text-white/90 mb-1">
                  Waktu sholat berikutnya
                </p>
                <h2 className="text-2xl font-bold mb-1">
                  {PRAYER_NAMES_ID[nextPrayer]}
                </h2>
                <p className="text-3xl font-bold tabular-nums tracking-wide mb-2">
                  {formatTime(nextPrayerTime)}
                </p>
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/20 text-sm font-medium">
                  <Timer className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="tabular-nums">{countdown}</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-4 space-y-3">
                <p className="text-sm text-white/90">
                  Lokasi belum diatur untuk menghitung jadwal sholat.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/pengaturan/lokasi")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-primary-800 text-xs font-semibold hover:bg-white/90 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Atur Lokasi
                </button>
              </div>
            )}
          </div>

          {/* Prayer list */}
          {times && (
            <div className="divide-y divide-surface-200">
              {PRAYER_KEYS.map((key) => {
                const isNext = key === nextPrayer;
                return (
                  <div
                    key={key}
                    className={cn(
                      "flex items-center justify-between px-5 py-3",
                      isNext && "bg-primary-600/10"
                    )}
                  >
                    <span
                      className={cn(
                        "text-sm",
                        isNext
                          ? "font-semibold text-[var(--color-primary-on-surface)]"
                          : "text-surface-600"
                      )}
                    >
                      {PRAYER_NAMES_ID[key]}
                    </span>
                    <span
                      className={cn(
                        "text-sm tabular-nums font-medium",
                        isNext
                          ? "text-[var(--color-primary-on-surface)] font-semibold"
                          : "text-surface-900"
                      )}
                    >
                      {formatTime(times[key])}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Ramadan Banner */}
        {isRamadan && (
          <Card className="p-0 overflow-hidden border border-accent-500/25">
            <div className="bg-accent-500/10 p-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl" aria-hidden="true">
                  🌙
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[var(--color-accent-on-surface)]">
                    Ramadan Mubarak!
                  </p>
                  <p className="text-[11px] text-surface-600">
                    Hari ke-{dayOfRamadan} dari 30
                  </p>
                </div>
                {imsakTime && (
                  <div className="text-right">
                    <p className="text-[11px] text-surface-600">Imsak</p>
                    <p className="text-sm font-bold text-[var(--color-accent-on-surface)] tabular-nums">
                      {formatTime(imsakTime)}
                    </p>
                  </div>
                )}
                {times && (
                  <div className="text-right">
                    <p className="text-[11px] text-surface-600">Buka</p>
                    <p className="text-sm font-bold text-[var(--color-accent-on-surface)] tabular-nums">
                      {formatTime(times.maghrib)}
                    </p>
                  </div>
                )}
              </div>
              <div className="mt-3">
                <div
                  className="w-full h-1.5 bg-surface-200 rounded-full overflow-hidden"
                  role="progressbar"
                  aria-valuemin={1}
                  aria-valuemax={30}
                  aria-valuenow={dayOfRamadan}
                  aria-label={`Hari Ramadan ${dayOfRamadan} dari 30`}
                >
                  <div
                    className="h-full bg-accent-600 rounded-full transition-all"
                    style={{ width: `${(dayOfRamadan / 30) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Sholat Tracker */}
        <SholatTrackerWidget />

        {/* Quick Actions Grid */}
        <section>
          <h2 className="text-sm font-semibold text-surface-700 mb-3 px-1">
            Menu Utama
          </h2>
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {QUICK_ACTIONS.map(({ to, icon: Icon, label, color }) => (
              <button
                key={to}
                type="button"
                onClick={() => navigate(to)}
                aria-label={label}
                className="flex flex-col items-center gap-2 py-3 rounded-xl hover:bg-surface-100 transition-colors active:scale-95"
              >
                <div
                  className={cn(
                    "w-11 h-11 rounded-xl flex items-center justify-center icon-accent",
                    color
                  )}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="text-xs font-medium text-surface-700">
                  {label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Daily Reminder (Rotating) */}
        <Card className="border border-accent-500/25">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-accent-500/15 flex items-center justify-center shrink-0 mt-0.5">
              <BookOpen
                className="w-5 h-5 text-[var(--color-accent-on-surface)]"
                aria-hidden="true"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[var(--color-accent-on-surface)] mb-1">
                {dailyDoa.type === "hadits"
                  ? "Hadits Hari Ini"
                  : dailyDoa.type === "doa"
                    ? "Doa Hari Ini"
                    : "Ayat Hari Ini"}
              </p>
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic text-right text-lg text-surface-900 mb-1"
              >
                {dailyDoa.arabic}
              </p>
              <p className="text-xs text-surface-600 italic leading-relaxed">
                &ldquo;{dailyDoa.translation}&rdquo; ({dailyDoa.source})
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
