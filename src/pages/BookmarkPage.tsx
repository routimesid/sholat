import { useNavigate } from "react-router-dom";
import {
  BookmarkCheck,
  Trash2,
  BookOpen,
  ChevronRight,
} from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { useBookmarkStore } from "@/stores/bookmark.store";
import type { Bookmark, BookmarkType } from "@/types";

const TYPE_LABELS: Record<BookmarkType, string> = {
  quran: "Al-Quran",
  dzikir: "Dzikir",
  doa: "Doa",
  sholat: "Sholat",
  tahlil: "Tahlil",
};

const TYPE_ICONS: Record<BookmarkType, string> = {
  quran: "📖",
  dzikir: "🤲",
  doa: "🕌",
  sholat: "🧎",
  tahlil: "🤲",
};

export default function BookmarkPage() {
  const navigate = useNavigate();
  const { bookmarks, removeBookmark, clearAll } = useBookmarkStore();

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
        navigate(`/quran/${bookmark.referenceId.split("-")[1]}/ayah/${bookmark.ayahNumber}`);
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
    }
  };

  const isEmpty = bookmarks.length === 0;

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title="Bookmark"
        showBack
        rightAction={
          !isEmpty ? (
            <button
              onClick={clearAll}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-100 transition-colors"
              title="Hapus semua"
            >
              <Trash2 className="w-4.5 h-4.5 text-surface-500" />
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
            <h3 className="text-base font-semibold text-surface-700 mb-1">
              Belum Ada Bookmark
            </h3>
            <p className="text-sm text-surface-500 max-w-[250px]">
              Tandai surah, ayat, atau dzikir favorit Anda untuk akses cepat.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {(Object.keys(groupedBookmarks) as BookmarkType[]).map((type) => (
              <section key={type}>
                <h3 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2 px-1">
                  {TYPE_ICONS[type]} {TYPE_LABELS[type]} ({groupedBookmarks[type].length})
                </h3>
                <div className="space-y-2">
                  {groupedBookmarks[type]
                    .sort((a, b) => b.createdAt - a.createdAt)
                    .map((bm) => (
                      <Card key={bm.id}>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleNavigate(bm)}
                            className="flex-1 flex items-center gap-3 text-left min-w-0"
                          >
                            <BookmarkCheck className="w-4 h-4 text-primary-600 flex-shrink-0" />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-surface-800 truncate">
                                {bm.title}
                              </p>
                              {bm.subtitle && (
                                <p className="text-xs text-surface-500 truncate">
                                  {bm.subtitle}
                                </p>
                              )}
                              {bm.ayahText && (
                                <p className="text-xs font-arabic text-primary-700 mt-0.5 truncate" dir="rtl">
                                  {bm.ayahText}
                                </p>
                              )}
                            </div>
                            <ChevronRight className="w-4 h-4 text-surface-400 flex-shrink-0" />
                          </button>
                          <button
                            onClick={() => removeBookmark(bm.id)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 transition-colors flex-shrink-0"
                            title="Hapus bookmark"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-500" />
                          </button>
                        </div>
                      </Card>
                    ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
