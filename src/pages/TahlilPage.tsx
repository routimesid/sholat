import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  RotateCcw,
  Bookmark,
  BookmarkCheck,
  BookOpenText,
} from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { ArabicText } from "@/components/ui/ArabicText";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings.store";
import { useDzikirCounterStore } from "@/stores/dzikir-counter.store";
import { useBookmarkStore } from "@/stores/bookmark.store";
import tahlilData from "@/data/tahlil.json";

const CATEGORY_ID = "tahlil";

// Flatten all items for progress tracking
const allItemIds = tahlilData.sections.flatMap((s) =>
  s.items.map((i) => i.id)
);
const totalItems = allItemIds.length;

export default function TahlilPage() {
  const navigate = useNavigate();
  const showLatin = useSettingsStore((s) => s.showLatin);
  const showTranslation = useSettingsStore((s) => s.showTranslation);

  // Counter (reuse dzikir counter store)
  const progress = useDzikirCounterStore((s) => s.getProgress(CATEGORY_ID));
  const setCount = useDzikirCounterStore((s) => s.setCount);
  const markCompleted = useDzikirCounterStore((s) => s.markCompleted);
  const resetCategory = useDzikirCounterStore((s) => s.resetCategory);

  // Bookmark
  const { addBookmark, removeBookmark, bookmarks } = useBookmarkStore();
  const bookmarkId = bookmarks.find(
    (b) => b.type === "tahlil" && b.referenceId === CATEGORY_ID
  )?.id;
  const isBookmarked = !!bookmarkId;

  const completed = useMemo(
    () => new Set(progress?.completed ?? []),
    [progress?.completed]
  );
  const counts = progress?.counts ?? {};

  const totalCompleted = completed.size;

  const handleCount = (id: string, target: number) => {
    const current = (counts[id] ?? 0) + 1;
    setCount(CATEGORY_ID, id, current);
    if (current >= target) {
      markCompleted(CATEGORY_ID, id);
    }
  };

  const resetAll = () => {
    resetCategory(CATEGORY_ID);
  };

  const handleBookmark = () => {
    if (isBookmarked && bookmarkId) {
      removeBookmark(bookmarkId);
    } else {
      addBookmark({
        type: "tahlil",
        referenceId: CATEGORY_ID,
        title: tahlilData.name,
        subtitle: tahlilData.description,
      });
    }
  };

  const handleQuranLink = (quranLink: {
    surah: number;
    ayah: number | null;
    label: string;
  }) => {
    if (quranLink.ayah) {
      navigate(`/quran/${quranLink.surah}/ayah/${quranLink.ayah}`);
    } else {
      navigate(`/quran/${quranLink.surah}`);
    }
  };

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title={tahlilData.name}
        subtitle={`${totalCompleted}/${totalItems} selesai`}
        showBack
        rightAction={
          <div className="flex items-center gap-1">
            <button
              onClick={handleBookmark}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-100 transition-colors"
              aria-label={isBookmarked ? "Hapus bookmark" : "Bookmark"}
            >
              {isBookmarked ? (
                <BookmarkCheck className="w-4 h-4 text-primary-600" />
              ) : (
                <Bookmark className="w-4 h-4 text-surface-500" />
              )}
            </button>
            {totalCompleted > 0 && (
              <button
                onClick={resetAll}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-100 transition-colors"
                aria-label="Reset"
              >
                <RotateCcw className="w-4 h-4 text-surface-500" />
              </button>
            )}
          </div>
        }
      />

      {/* Progress bar */}
      <div className="px-4 pt-3">
        <div className="w-full h-1.5 bg-surface-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-600 rounded-full transition-all duration-300"
            style={{
              width: `${totalItems > 0 ? (totalCompleted / totalItems) * 100 : 0}%`,
            }}
          />
        </div>
      </div>

      {/* Description card */}
      <div className="px-4 pt-4">
        <div className="card p-4">
          <p className="text-sm text-surface-700 leading-relaxed">
            {tahlilData.description}
          </p>
        </div>
      </div>

      {/* Sections */}
      <div className="px-4 py-4 space-y-6">
        {tahlilData.sections.map((section) => (
          <div key={section.id}>
            {/* Section header */}
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-full bg-primary-600/15 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-[var(--color-primary-on-surface)]">
                  {section.order}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-surface-900">
                  {section.name}
                </h3>
                <p className="text-[11px] text-surface-500">
                  {section.description}
                </p>
              </div>
            </div>

            {/* Items */}
            <div className="space-y-3 ml-1">
              {section.items.map((item) => {
                const isDone = completed.has(item.id);
                const currentCount = counts[item.id] ?? 0;

                return (
                  <div
                    key={item.id}
                    className={cn(
                      "card p-4 transition-all duration-200",
                      isDone && "opacity-60"
                    )}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-surface-900">
                          {item.name}
                        </h4>
                        {isDone && (
                          <Check className="w-4 h-4 text-[var(--color-primary-on-surface)]" />
                        )}
                      </div>
                      <Badge variant={isDone ? "primary" : "outline"}>
                        {currentCount}/{item.count}×
                      </Badge>
                    </div>

                    {/* Arabic text */}
                    <ArabicText text={item.arabic} className="py-2" />

                    {/* Latin */}
                    {showLatin && (
                      <p className="text-xs text-surface-500 italic leading-relaxed mt-2">
                        {item.latin}
                      </p>
                    )}

                    {/* Translation */}
                    {showTranslation && (
                      <p className="text-xs text-surface-600 leading-relaxed mt-2 border-t border-surface-200 pt-2">
                        {item.translation}
                      </p>
                    )}

                    {/* Source, Quran Link & Counter */}
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-surface-200">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] text-surface-400">
                          {item.source}
                        </span>

                        {/* Quran link button */}
                        {item.quranLink && (
                          <button
                            onClick={() => handleQuranLink(item.quranLink!)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-medium bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 rounded-md hover:bg-emerald-600/15 transition-colors active:scale-95"
                          >
                            <BookOpenText className="w-3 h-3" />
                            {item.quranLink.label}
                          </button>
                        )}
                      </div>

                      {!isDone && item.count > 1 && (
                        <button
                          onClick={() => handleCount(item.id, item.count)}
                          className="px-3 py-1.5 text-xs font-medium bg-primary-600/10 text-[var(--color-primary-on-surface)] rounded-lg hover:bg-primary-600/15 transition-colors active:scale-95 flex-shrink-0"
                        >
                          Hitung ({currentCount}/{item.count})
                        </button>
                      )}

                      {!isDone && item.count === 1 && (
                        <button
                          onClick={() => handleCount(item.id, item.count)}
                          className="px-3 py-1.5 text-xs font-medium bg-primary-600/10 text-[var(--color-primary-on-surface)] rounded-lg hover:bg-primary-600/15 transition-colors active:scale-95 flex-shrink-0"
                        >
                          Selesai
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
