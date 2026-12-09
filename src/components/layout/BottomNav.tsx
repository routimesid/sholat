import { NavLink } from "react-router-dom";
import { Home, BookOpen, BookOpenText, Hand, MoreHorizontal } from "lucide-react";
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
      className={cn(
        "fixed bottom-0 left-0 right-0 z-(--z-nav)",
        "bg-elevated border-t border-surface-200 shadow-(--shadow-nav)"
      )}
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center justify-center gap-0.5 w-16 py-1",
                "transition-colors duration-150",
                isActive
                  ? "text-primary-800"
                  : "text-surface-500 hover:text-surface-700"
              )
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={cn(
                    "p-1 rounded-xl transition-all duration-200",
                    isActive && "bg-primary-100"
                  )}
                >
                  <Icon
                    className={cn("w-5 h-5", isActive && "stroke-[2.5px]")}
                  />
                </div>
                <span
                  className={cn(
                    "text-[10px] leading-tight",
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
