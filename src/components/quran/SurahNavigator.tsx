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
    <div className="sticky top-0 z-10 bg-elevated/95 backdrop-blur-sm border-b border-surface-200">
      <div className="flex items-center justify-between h-9 px-2">
        {/* Prev */}
        <button
          onClick={() => prevSurah && onNavigate(prevSurah.number)}
          disabled={!prevSurah}
          aria-label={prevSurah ? `Surah sebelumnya: ${prevSurah.name}` : "Tidak ada surah sebelumnya"}
          className={cn(
            "flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors min-w-0",
            prevSurah
              ? "text-surface-700 hover:bg-surface-100"
              : "text-surface-300 cursor-not-allowed"
          )}
        >
          <ChevronLeft className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="truncate max-w-[80px]">
            {prevSurah?.name ?? "—"}
          </span>
        </button>

        {/* Center indicator */}
        <button
          onClick={onJumpToSurah}
          aria-label="Lompat ke surah lain"
          className="px-3 py-1 rounded-lg text-xs font-bold text-primary-700 bg-primary-50 hover:bg-primary-100 transition-colors"
        >
          {currentNumber}/114
        </button>

        {/* Next */}
        <button
          onClick={() => nextSurah && onNavigate(nextSurah.number)}
          disabled={!nextSurah}
          aria-label={nextSurah ? `Surah berikutnya: ${nextSurah.name}` : "Tidak ada surah berikutnya"}
          className={cn(
            "flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors min-w-0",
            nextSurah
              ? "text-surface-700 hover:bg-surface-100"
              : "text-surface-300 cursor-not-allowed"
          )}
        >
          <span className="truncate max-w-[80px]">
            {nextSurah?.name ?? "—"}
          </span>
          <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
        </button>
      </div>
    </div>
  );
}
