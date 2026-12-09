import { useEffect, useCallback } from "react";
import { RotateCcw, History } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { ArabicText } from "@/components/ui/ArabicText";
import { Card } from "@/components/ui/Card";
import { cn, vibrate } from "@/lib/utils";
import { useTasbihStore } from "@/stores/tasbih.store";

const TARGET_PRESETS = [33, 99, 100, 1000] as const;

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
    setTargetCount,
    saveToHistory,
  } = useTasbihStore();

  const progress = targetCount > 0 ? Math.min(count / targetCount, 1) : 0;
  const isComplete = count >= targetCount;

  const handleTap = useCallback(() => {
    if (isComplete) return;
    increment();
    vibrate(10);

    // Save once upon completion
    if (count + 1 >= targetCount) {
      saveToHistory();
      vibrate([50, 30, 50]);
    }
  }, [count, targetCount, isComplete, increment, saveToHistory]);

  // Keyboard support (only when focus isn't on another interactive control)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.code !== "Space" && e.code !== "Enter") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        target.id !== "tasbih-counter-btn" &&
        (target.tagName === "BUTTON" ||
          target.tagName === "A" ||
          target.tagName === "INPUT" ||
          target.tagName === "SELECT" ||
          target.tagName === "TEXTAREA")
      ) {
        return;
      }
      e.preventDefault();
      handleTap();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleTap]);

  const handleReset = () => {
    // Only record partial session; completed sessions were already saved on target hit
    if (count > 0 && !isComplete) {
      saveToHistory();
    }
    reset();
  };

  const circumference = 2 * Math.PI * 90;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title="Tasbih Digital"
        subtitle="Penghitung dzikir"
        showBack
      />

      <div className="px-4 py-4 space-y-5">
        {/* Preset selector */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 -mx-4 px-4">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setPreset(preset)}
              aria-pressed={activePreset?.id === preset.id}
              className={cn(
                "shrink-0 px-3.5 py-2 rounded-xl text-xs font-medium transition-all",
                activePreset?.id === preset.id
                  ? "bg-primary-600 text-white shadow-md"
                  : "bg-surface-100 text-surface-700 border border-surface-200 hover:bg-surface-200"
              )}
            >
              {preset.name}
            </button>
          ))}
        </div>

        {/* Target count selector */}
        <div className="flex items-center justify-center gap-1.5">
          <span className="text-xs text-surface-500 mr-1">Target:</span>
          {TARGET_PRESETS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTargetCount(t)}
              aria-pressed={targetCount === t}
              className={cn(
                "px-2.5 py-1.5 rounded-lg text-xs font-medium tabular-nums transition-colors",
                targetCount === t
                  ? "bg-primary-600/15 text-[var(--color-primary-on-surface)] font-semibold"
                  : "bg-surface-100 text-surface-600 hover:bg-surface-200"
              )}
            >
              {t}×
            </button>
          ))}
        </div>

        {/* Active dzikir display */}
        {activePreset && (
          <div className="text-center">
            <ArabicText
              text={activePreset.arabic}
              size="xl"
              className="text-center mb-1"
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
              aria-hidden="true"
            >
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                className="text-surface-200"
              />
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
                  isComplete
                    ? "text-accent-600"
                    : "text-[var(--color-primary-on-surface)]"
                )}
              />
            </svg>

            <button
              id="tasbih-counter-btn"
              type="button"
              onClick={handleTap}
              disabled={isComplete}
              className={cn(
                "absolute inset-0 flex flex-col items-center justify-center",
                "rounded-full transition-transform active:scale-95",
                isComplete && "cursor-default"
              )}
              aria-label={`Hitung dzikir: ${count} dari ${targetCount}`}
            >
              <span
                className={cn(
                  "text-5xl font-bold tabular-nums",
                  isComplete
                    ? "text-[var(--color-accent-on-surface)]"
                    : "text-surface-900"
                )}
              >
                {count}
              </span>
              <span className="text-sm text-surface-500 tabular-nums">
                / {targetCount}
              </span>
              {!isComplete ? (
                <span className="text-xs text-surface-500 mt-2">
                  Ketuk untuk menghitung
                </span>
              ) : (
                <span className="text-xs text-[var(--color-accent-on-surface)] font-semibold mt-2">
                  Selesai ✓
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Reset button */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2.5 text-sm text-surface-700 bg-surface-100 rounded-xl hover:bg-surface-200 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            {isComplete ? "Mulai Ulang" : "Reset"}
          </button>
        </div>

        {/* History */}
        {history.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-3 px-1">
              <History className="w-4 h-4 text-surface-500" />
              <h2 className="text-sm font-semibold text-surface-700">
                Riwayat
              </h2>
            </div>
            <div className="space-y-1.5">
              {history.slice(0, 10).map((entry) => (
                <Card key={`${entry.date}-${entry.preset}`} className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-surface-900">
                        {entry.preset}
                      </p>
                      <p className="text-xs text-surface-500">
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
