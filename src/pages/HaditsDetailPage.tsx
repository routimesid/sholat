import { useParams, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Bookmark,
  BookmarkCheck,
  Share2,
  Copy,
  Check,
} from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Badge } from "@/components/ui/Badge";
import { ArabicText } from "@/components/ui/ArabicText";
import { useToast, useTimedFlag } from "@/components/ui/toast-context";
import { copyToClipboard, shareContent } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings.store";
import { useBookmarkStore } from "@/stores/bookmark.store";
import haditsData from "@/data/hadits/nawawi-40.json";

interface Hadits {
  id: number;
  title: string;
  narrator: string;
  category: string;
  arabic: string;
  translation: string;
  source: string;
  status: string;
}

const data = haditsData as Hadits[];

export default function HaditsDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const showTranslation = useSettingsStore((s) => s.showTranslation);
  const { addBookmark, removeBookmark, bookmarks } = useBookmarkStore();
  const toast = useToast();
  const [copied, triggerCopied] = useTimedFlag(2000);

  const hadits = data.find((h) => String(h.id) === id);
  const currentIndex = data.findIndex((h) => String(h.id) === id);
  const prevHadits = currentIndex > 0 ? data[currentIndex - 1] : null;
  const nextHadits =
    currentIndex >= 0 && currentIndex < data.length - 1
      ? data[currentIndex + 1]
      : null;

  const bookmarkEntry = bookmarks.find(
    (b) =>
      (b.type === "hadits" || b.type === "doa") &&
      b.referenceId === `hadits-${id}`
  );
  const isBookmarked = !!bookmarkEntry;

  if (!hadits) {
    return (
      <div className="animate-fade-in">
        <AppBar
          variant="detail"
          title="Tidak Ditemukan"
          showBack
          fallbackBackTo="/hadits"
        />
        <div className="px-4 py-12 text-center">
          <p className="text-surface-500">Hadits tidak ditemukan.</p>
        </div>
      </div>
    );
  }

  const handleBookmark = () => {
    if (isBookmarked && bookmarkEntry) {
      removeBookmark(bookmarkEntry.id);
      toast.show("Bookmark hadits dihapus", "info");
    } else {
      addBookmark({
        type: "hadits",
        referenceId: `hadits-${hadits.id}`,
        title: `Hadits ${hadits.id}: ${hadits.title}`,
        subtitle: hadits.source,
      });
      toast.show("Hadits disimpan ke bookmark");
    }
  };

  const handleCopy = async () => {
    const text = `${hadits.arabic}\n\n"${hadits.translation}"\n\n— ${hadits.source}`;
    const ok = await copyToClipboard(text);
    if (ok) {
      triggerCopied();
      toast.show("Hadits disalin");
    } else {
      toast.show("Gagal menyalin hadits", "error");
    }
  };

  const handleShare = async () => {
    await shareContent({
      title: `Hadits ${hadits.id}: ${hadits.title}`,
      text: `${hadits.arabic}\n\n"${hadits.translation}"\n\n— ${hadits.source}`,
    });
  };

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title={`Hadits ${hadits.id}`}
        subtitle={hadits.title}
        showBack
        fallbackBackTo="/hadits"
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
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant={hadits.status === "shahih" ? "primary" : "outline"}>
            {hadits.status}
          </Badge>
          <Badge variant="outline">{hadits.category}</Badge>
          <span className="text-xs text-surface-500">{hadits.source}</span>
        </div>

        <div className="card p-3 bg-surface-100/70">
          <p className="text-xs text-surface-700">
            <span className="font-semibold">Perawi:</span> {hadits.narrator}
          </p>
        </div>

        <div className="card p-5">
          <ArabicText text={hadits.arabic} />
        </div>

        {showTranslation && (
          <div className="card p-4">
            <p className="text-xs font-semibold text-surface-500 mb-2">
              Terjemahan
            </p>
            <p className="text-sm text-surface-700 leading-relaxed">
              {hadits.translation}
            </p>
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-surface-100 text-surface-700 text-xs font-medium hover:bg-surface-200 transition-colors"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copied ? "Tersalin" : "Salin"}
          </button>
          {typeof navigator !== "undefined" && "share" in navigator && (
            <button
              type="button"
              onClick={handleShare}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-surface-100 text-surface-700 text-xs font-medium hover:bg-surface-200 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              Bagikan
            </button>
          )}
        </div>

        <div className="flex items-center justify-between pt-2">
          {prevHadits ? (
            <button
              type="button"
              onClick={() => navigate(`/hadits/${prevHadits.id}`)}
              className="flex items-center gap-1 text-xs text-[var(--color-primary-on-surface)] font-medium hover:underline py-2 px-1"
            >
              <ChevronLeft className="w-4 h-4" />
              Hadits {prevHadits.id}
            </button>
          ) : (
            <div />
          )}
          <span className="text-xs text-surface-500 tabular-nums">
            {hadits.id}/{data.length}
          </span>
          {nextHadits ? (
            <button
              type="button"
              onClick={() => navigate(`/hadits/${nextHadits.id}`)}
              className="flex items-center gap-1 text-xs text-[var(--color-primary-on-surface)] font-medium hover:underline py-2 px-1"
            >
              Hadits {nextHadits.id}
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <div />
          )}
        </div>
      </div>
    </div>
  );
}
