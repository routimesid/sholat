import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, MapPin, Moon, Sun, Monitor, Landmark } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings.store";
import { getHijriDate } from "@/lib/aladhan-api";
import type { HijriDate } from "@/types";

const HIJRI_CACHE_KEY = "ibadah-hijri-cache-v1";

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function readCachedHijri(): HijriDate | null {
  try {
    const raw = sessionStorage.getItem(HIJRI_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { key: string; data: HijriDate };
    return parsed.key === todayKey() ? parsed.data : null;
  } catch {
    return null;
  }
}

function writeCachedHijri(data: HijriDate) {
  try {
    sessionStorage.setItem(
      HIJRI_CACHE_KEY,
      JSON.stringify({ key: todayKey(), data })
    );
  } catch {
    // ignore storage errors
  }
}

interface AppBarProps {
  variant?: "dashboard" | "tab" | "detail";
  title: string;
  subtitle?: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
  className?: string;
}

export function AppBar({
  variant = "detail",
  title,
  subtitle,
  showBack = false,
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
      rightAction={rightAction}
      className={className}
    />
  );
}

/* ── Dashboard variant ─────────────────────────────────────── */

function DashboardBar({ className }: { className?: string }) {
  const location = useSettingsStore((s) => s.location);
  const [hijri, setHijri] = useState<HijriDate | null>(() => readCachedHijri());

  useEffect(() => {
    if (hijri) return;
    let cancelled = false;
    getHijriDate()
      .then((data) => {
        if (cancelled) return;
        setHijri(data);
        writeCachedHijri(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [hijri]);

  return (
    <header
      className={cn(
        "gradient-header pattern-islamic text-white",
        "sticky top-0 z-(--z-header) safe-top",
        "px-4 pb-3",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight leading-tight">
              Tuntunan Ibadah
            </h1>
            <div className="flex items-center gap-2 text-xs text-white/75">
              <span className="flex items-center gap-0.5">
                <MapPin className="w-3 h-3" />
                {location?.city ?? "Memuat..."}
              </span>
              {hijri && (
                <>
                  <span className="text-white/40">·</span>
                  <span>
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
        className,
      )}
    >
      <div className="flex items-center justify-between">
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
  rightAction,
  className,
}: {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
  className?: string;
}) {
  const navigate = useNavigate();

  return (
    <header
      className={cn(
        "sticky top-0 z-(--z-header) safe-top",
        "bg-elevated border-b border-surface-200",
        "flex items-center gap-3 px-4 pb-3",
        className,
      )}
    >
      {showBack && (
        <button
          onClick={() => navigate(-1)}
          className="w-8 h-8 -ml-1 flex items-center justify-center rounded-lg hover:bg-surface-100 transition-colors"
          aria-label="Kembali"
        >
          <ChevronLeft className="w-5 h-5 text-surface-700" />
        </button>
      )}
      <div className="flex-1 min-w-0">
        <h2 className="text-base font-semibold text-surface-900 truncate">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs text-surface-500 truncate">{subtitle}</p>
        )}
      </div>
      {rightAction && <div>{rightAction}</div>}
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
  const iconClass = cn("w-4 h-4", !isDashboard && "text-surface-600");

  const Icon =
    theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;

  const label =
    theme === "dark"
      ? "Mode gelap (klik untuk terang)"
      : theme === "light"
      ? "Mode terang (klik untuk sistem)"
      : "Mengikuti sistem (klik untuk gelap)";

  return (
    <button
      onClick={toggle}
      className={cn(
        "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
        isDashboard
          ? "bg-white/15 hover:bg-white/25"
          : "hover:bg-surface-100 text-surface-600",
      )}
      aria-label={label}
      title={label}
    >
      <Icon className={iconClass} />
    </button>
  );
}
