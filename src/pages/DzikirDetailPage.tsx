import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { Check, RotateCcw, Bookmark, BookmarkCheck } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { ArabicText } from "@/components/ui/ArabicText";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/toast-context";
import { cn, vibrate } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings.store";
import { useDzikirCounterStore } from "@/stores/dzikir-counter.store";
import { useBookmarkStore } from "@/stores/bookmark.store";
import dzikirData from "@/data/dzikir-doa.json";

export default function DzikirDetailPage() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const showLatin = useSettingsStore((s) => s.showLatin);
  const showTranslation = useSettingsStore((s) => s.showTranslation);
  const toast = useToast();

  const category = dzikirData.categories.find((c) => c.id === categoryId);

  const progress = useDzikirCounterStore((s) =>
    s.progress.find((p) => p.categoryId === (categoryId ?? ""))
  );
  const setCount = useDzikirCounterStore((s) => s.setCount);
  const markCompleted = useDzikirCounterStore((s) => s.markCompleted);
  const resetCategory = useDzikirCounterStore((s) => s.resetCategory);

  const { addBookmark, removeBookmark, bookmarks } = useBookmarkStore();
  const bookmarkId = bookmarks.find(
    (b) => b.type === "dzikir" && b.referenceId === categoryId
  )?.id;
  const isBookmarked = !!bookmarkId;

  const completed = useMemo(
    () => new Set(progress?.completed ?? []),
    [progress?.completed]
  );
  const counts = progress?.counts ?? {};
  const hasAnyProgress =
    completed.size > 0 || Object.values(counts).some((c) => c > 0);

  if (!category) {
    return (
      <div className="animate-fade-in">
        <AppBar
          variant="detail"
          title="Tidak Ditemukan"
          showBack
          fallbackBackTo="/dzikir"
        />
        <div className="px-4 py-12 text-center">
          <p className="text-surface-500">Kategori tidak ditemukan.</p>
        </div>
      </div>
    );
  }

  const handleCount = (id: string, target: number) => {
    vibrate(10);
    const current = (counts[id] ?? 0) + 1;
    setCount(categoryId!, id, current);
    if (current >= target) {
      markCompleted(categoryId!, id);
      vibrate([30, 20, 30]);
    }
  };

  const resetAll = () => {
    resetCategory(categoryId!);
    toast.show("Hitungan dzikir direset", "info");
  };

  const handleBookmark = () => {
    if (isBookmarked && bookmarkId) {
      removeBookmark(bookmarkId);
      toast.show("Bookmark dzikir dihapus", "info");
    } else {
      addBookmark({
        type: "dzikir",
        referenceId: categoryId!,
        title: category.name,
        subtitle: `${category.items.length} dzikir`,
      });
      toast.show("Dzikir disimpan ke bookmark");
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
        fallbackBackTo="/dzikir"
        rightAction={
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={handleBookmark}
              className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-surface-100 transition-colors"
              aria-label={isBookmarked ? "Hapus bookmark" : "Simpan bookmark"}
            >
              {isBookmarked ? (
                <BookmarkCheck className="w-5 h-5 text-[var(--color-primary-on-surface)]" />
              ) : (
                <Bookmark className="w-5 h-5 text-surface-500" />
              )}
            </button>
            {hasAnyProgress && (
              <button
                type="button"
                onClick={resetAll}
                className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-surface-100 transition-colors"
                aria-label="Reset semua hitungan dzikir"
                title="Reset hitungan"
              >
                <RotateCcw className="w-4.5 h-4.5 text-surface-600" />
              </button>
            )}
          </div>
        }
      />

      {/* Progress bar */}
      <div className="px-4 pt-3">
        <div
          className="w-full h-1.5 bg-surface-200 rounded-full overflow-hidden"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={totalItems}
          aria-valuenow={totalCompleted}
          aria-label={`${totalCompleted} dari ${totalItems} dzikir selesai`}
        >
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
                isDone && "opacity-70"
              )}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <h2 className="text-sm font-semibold text-surface-900">
                    {item.title}
                  </h2>
                  {isDone && (
                    <Check className="w-4 h-4 text-[var(--color-primary-on-surface)] shrink-0" />
                  )}
                </div>
                <Badge variant={isDone ? "primary" : "outline"}>
                  {currentCount}/{item.count}×
                </Badge>
              </div>

              <ArabicText text={item.arabic} className="py-2" />

              {showLatin && (
                <p className="text-xs text-surface-500 italic leading-relaxed mt-2">
                  {item.latin}
                </p>
              )}

              {showTranslation && (
                <p className="text-xs text-surface-600 leading-relaxed mt-2 border-t border-surface-200 pt-2">
                  {item.translation}
                </p>
              )}

              <div className="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-surface-200">
                <span className="text-[11px] text-surface-500">
                  {item.source}
                </span>

                {!isDone && (
                  <button
                    type="button"
                    onClick={() => handleCount(item.id, item.count)}
                    className="px-3.5 py-2 text-xs font-medium bg-primary-600/15 text-[var(--color-primary-on-surface)] rounded-lg hover:bg-primary-600/20 transition-colors active:scale-95 shrink-0"
                  >
                    {item.count > 1
                      ? `Hitung (${currentCount}/${item.count})`
                      : "Selesai"}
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
