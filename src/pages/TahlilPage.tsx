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
import { useToast } from "@/components/ui/toast-context";
import { cn, vibrate } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings.store";
import { useDzikirCounterStore } from "@/stores/dzikir-counter.store";
import { useBookmarkStore } from "@/stores/bookmark.store";
import tahlilData from "@/data/tahlil.json";

const CATEGORY_ID = "tahlil";

const allItemIds = tahlilData.sections.flatMap((s) =>
  s.items.map((i) => i.id)
);
const totalItems = allItemIds.length;

export default function TahlilPage() {
  const navigate = useNavigate();
  const showLatin = useSettingsStore((s) => s.showLatin);
  const showTranslation = useSettingsStore((s) => s.showTranslation);
  const toast = useToast();

  const progress = useDzikirCounterStore((s) =>
    s.progress.find((p) => p.categoryId === CATEGORY_ID)
  );
  const setCount = useDzikirCounterStore((s) => s.setCount);
  const markCompleted = useDzikirCounterStore((s) => s.markCompleted);
  const resetCategory = useDzikirCounterStore((s) => s.resetCategory);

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
  const hasAnyProgress =
    totalCompleted > 0 || Object.values(counts).some((c) => c > 0);

  const handleCount = (id: string, target: number) => {
    vibrate(10);
    const current = (counts[id] ?? 0) + 1;
    setCount(CATEGORY_ID, id, current);
    if (current >= target) {
      markCompleted(CATEGORY_ID, id);
      vibrate([30, 20, 30]);
    }
  };

  const resetAll = () => {
    resetCategory(CATEGORY_ID);
    toast.show("Progres tahlil direset", "info");
  };

  const handleBookmark = () => {
    if (isBookmarked && bookmarkId) {
      removeBookmark(bookmarkId);
      toast.show("Bookmark tahlil dihapus", "info");
    } else {
      addBookmark({
        type: "tahlil",
        referenceId: CATEGORY_ID,
        title: tahlilData.name,
        subtitle: tahlilData.description,
      });
      toast.show("Tahlil disimpan ke bookmark");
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
                aria-label="Reset semua progres tahlil"
                title="Reset progres"
              >
                <RotateCcw className="w-4.5 h-4.5 text-surface-600" />
              </button>
            )}
          </div>
        }
      />

      <div className="px-4 pt-3">
        <div
          className="w-full h-1.5 bg-surface-200 rounded-full overflow-hidden"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={totalItems}
          aria-valuenow={totalCompleted}
          aria-label={`${totalCompleted} dari ${totalItems} bacaan tahlil selesai`}
        >
          <div
            className="h-full bg-primary-600 rounded-full transition-all duration-300"
            style={{
              width: `${totalItems > 0 ? (totalCompleted / totalItems) * 100 : 0}%`,
            }}
          />
        </div>
      </div>

      <div className="px-4 pt-4">
        <div className="card p-4">
          <p className="text-sm text-surface-700 leading-relaxed">
            {tahlilData.description}
          </p>
        </div>
      </div>

      <div className="px-4 py-4 space-y-6">
        {tahlilData.sections.map((section) => (
          <section key={section.id}>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-full bg-primary-600/15 flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-[var(--color-primary-on-surface)] tabular-nums">
                  {section.order}
                </span>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-surface-900">
                  {section.name}
                </h2>
                <p className="text-xs text-surface-500">{section.description}</p>
              </div>
            </div>

            <div className="space-y-3 ml-1">
              {section.items.map((item) => {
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
                        <h3 className="text-sm font-semibold text-surface-900">
                          {item.name}
                        </h3>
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
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] text-surface-500">
                          {item.source}
                        </span>

                        {item.quranLink && (
                          <button
                            type="button"
                            onClick={() => handleQuranLink(item.quranLink!)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium bg-primary-600/15 text-[var(--color-primary-on-surface)] rounded-md hover:bg-primary-600/20 transition-colors active:scale-95"
                          >
                            <BookOpenText className="w-3 h-3" />
                            {item.quranLink.label}
                          </button>
                        )}
                      </div>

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
          </section>
        ))}
      </div>
    </div>
  );
}
