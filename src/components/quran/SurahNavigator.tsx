import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SurahNavInfo } from "@/types";

interface SurahNavigatorProps {
  currentNumber: number;
  prevSurah?: SurahNavInfo;
  nextSurah?: SurahNavInfo;
  onNavigate: (surahNumber: number) => void;
  onJumpToSurah?: () => void;
}

export function SurahNavigator({
  currentNumber,
  prevSurah,
  nextSurah,
  onNavigate,
  onJumpToSurah,
}: SurahNavigatorProps) {
  return (
    <div
      className="sticky z-30 bg-elevated/95 backdrop-blur-sm border-b border-surface-200"
      style={{ top: "calc(var(--spacing-safe-top) + var(--header-height))" }}
    >
      <div className="flex items-center justify-between h-11 px-2 max-w-2xl mx-auto">
        <button
          type="button"
          onClick={() => prevSurah && onNavigate(prevSurah.number)}
          disabled={!prevSurah}
          aria-label={
            prevSurah
              ? `Surah sebelumnya: ${prevSurah.name}`
              : "Tidak ada surah sebelumnya"
          }
          className={cn(
            "flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors min-w-0 min-h-9",
            prevSurah
              ? "text-surface-700 hover:bg-surface-100"
              : "text-surface-400 opacity-50 cursor-not-allowed"
          )}
        >
          <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate max-w-[96px]">
            {prevSurah?.name ?? "—"}
          </span>
        </button>

        {onJumpToSurah ? (
          <button
            type="button"
            onClick={onJumpToSurah}
            aria-label="Pilih surah lain"
            className="px-3 py-1.5 rounded-lg text-xs font-bold text-[var(--color-primary-on-surface)] bg-primary-600/15 hover:bg-primary-600/20 transition-colors tabular-nums"
          >
            {currentNumber}/114
          </button>
        ) : (
          <span className="px-3 py-1 rounded-lg text-xs font-bold text-[var(--color-primary-on-surface)] bg-primary-600/15 tabular-nums">
            {currentNumber}/114
          </span>
        )}

        <button
          type="button"
          onClick={() => nextSurah && onNavigate(nextSurah.number)}
          disabled={!nextSurah}
          aria-label={
            nextSurah
              ? `Surah berikutnya: ${nextSurah.name}`
              : "Tidak ada surah berikutnya"
          }
          className={cn(
            "flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors min-w-0 min-h-9",
            nextSurah
              ? "text-surface-700 hover:bg-surface-100"
              : "text-surface-400 opacity-50 cursor-not-allowed"
          )}
        >
          <span className="truncate max-w-[96px]">
            {nextSurah?.name ?? "—"}
          </span>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        </button>
      </div>
    </div>
  );
}
