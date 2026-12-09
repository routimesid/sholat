import { useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  MapPin,
  Moon,
  Sun,
  Monitor,
  Landmark,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings.store";
import { useHijriToday } from "@/hooks/useHijriToday";

interface AppBarProps {
  variant?: "dashboard" | "tab" | "detail";
  title: string;
  subtitle?: string;
  showBack?: boolean;
  fallbackBackTo?: string;
  rightAction?: React.ReactNode;
  className?: string;
}

export function AppBar({
  variant = "detail",
  title,
  subtitle,
  showBack = false,
  fallbackBackTo = "/",
  rightAction,
  className,
}: AppBarProps) {
  if (variant === "dashboard") {
    return <DashboardBar className={className} />;
  }

  if (variant === "tab") {
    return (
      <TabBar
        title={title}
        subtitle={subtitle}
        rightAction={rightAction}
        className={className}
      />
    );
  }

  return (
    <DetailBar
      title={title}
      subtitle={subtitle}
      showBack={showBack}
      fallbackBackTo={fallbackBackTo}
      rightAction={rightAction}
      className={className}
    />
  );
}

/* ── Dashboard variant ─────────────────────────────────────── */

function DashboardBar({ className }: { className?: string }) {
  const navigate = useNavigate();
  const location = useSettingsStore((s) => s.location);
  const { data: hijri } = useHijriToday();

  const locationLabel = location?.city
    ? location.city
    : location
      ? `${location.latitude.toFixed(2)}, ${location.longitude.toFixed(2)}`
      : "Atur lokasi";

  return (
    <header
      className={cn(
        "gradient-header pattern-islamic text-white",
        "sticky top-0 z-(--z-header) safe-top",
        "px-4 pb-3",
        className
      )}
    >
      <div className="flex items-center justify-between max-w-2xl mx-auto">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
            <Landmark className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-semibold tracking-tight leading-tight truncate">
              Tuntunan Ibadah
            </h1>
            <div className="flex items-center gap-1.5 text-xs text-white/90 flex-wrap">
              <button
                type="button"
                onClick={() => navigate("/pengaturan/lokasi")}
                className="inline-flex items-center gap-0.5 hover:underline focus-visible:outline-white truncate max-w-[140px]"
                aria-label={`Lokasi saat ini: ${locationLabel}. Ketuk untuk ubah lokasi`}
              >
                <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{locationLabel}</span>
              </button>
              {hijri && (
                <>
                  <span className="text-white/60" aria-hidden="true">
                    ·
                  </span>
                  <span className="truncate">
                    {hijri.day} {hijri.monthName} {hijri.year} H
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <ThemeToggle variant="dashboard" />
      </div>
    </header>
  );
}

/* ── Tab variant (top-level nav pages) ─────────────────────── */

function TabBar({
  title,
  subtitle,
  rightAction,
  className,
}: {
  title: string;
  subtitle?: string;
  rightAction?: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "sticky top-0 z-(--z-header) safe-top",
        "bg-elevated border-b border-surface-200",
        "px-4 pb-3",
        className
      )}
    >
      <div className="flex items-center justify-between max-w-2xl mx-auto">
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-bold text-surface-900 truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-surface-500 truncate">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-1">
          {rightAction}
          <ThemeToggle variant="tab" />
        </div>
      </div>
    </header>
  );
}

/* ── Detail variant (sub-pages with back) ──────────────────── */

function DetailBar({
  title,
  subtitle,
  showBack,
  fallbackBackTo,
  rightAction,
  className,
}: {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  fallbackBackTo: string;
  rightAction?: React.ReactNode;
  className?: string;
}) {
  const navigate = useNavigate();

  const handleBack = () => {
    // Support direct deep links where history has no prior in-app entry
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(fallbackBackTo);
    }
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-(--z-header) safe-top",
        "bg-elevated border-b border-surface-200",
        "px-4 pb-3",
        className
      )}
    >
      <div className="flex items-center gap-2 max-w-2xl mx-auto">
        {showBack && (
          <button
            type="button"
            onClick={handleBack}
            className="w-10 h-10 -ml-2 flex items-center justify-center rounded-xl hover:bg-surface-100 transition-colors shrink-0"
            aria-label="Kembali"
          >
            <ChevronLeft className="w-5 h-5 text-surface-700" />
          </button>
        )}
        <div className="flex-1 min-w-0">
          <h1 className="text-base font-semibold text-surface-900 truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-surface-500 truncate">{subtitle}</p>
          )}
        </div>
        {rightAction && <div className="shrink-0">{rightAction}</div>}
      </div>
    </header>
  );
}

/* ── Shared theme toggle button ────────────────────────────── */

function ThemeToggle({ variant }: { variant: "dashboard" | "tab" }) {
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  const toggle = () => {
    if (theme === "dark") setTheme("light");
    else if (theme === "light") setTheme("system");
    else setTheme("dark");
  };

  const isDashboard = variant === "dashboard";
  const iconClass = cn("w-4.5 h-4.5", !isDashboard && "text-surface-600");

  const Icon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;

  const label =
    theme === "dark"
      ? "Mode gelap (klik untuk terang)"
      : theme === "light"
        ? "Mode terang (klik untuk sistem)"
        : "Mengikuti sistem (klik untuk gelap)";

  return (
    <button
      type="button"
      onClick={toggle}
      className={cn(
        "w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0",
        isDashboard
          ? "bg-white/15 hover:bg-white/25"
          : "hover:bg-surface-100 text-surface-600"
      )}
      aria-label={label}
      title={label}
    >
      <Icon className={iconClass} />
    </button>
  );
}
