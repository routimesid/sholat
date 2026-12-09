import { useParams, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Bookmark, BookmarkCheck, Share2, Copy, Check } from "lucide-react";
import { useState } from "react";
import { AppBar } from "@/components/layout/AppBar";
import { Badge } from "@/components/ui/Badge";
import { ArabicText } from "@/components/ui/ArabicText";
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
  const [copied, setCopied] = useState(false);

  const hadits = data.find((h) => String(h.id) === id);
  const currentIndex = data.findIndex((h) => String(h.id) === id);
  const prevHadits = currentIndex > 0 ? data[currentIndex - 1] : null;
  const nextHadits = currentIndex < data.length - 1 ? data[currentIndex + 1] : null;

  const bookmarkId = bookmarks.find(
    (b) => b.type === "doa" && b.referenceId === `hadits-${id}`
  )?.id;
  const isBookmarked = !!bookmarkId;

  if (!hadits) {
    return (
      <div className="animate-fade-in">
        <AppBar variant="detail" title="Tidak Ditemukan" showBack />
        <div className="px-4 py-12 text-center">
          <p className="text-surface-500">Hadits tidak ditemukan.</p>
        </div>
      </div>
    );
  }

  const handleBookmark = () => {
    if (isBookmarked && bookmarkId) {
      removeBookmark(bookmarkId);
    } else {
      addBookmark({
        type: "doa",
        referenceId: `hadits-${hadits.id}`,
        title: `Hadits ${hadits.id}: ${hadits.title}`,
        subtitle: hadits.source,
      });
    }
  };

  const handleCopy = async () => {
    const text = `${hadits.arabic}\n\n"${hadits.translation}"\n\n— ${hadits.source}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: `Hadits ${hadits.id}: ${hadits.title}`,
        text: `${hadits.arabic}\n\n"${hadits.translation}"\n\n— ${hadits.source}`,
      });
    }
  };

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title={`Hadits ${hadits.id}`}
        subtitle={hadits.title}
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
        {/* Status & Category */}
        <div className="flex items-center gap-2">
          <Badge variant={hadits.status === "shahih" ? "primary" : "outline"}>
            {hadits.status}
          </Badge>
          <Badge variant="outline">{hadits.category}</Badge>
          <span className="text-xs text-surface-400">{hadits.source}</span>
        </div>

        {/* Narrator */}
        <div className="card p-3 bg-surface-50">
          <p className="text-xs text-surface-600">
            <span className="font-medium">Perawi:</span> {hadits.narrator}
          </p>
        </div>

        {/* Arabic */}
        <div className="card p-5">
          <ArabicText text={hadits.arabic} className="leading-[2.2]" />
        </div>

        {/* Translation */}
        {showTranslation && (
          <div className="card p-4">
            <p className="text-xs font-semibold text-surface-500 mb-2">Terjemahan</p>
            <p className="text-sm text-surface-700 leading-relaxed">
              {hadits.translation}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-surface-100 text-surface-700 text-xs font-medium hover:bg-surface-200 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Tersalin" : "Salin"}
          </button>
          {"share" in navigator && (
            <button
              onClick={handleShare}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-surface-100 text-surface-700 text-xs font-medium hover:bg-surface-200 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              Bagikan
            </button>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between pt-2">
          {prevHadits ? (
            <button
              onClick={() => navigate(`/hadits/${prevHadits.id}`)}
              className="flex items-center gap-1 text-xs text-primary-600 font-medium hover:underline"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Hadits {prevHadits.id}
            </button>
          ) : (
            <div />
          )}
          <span className="text-[10px] text-surface-400">
            {hadits.id}/{data.length}
          </span>
          {nextHadits ? (
            <button
              onClick={() => navigate(`/hadits/${nextHadits.id}`)}
              className="flex items-center gap-1 text-xs text-primary-600 font-medium hover:underline"
            >
              Hadits {nextHadits.id}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div />
          )}
        </div>
      </div>
    </div>
  );
}
