import { NavLink } from "react-router-dom";
import {
  Home,
  BookOpen,
  BookOpenText,
  Hand,
  MoreHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/", icon: Home, label: "Beranda" },
  { to: "/sholat", icon: BookOpen, label: "Sholat" },
  { to: "/quran", icon: BookOpenText, label: "Al-Quran" },
  { to: "/dzikir", icon: Hand, label: "Dzikir" },
  { to: "/lainnya", icon: MoreHorizontal, label: "Lainnya" },
] as const;

export function BottomNav() {
  return (
    <nav
      aria-label="Navigasi utama"
      className={cn(
        "fixed bottom-0 left-0 right-0 z-(--z-nav)",
        "bg-elevated border-t border-surface-200 shadow-(--shadow-nav)"
      )}
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="flex items-center justify-around h-16 max-w-2xl mx-auto">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center justify-center gap-0.5 min-w-14 min-h-12 px-2 py-1 rounded-xl",
                "transition-colors duration-150",
                isActive
                  ? "text-[var(--color-primary-on-surface)]"
                  : "text-surface-500 hover:text-surface-800"
              )
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={cn(
                    "px-2.5 py-1 rounded-xl transition-all duration-200",
                    isActive && "bg-primary-600/15"
                  )}
                >
                  <Icon
                    className={cn("w-5 h-5", isActive && "stroke-[2.5px]")}
                    aria-hidden="true"
                  />
                </div>
                <span
                  className={cn(
                    "text-[11px] leading-tight",
                    isActive ? "font-semibold" : "font-medium"
                  )}
                >
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
