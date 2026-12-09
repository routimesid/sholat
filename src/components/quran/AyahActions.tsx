import {
  Bookmark,
  BookmarkCheck,
  Copy,
  Share2,
  BookOpenText,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AyahActionsProps {
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onCopy: () => void;
  onShare?: () => void;
  onTafsir?: () => void;
  className?: string;
}

export function AyahActions({
  isBookmarked,
  onToggleBookmark,
  onCopy,
  onShare,
  onTafsir,
  className,
}: AyahActionsProps) {
  return (
    <div className={cn("flex items-center justify-center flex-wrap gap-2", className)}>
      <button
        type="button"
        onClick={onToggleBookmark}
        aria-pressed={isBookmarked}
        className={cn(
          "flex items-center gap-1.5 px-3.5 py-2.5 min-h-10 rounded-xl text-xs font-medium transition-colors",
          isBookmarked
            ? "bg-primary-600/15 text-[var(--color-primary-on-surface)]"
            : "bg-surface-100 text-surface-600 hover:bg-surface-200"
        )}
        title={isBookmarked ? "Hapus bookmark" : "Bookmark"}
      >
        {isBookmarked ? (
          <BookmarkCheck className="w-4 h-4" />
        ) : (
          <Bookmark className="w-4 h-4" />
        )}
        Bookmark
      </button>

      <button
        type="button"
        onClick={onCopy}
        className="flex items-center gap-1.5 px-3.5 py-2.5 min-h-10 rounded-xl text-xs font-medium bg-surface-100 text-surface-600 hover:bg-surface-200 transition-colors"
        title="Salin ayat"
      >
        <Copy className="w-4 h-4" />
        Salin
      </button>

      {onShare && typeof navigator !== "undefined" && !!navigator.share && (
        <button
          type="button"
          onClick={onShare}
          className="flex items-center gap-1.5 px-3.5 py-2.5 min-h-10 rounded-xl text-xs font-medium bg-surface-100 text-surface-600 hover:bg-surface-200 transition-colors"
          title="Bagikan"
        >
          <Share2 className="w-4 h-4" />
          Bagikan
        </button>
      )}

      {onTafsir && (
        <button
          type="button"
          onClick={onTafsir}
          className="flex items-center gap-1.5 px-3.5 py-2.5 min-h-10 rounded-xl text-xs font-medium bg-surface-100 text-surface-600 hover:bg-surface-200 transition-colors"
          title="Tafsir"
        >
          <BookOpenText className="w-4 h-4" />
          Tafsir
        </button>
      )}
    </div>
  );
}
