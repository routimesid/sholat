import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { Check, RotateCcw, Bookmark, BookmarkCheck } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { ArabicText } from "@/components/ui/ArabicText";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings.store";
import { useDzikirCounterStore } from "@/stores/dzikir-counter.store";
import { useBookmarkStore } from "@/stores/bookmark.store";
import dzikirData from "@/data/dzikir-doa.json";

export default function DzikirDetailPage() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const showLatin = useSettingsStore((s) => s.showLatin);
  const showTranslation = useSettingsStore((s) => s.showTranslation);

  const category = dzikirData.categories.find((c) => c.id === categoryId);

  // Persisted counter
  const progress = useDzikirCounterStore((s) => s.getProgress(categoryId ?? ""));
  const setCount = useDzikirCounterStore((s) => s.setCount);
  const markCompleted = useDzikirCounterStore((s) => s.markCompleted);
  const resetCategory = useDzikirCounterStore((s) => s.resetCategory);

  // Bookmark
  const { addBookmark, removeBookmark, bookmarks } = useBookmarkStore();
  const bookmarkId = bookmarks.find(
    (b) => b.type === "dzikir" && b.referenceId === categoryId
  )?.id;
  const isBookmarked = !!bookmarkId;

  const completed = useMemo(() => new Set(progress?.completed ?? []), [progress?.completed]);
  const counts = progress?.counts ?? {};

  if (!category) {
    return (
      <div className="animate-fade-in">
        <AppBar variant="detail" title="Tidak Ditemukan" showBack />
        <div className="px-4 py-12 text-center">
          <p className="text-surface-500">Kategori tidak ditemukan.</p>
        </div>
      </div>
    );
  }

  const handleCount = (id: string, target: number) => {
    const current = (counts[id] ?? 0) + 1;
    setCount(categoryId!, id, current);
    if (current >= target) {
      markCompleted(categoryId!, id);
    }
  };

  const resetAll = () => {
    resetCategory(categoryId!);
  };

  const handleBookmark = () => {
    if (isBookmarked && bookmarkId) {
      removeBookmark(bookmarkId);
    } else if (category) {
      addBookmark({
        type: "dzikir",
        referenceId: categoryId!,
        title: category.name,
        subtitle: `${category.items.length} dzikir`,
      });
    }
  };

  const totalCompleted = completed.size;
  const totalItems = category.items.length;

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title={category.name}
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

      <div className="px-4 py-4 space-y-3">
        {category.items.map((item) => {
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
                    {item.title}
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

              {/* Source & Counter */}
              <div className="flex items-center justify-between mt-3 pt-2 border-t border-surface-200">
                <span className="text-[10px] text-surface-400">
                  {item.source}
                </span>

                {!isDone && item.count > 1 && (
                  <button
                    onClick={() => handleCount(item.id, item.count)}
                    className="px-3 py-1.5 text-xs font-medium bg-primary-600/10 text-[var(--color-primary-on-surface)] rounded-lg hover:bg-primary-600/15 transition-colors active:scale-95"
                  >
                    Hitung ({currentCount}/{item.count})
                  </button>
                )}

                {!isDone && item.count === 1 && (
                  <button
                    onClick={() => handleCount(item.id, item.count)}
                    className="px-3 py-1.5 text-xs font-medium bg-primary-600/10 text-[var(--color-primary-on-surface)] rounded-lg hover:bg-primary-600/15 transition-colors active:scale-95"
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
  );
}
