import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { ArabicText } from "@/components/ui/ArabicText";
import { Badge } from "@/components/ui/Badge";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useToast } from "@/components/ui/toast-context";
import { useSettingsStore } from "@/stores/settings.store";
import { useBookmarkStore } from "@/stores/bookmark.store";
import { getSholatMeta, loadSholatGuide } from "@/data/sholat";

export default function SholatDetailPage() {
  const { id } = useParams<{ id: string }>();
  const showLatin = useSettingsStore((s) => s.showLatin);
  const showTranslation = useSettingsStore((s) => s.showTranslation);
  const { addBookmark, removeBookmark, bookmarks } = useBookmarkStore();
  const toast = useToast();

  const meta = id ? getSholatMeta(id) : undefined;

  const { data: guide, isLoading } = useQuery({
    queryKey: ["sholat-guide", id],
    queryFn: () => (id ? loadSholatGuide(id) : Promise.resolve(null)),
    enabled: !!meta,
    staleTime: Infinity,
  });

  const bookmarkEntry = bookmarks.find(
    (b) => b.type === "sholat" && b.referenceId === id
  );
  const isBookmarked = !!bookmarkEntry;

  const subtitleLabel = meta
    ? meta.rakaatLabel ??
      `${meta.rakaat} Rakaat · ${meta.type === "wajib" ? "Wajib" : "Sunnah"}`
    : undefined;

  const handleBookmark = () => {
    if (isBookmarked && bookmarkEntry) {
      removeBookmark(bookmarkEntry.id);
      toast.show("Bookmark sholat dihapus", "info");
    } else if (meta) {
      addBookmark({
        type: "sholat",
        referenceId: meta.id,
        title: meta.name,
        subtitle: subtitleLabel,
      });
      toast.show("Panduan sholat disimpan");
    }
  };

  if (!meta) {
    return (
      <div className="animate-fade-in">
        <AppBar
          variant="detail"
          title="Tidak Ditemukan"
          showBack
          fallbackBackTo="/sholat"
        />
        <div className="px-4 py-12 text-center">
          <p className="text-surface-500">Panduan sholat tidak ditemukan.</p>
        </div>
      </div>
    );
  }

  const steps = guide?.steps ?? [];

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title={meta.name}
        subtitle={subtitleLabel}
        showBack
        fallbackBackTo="/sholat"
        rightAction={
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
        }
      />

      <div className="px-4 py-4 space-y-4">
        <div className="card p-4">
          <p className="text-sm text-surface-700 leading-relaxed">
            {guide?.description ?? meta.description}
          </p>
        </div>

        {isLoading ? (
          <LoadingSpinner className="py-10" text="Memuat panduan..." />
        ) : steps.length > 0 ? (
          <div className="space-y-3">
            {steps.map((step) => (
              <div key={step.order} className="card p-4">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-7 h-7 rounded-full bg-primary-600/15 text-[var(--color-primary-on-surface)] flex items-center justify-center shrink-0 text-xs font-bold">
                    {step.order}
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-surface-900">
                      {step.name}
                    </h2>
                    <p className="text-xs text-surface-500 mt-0.5 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>

                {step.readings && step.readings.length > 0 && (
                  <div className="space-y-3 sm:ml-10">
                    {step.readings.map((reading) => (
                      <div
                        key={reading.id}
                        className="bg-surface-100/70 rounded-xl p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                          <span className="text-xs font-medium text-[var(--color-primary-on-surface)]">
                            {reading.name}
                          </span>
                          {reading.note && (
                            <Badge variant="outline">{reading.note}</Badge>
                          )}
                        </div>

                        {reading.arabic && (
                          <ArabicText text={reading.arabic} className="py-2" />
                        )}

                        {showLatin && reading.latin && (
                          <p className="text-xs text-surface-500 italic leading-relaxed">
                            {reading.latin}
                          </p>
                        )}

                        {showTranslation && reading.translation && (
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
