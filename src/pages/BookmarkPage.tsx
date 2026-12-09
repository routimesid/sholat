import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookmarkCheck,
  Trash2,
  BookOpen,
  ChevronRight,
} from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/toast-context";
import { useBookmarkStore } from "@/stores/bookmark.store";
import type { Bookmark, BookmarkType } from "@/types";

const TYPE_LABELS: Record<BookmarkType, string> = {
  quran: "Al-Quran",
  dzikir: "Dzikir",
  doa: "Doa",
  sholat: "Sholat",
  tahlil: "Tahlil",
  hadits: "Hadits",
};

const TYPE_ICONS: Record<BookmarkType, string> = {
  quran: "📖",
  dzikir: "🤲",
  doa: "🕌",
  sholat: "🧎",
  tahlil: "🤲",
  hadits: "📜",
};

export default function BookmarkPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { bookmarks, removeBookmark, clearAll } = useBookmarkStore();
  const [confirmClear, setConfirmClear] = useState(false);

  const groupedBookmarks = bookmarks.reduce<Record<BookmarkType, Bookmark[]>>(
    (acc, bm) => {
      if (!acc[bm.type]) acc[bm.type] = [];
      acc[bm.type].push(bm);
      return acc;
    },
    {} as Record<BookmarkType, Bookmark[]>
  );

  const handleNavigate = (bookmark: Bookmark) => {
    if (bookmark.type === "quran") {
      if (bookmark.ayahNumber) {
        navigate(
          `/quran/${bookmark.referenceId.split("-")[1]}/ayah/${bookmark.ayahNumber}`
        );
      } else {
        const surahNum = bookmark.referenceId.replace("quran-", "");
        navigate(`/quran/${surahNum}`);
      }
    } else if (bookmark.type === "dzikir") {
      navigate(`/dzikir/${bookmark.referenceId}`);
    } else if (bookmark.type === "sholat") {
      navigate(`/sholat/${bookmark.referenceId}`);
    } else if (bookmark.type === "tahlil") {
      navigate("/tahlil");
    } else if (
      bookmark.type === "hadits" ||
      bookmark.referenceId.startsWith("hadits-")
    ) {
      const haditsId = bookmark.referenceId.replace("hadits-", "");
      navigate(`/hadits/${haditsId}`);
    } else if (bookmark.type === "doa") {
      navigate(`/dzikir/${bookmark.referenceId}`);
    }
  };

  const handleClearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearAll();
    setConfirmClear(false);
    toast.show("Semua bookmark telah dihapus", "info");
  };

  const isEmpty = bookmarks.length === 0;

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title="Bookmark"
        subtitle={!isEmpty ? `${bookmarks.length} tersimpan` : undefined}
        showBack
        rightAction={
          !isEmpty ? (
            <button
              type="button"
              onClick={handleClearAll}
              onBlur={() => setConfirmClear(false)}
              className={
                confirmClear
                  ? "px-2.5 h-9 rounded-lg bg-red-700 text-white text-xs font-medium transition-colors"
                  : "w-10 h-10 flex items-center justify-center rounded-xl hover:bg-surface-100 transition-colors"
              }
              aria-label={
                confirmClear
                  ? "Konfirmasi hapus semua bookmark"
                  : "Hapus semua bookmark"
              }
              title="Hapus semua"
            >
              {confirmClear ? (
                "Hapus Semua?"
              ) : (
                <Trash2 className="w-4.5 h-4.5 text-surface-600" />
              )}
            </button>
          ) : undefined
        }
      />

      <div className="px-4 py-4">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-surface-100 flex items-center justify-center mb-4">
              <BookOpen className="w-8 h-8 text-surface-400" />
            </div>
            <h2 className="text-base font-semibold text-surface-800 mb-1">
              Belum Ada Bookmark
            </h2>
            <p className="text-sm text-surface-500 max-w-[260px]">
              Tandai surah, ayat, hadits, atau dzikir favorit Anda untuk akses
              cepat.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {(Object.keys(groupedBookmarks) as BookmarkType[]).map((type) => {
              const sorted = [...groupedBookmarks[type]].sort(
                (a, b) => b.createdAt - a.createdAt
              );
              return (
                <section key={type}>
                  <h2 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2 px-1">
                    {TYPE_ICONS[type]} {TYPE_LABELS[type]} ({sorted.length})
                  </h2>
                  <div className="space-y-2">
                    {sorted.map((bm) => (
                      <Card key={bm.id}>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleNavigate(bm)}
                            className="flex-1 flex items-center gap-3 text-left min-w-0 py-0.5"
                          >
                            <BookmarkCheck className="w-4 h-4 text-[var(--color-primary-on-surface)] shrink-0" />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-surface-900 truncate">
                                {bm.title}
                              </p>
                              {bm.subtitle && (
                                <p className="text-xs text-surface-500 truncate">
                                  {bm.subtitle}
                                </p>
                              )}
                              {bm.ayahText && (
                                <p
                                  className="text-xs font-arabic text-[var(--color-primary-on-surface)] mt-0.5 truncate"
                                  dir="rtl"
                                  lang="ar"
                                >
                                  {bm.ayahText}
                                </p>
                              )}
                            </div>
                            <ChevronRight className="w-4 h-4 text-surface-400 shrink-0" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              removeBookmark(bm.id);
                              toast.show("Bookmark dihapus", "info");
                            }}
                            className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-red-600/15 transition-colors shrink-0"
                            aria-label={`Hapus bookmark ${bm.title}`}
                            title="Hapus bookmark"
                          >
                            <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                          </button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
