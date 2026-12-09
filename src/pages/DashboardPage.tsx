import { lazy, Suspense, useMemo } from "react";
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
} from "lucide-react";
import { usePrayerTimes } from "@/hooks/usePrayerTimes";
import { useCountdown } from "@/hooks/useCountdown";
import { usePrayerNotification } from "@/hooks/usePrayerNotification";
import { useRamadanMode } from "@/hooks/useRamadanMode";
import { useSettingsStore } from "@/stores/settings.store";
import { formatTime } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ErrorState } from "@/components/ui/ErrorState";
import { AppBar } from "@/components/layout/AppBar";
import { SholatTrackerWidget } from "@/components/dashboard/SholatTrackerWidget";
import { PRAYER_NAMES_ID } from "@/types";
import type { PrayerName } from "@/types";
import rotatingDoaData from "@/data/rotating-doa.json";

const OnboardingPage = lazy(() => import("@/pages/OnboardingPage"));

const QUICK_ACTIONS = [
  { to: "/sholat", icon: BookOpen, label: "Sholat", color: "bg-primary-600/15 text-[var(--color-primary-on-surface)]" },
  { to: "/quran", icon: BookOpenText, label: "Al-Quran", color: "bg-blue-600/15 text-blue-600" },
  { to: "/dzikir", icon: Hand, label: "Dzikir & Doa", color: "bg-amber-600/15 text-amber-600" },
  { to: "/tasbih", icon: Timer, label: "Tasbih", color: "bg-purple-600/15 text-purple-600" },
  { to: "/qibla", icon: Compass, label: "Kiblat", color: "bg-teal-600/15 text-teal-600" },
  { to: "/wudhu", icon: Droplets, label: "Wudhu", color: "bg-sky-600/15 text-sky-600" },
  { to: "/kalender", icon: CalendarDays, label: "Kalender", color: "bg-rose-600/15 text-rose-600" },
  { to: "/zakat", icon: Calculator, label: "Zakat", color: "bg-emerald-600/15 text-emerald-600" },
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
  const { times, nextPrayer, nextPrayerTime, isLoading, error } =
    usePrayerTimes();
  const { formatted: countdown } = useCountdown(nextPrayerTime);
  const navigate = useNavigate();

  // Activate prayer notifications
  usePrayerNotification();

  // Ramadan awareness
  const { isRamadan, dayOfRamadan } = useRamadanMode();

  // Onboarding
  const hasCompletedOnboarding = useSettingsStore((s) => s.hasCompletedOnboarding);

  // Imsak time (roughly Fajr - 10 min)
  const imsakTime = useMemo(() => {
    if (!isRamadan || !times) return null;
    return new Date(times.fajr.getTime() - 10 * 60000);
  }, [isRamadan, times]);

  // Rotating daily content (consistent per day)
  const dailyDoa = useMemo(() => {
    const today = new Date();
    const dayIndex = Math.floor(today.getTime() / 86400000) % rotatingDoaData.length;
    return rotatingDoaData[dayIndex];
  }, []);

  return (
    <div className="animate-fade-in">
      <AppBar variant="dashboard" title="Tuntunan Ibadah" />

      {!hasCompletedOnboarding && (
        <Suspense fallback={null}>
          <OnboardingPage />
        </Suspense>
      )}

      <div className="px-4 py-4 space-y-5">
      {/* Prayer Time Hero Card */}
      <Card className="!p-0 overflow-hidden">
        <div className="gradient-primary pattern-islamic text-white p-5">
          {isLoading ? (
            <LoadingSpinner className="py-6" text="Memuat waktu sholat..." />
          ) : error ? (
            <ErrorState message={error} className="py-4 text-white/80" />
          ) : nextPrayer && nextPrayerTime ? (
            <div className="text-center">
              <p className="text-sm text-white/70 mb-1">Waktu sholat berikutnya</p>
              <h2 className="text-2xl font-bold mb-1">
                {PRAYER_NAMES_ID[nextPrayer]}
              </h2>
              <p className="text-3xl font-bold tabular-nums tracking-wide mb-2">
                {formatTime(nextPrayerTime)}
              </p>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-sm">
                <Timer className="w-3.5 h-3.5" />
                <span className="tabular-nums">{countdown}</span>
              </div>
            </div>
          ) : (
            <p className="text-center text-white/70 py-4">
              Waktu sholat tidak tersedia
            </p>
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
                        ? "text-[var(--color-primary-on-surface)]"
                        : "text-surface-800"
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
        <Card className="!p-0 overflow-hidden border border-accent-500/20">
          <div className="bg-accent-500/10 p-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl" aria-hidden="true">🌙</span>
              <div className="flex-1">
                <p className="text-xs font-bold text-[var(--color-accent-on-surface)]">Ramadan Mubarak!</p>
                <p className="text-[10px] text-[var(--color-accent-on-surface)] opacity-75">Hari ke-{dayOfRamadan} dari 30</p>
              </div>
              <div className="text-right">
                {imsakTime && (
                  <div>
                    <p className="text-[10px] text-[var(--color-accent-on-surface)] opacity-75">Imsak</p>
                    <p className="text-sm font-bold text-[var(--color-accent-on-surface)] tabular-nums">{formatTime(imsakTime)}</p>
                  </div>
                )}
              </div>
              {times && (
                <div className="text-right">
                  <p className="text-[10px] text-[var(--color-accent-on-surface)] opacity-75">Buka</p>
                  <p className="text-sm font-bold text-[var(--color-accent-on-surface)] tabular-nums">{formatTime(times.maghrib)}</p>
                </div>
              )}
            </div>
            {/* Ramadan progress */}
            <div className="mt-3">
              <div
                className="w-full h-1.5 bg-accent-200/40 rounded-full overflow-hidden"
                role="progressbar"
                aria-valuemin={1}
                aria-valuemax={30}
                aria-valuenow={dayOfRamadan}
                aria-label={`Hari Ramadan ${dayOfRamadan} dari 30`}
              >
                <div
                  className="h-full bg-accent-500 rounded-full transition-all"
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
        <h3 className="text-sm font-semibold text-surface-700 mb-3 px-1">
          Menu Utama
        </h3>
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
          {QUICK_ACTIONS.map(({ to, icon: Icon, label, color }) => (
            <button
              key={to}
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
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-surface-700">
                {label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Daily Reminder (Rotating) */}
      <Card className="border border-accent-500/20">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-accent-500/15 flex items-center justify-center flex-shrink-0 mt-0.5">
            <BookOpen className="w-5 h-5 text-[var(--color-accent-on-surface)]" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-[var(--color-accent-on-surface)] mb-1">
              {dailyDoa.type === "hadits" ? "Hadits Hari Ini" : dailyDoa.type === "doa" ? "Doa Hari Ini" : "Ayat Hari Ini"}
            </p>
            <p className="font-arabic text-right text-base leading-relaxed text-surface-900 mb-1">
              {dailyDoa.arabic}
            </p>
            <p className="text-xs text-surface-600 italic">
              "{dailyDoa.translation}" ({dailyDoa.source})
            </p>
          </div>
        </div>
      </Card>
      </div>
    </div>
  );
}
