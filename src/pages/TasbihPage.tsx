import { useEffect, useCallback } from "react";
import { RotateCcw, History } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { ArabicText } from "@/components/ui/ArabicText";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { useTasbihStore } from "@/stores/tasbih.store";

export default function TasbihPage() {
  const {
    count,
    targetCount,
    activePreset,
    presets,
    history,
    increment,
    reset,
    setPreset,
    saveToHistory,
  } = useTasbihStore();

  const progress = targetCount > 0 ? Math.min(count / targetCount, 1) : 0;
  const isComplete = count >= targetCount;

  const handleTap = useCallback(() => {
    if (isComplete) return;
    increment();

    // Haptic feedback
    if ("vibrate" in navigator) {
      navigator.vibrate(10);
    }

    // Save on completion
    if (count + 1 >= targetCount) {
      saveToHistory();
      if ("vibrate" in navigator) {
        navigator.vibrate([50, 30, 50]);
      }
    }
  }, [count, targetCount, isComplete, increment, saveToHistory]);

  // Keyboard support
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        handleTap();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleTap]);

  const circumference = 2 * Math.PI * 90;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="animate-fade-in">
      <AppBar variant="detail" title="Tasbih Digital" subtitle="Penghitung dzikir" showBack />

      <div className="px-4 py-4 space-y-5">
        {/* Preset selector */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 -mx-4 px-4">
          {presets.map((preset) => (
            <button
              key={preset.id}
              onClick={() => setPreset(preset)}
              className={cn(
                "flex-shrink-0 px-3 py-2 rounded-xl text-xs font-medium transition-all",
                activePreset?.id === preset.id
                  ? "bg-primary-700 text-white shadow-md"
                  : "bg-surface-50 text-surface-700 border border-surface-200 hover:bg-surface-100"
              )}
            >
              {preset.name}
            </button>
          ))}
        </div>

        {/* Active dzikir display */}
        {activePreset && (
          <div className="text-center">
            <ArabicText
              text={activePreset.arabic}
              size="xl"
              className="!text-center mb-1"
            />
            <p className="text-xs text-surface-500">
              {activePreset.description}
            </p>
          </div>
        )}

        {/* Counter circle */}
        <div className="flex justify-center">
          <div className="relative">
            <svg
              width="220"
              height="220"
              viewBox="0 0 200 200"
              className="-rotate-90"
            >
              {/* Background circle */}
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                className="text-surface-200"
              />
              {/* Progress circle */}
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className={cn(
                  "transition-all duration-200",
                  isComplete ? "text-accent-500" : "text-[var(--color-primary-on-surface)]"
                )}
              />
            </svg>

            {/* Tap area */}
            <button
              onClick={handleTap}
              disabled={isComplete}
              className={cn(
                "absolute inset-0 flex flex-col items-center justify-center",
                "rounded-full transition-transform active:scale-95",
                isComplete && "cursor-default"
              )}
              aria-label={`Hitung: ${count}`}
            >
              <span
                className={cn(
                  "text-5xl font-bold tabular-nums",
                  isComplete ? "text-[var(--color-accent-on-surface)]" : "text-surface-900"
                )}
              >
                {count}
              </span>
              <span className="text-sm text-surface-400 tabular-nums">
                / {targetCount}
              </span>
              {!isComplete && (
                <span className="text-xs text-surface-400 mt-2">
                  Ketuk untuk menghitung
                </span>
              )}
              {isComplete && (
                <span className="text-xs text-[var(--color-accent-on-surface)] font-medium mt-2">
                  Selesai ✓
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Reset button */}
        <div className="flex justify-center">
          <button
            onClick={() => {
              if (count > 0) saveToHistory();
              reset();
            }}
            className="flex items-center gap-2 px-4 py-2 text-sm text-surface-600 bg-surface-100 rounded-xl hover:bg-surface-200 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>

        {/* History */}
        {history.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-3 px-1">
              <History className="w-4 h-4 text-surface-400" />
              <h3 className="text-sm font-semibold text-surface-700">
                Riwayat
              </h3>
            </div>
            <div className="space-y-1.5">
              {history.slice(0, 10).map((entry, idx) => (
                <Card key={idx} className="!p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-surface-800">
                        {entry.preset}
                      </p>
                      <p className="text-xs text-surface-400">
                        {new Date(entry.date).toLocaleString("id-ID", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-[var(--color-primary-on-surface)] tabular-nums">
                      {entry.count}×
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
