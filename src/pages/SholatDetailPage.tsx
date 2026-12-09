import { useParams } from "react-router-dom";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { ArabicText } from "@/components/ui/ArabicText";
import { Badge } from "@/components/ui/Badge";
import { useSettingsStore } from "@/stores/settings.store";
import { useBookmarkStore } from "@/stores/bookmark.store";
import { guides } from "@/data/sholat";

export default function SholatDetailPage() {
  const { id } = useParams<{ id: string }>();
  const showLatin = useSettingsStore((s) => s.showLatin);
  const showTranslation = useSettingsStore((s) => s.showTranslation);
  const { addBookmark, removeBookmark, bookmarks } = useBookmarkStore();

  const guide = guides.find((g) => g.id === id);

  const bookmarkEntry = bookmarks.find(
    (b) => b.type === "sholat" && b.referenceId === id
  );
  const isBookmarked = !!bookmarkEntry;

  const handleBookmark = () => {
    if (isBookmarked && bookmarkEntry) {
      removeBookmark(bookmarkEntry.id);
    } else if (guide) {
      addBookmark({
        type: "sholat",
        referenceId: guide.id,
        title: guide.name,
        subtitle: `${guide.rakaat} Rakaat · ${guide.type === "wajib" ? "Wajib" : "Sunnah"}`,
      });
    }
  };

  if (!guide) {
    return (
      <div className="animate-fade-in">
        <AppBar variant="detail" title="Tidak Ditemukan" showBack />
        <div className="px-4 py-12 text-center">
          <p className="text-surface-500">Panduan sholat tidak ditemukan.</p>
        </div>
      </div>
    );
  }

  const hasSteps = guide.steps && guide.steps.length > 0;

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title={guide.name}
        subtitle={`${guide.rakaat} Rakaat · ${guide.type === "wajib" ? "Wajib" : "Sunnah"}`}
        showBack
        rightAction={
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
        }
      />

      <div className="px-4 py-4 space-y-4">
        {/* Description */}
        <div className="card p-4">
          <p className="text-sm text-surface-700 leading-relaxed">
            {guide.description}
          </p>
        </div>

        {/* Steps */}
        {hasSteps ? (
          <div className="space-y-3">
            {guide.steps?.map((step) => (
              <div key={step.order} className="card p-4">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-7 h-7 rounded-full bg-primary-600/15 text-[var(--color-primary-on-surface)] flex items-center justify-center flex-shrink-0 text-xs font-bold">
                    {step.order}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-surface-900">
                      {step.name}
                    </h4>
                    <p className="text-xs text-surface-500 mt-0.5">
                      {step.description}
                    </p>
                  </div>
                </div>

                {step.readings && step.readings.length > 0 && (
                  <div className="space-y-3 ml-10">
                    {step.readings.map((reading) => (
                      <div
                        key={reading.id}
                        className="bg-surface-50 rounded-xl p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-medium text-[var(--color-primary-on-surface-muted)]">
                            {reading.name}
                          </span>
                          {reading.note && (
                            <Badge variant="outline">{reading.note}</Badge>
                          )}
                        </div>

                        <ArabicText
                          text={reading.arabic}
                          className="py-2"
                        />

                        {showLatin && (
                          <p className="text-xs text-surface-500 italic leading-relaxed">
                            {reading.latin}
                          </p>
                        )}

                        {showTranslation && (
                          <p className="text-xs text-surface-600 leading-relaxed border-t border-surface-200 pt-2">
                            {reading.translation}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="card p-8 text-center">
            <p className="text-sm text-surface-500">
              Detail panduan sholat ini akan segera tersedia.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
