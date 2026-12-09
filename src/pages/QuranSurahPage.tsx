import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Play,
  Pause,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  BookOpenText,
  SkipForward,
  Eye,
  EyeOff,
  Copy,
  Share2,
  Layers,
  Hash,
} from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { ArabicText } from "@/components/ui/ArabicText";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ErrorState } from "@/components/ui/ErrorState";
import { SurahNavigator } from "@/components/quran/SurahNavigator";
import { JumpToAyahModal } from "@/components/quran/JumpToAyahModal";
import { cn } from "@/lib/utils";

const hasShareApi = typeof navigator !== "undefined" && !!navigator.share;
import { useSettingsStore } from "@/stores/settings.store";
import { useBookmarkStore } from "@/stores/bookmark.store";
import { useLastReadStore } from "@/stores/last-read.store";
import { useToast } from "@/components/ui/Toast";
import { getSurahDetail } from "@/lib/quran-api";
import { QARI_LIST, DEFAULT_QARI_ID, getAyahAudioUrl } from "@/lib/quran-audio";
import type { QuranSurahDetail } from "@/types";

const QARI_NAMES: Record<string, string> = Object.fromEntries(
  QARI_LIST.map((q) => [q.id, q.name])
);

const DEFAULT_QARI = DEFAULT_QARI_ID;

export default function QuranSurahPage() {
  const { surahNumber } = useParams<{ surahNumber: string }>();
  const navigate = useNavigate();
  const showLatin = useSettingsStore((s) => s.showLatin);
  const showTranslation = useSettingsStore((s) => s.showTranslation);
  const setShowLatin = useSettingsStore((s) => s.setShowLatin);
  const setShowTranslation = useSettingsStore((s) => s.setShowTranslation);
  const { addBookmark, removeBookmark, isBookmarked, bookmarks } =
    useBookmarkStore();
  const setLastRead = useLastReadStore((s) => s.setLastRead);
  const toast = useToast();

  const [surah, setSurah] = useState<QuranSurahDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [selectedQari, setSelectedQari] = useState(DEFAULT_QARI);
  const [continuousPlay, setContinuousPlay] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [showJumpModal, setShowJumpModal] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const num = parseInt(surahNumber ?? "1", 10);

  const fetchSurah = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getSurahDetail(num);
      setSurah(data);
    } catch {
      setError("Gagal memuat surah. Periksa koneksi internet.");
    } finally {
      setIsLoading(false);
    }
  }, [num]);

  useEffect(() => {
    fetchSurah();
    setPlayingAyah(null);
    setContinuousPlay(false);
    return () => {
      audioRef.current?.pause();
    };
  }, [fetchSurah]);

  // Scroll to ayah from hash (e.g., from last-read link)
  useEffect(() => {
    if (!surah || isLoading) return;
    const hash = window.location.hash;
    if (hash.startsWith("#ayah-")) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
      }
    }
  }, [surah, isLoading]);

  const playAyah = useCallback(
    (ayahNum: number) => {
      if (!surah) return;
      const ayah = surah.ayahs.find((a) => a.numberInSurah === ayahNum);
      if (!ayah) return;
      const audioUrl = getAyahAudioUrl(surah.number, ayahNum, selectedQari);

      // Stop & detach previous audio cleanly to prevent dangling listeners.
      const prev = audioRef.current;
      if (prev) {
        prev.onended = null;
        prev.onerror = null;
        prev.pause();
      }

      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      setPlayingAyah(ayahNum);

      // Track last read
      setLastRead({
        surahNumber: surah.number,
        surahName: surah.name,
        ayahNumber: ayahNum,
      });

      audio.play().catch(() => {
        setPlayingAyah(null);
        toast.show("Gagal memutar audio. Periksa koneksi internet.", "error");
      });
      audio.onended = () => {
        if (continuousPlay && surah) {
          const nextAyah = ayahNum + 1;
          if (nextAyah <= surah.numberOfAyahs) {
            playAyah(nextAyah);
            // Auto-scroll to next ayah
            const el = document.getElementById(`ayah-${nextAyah}`);
            if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
          } else {
            setPlayingAyah(null);
            setContinuousPlay(false);
          }
        } else {
          setPlayingAyah(null);
        }
      };
      audio.onerror = () => {
        setPlayingAyah(null);
        toast.show("Gagal memutar audio. Periksa koneksi internet.", "error");
      };
    },
    [surah, selectedQari, continuousPlay, setLastRead],
  );

  const toggleAudio = (ayahNum: number) => {
    if (playingAyah === ayahNum) {
      audioRef.current?.pause();
      setPlayingAyah(null);
      return;
    }
    playAyah(ayahNum);
  };

  const toggleBookmark = () => {
    if (!surah) return;
    const refId = `quran-${surah.number}`;
    if (isBookmarked(refId)) {
      const bm = bookmarks.find((b) => b.referenceId === refId);
      if (bm) removeBookmark(bm.id);
      toast.show("Bookmark surah dihapus", "info");
    } else {
      addBookmark({
        type: "quran",
        referenceId: refId,
        title: surah.name,
        subtitle: surah.nameTranslation,
      });
      toast.show("Surah ditambahkan ke bookmark");
    }
  };

  const bookmarked = surah ? isBookmarked(`quran-${surah.number}`) : false;

  const toggleAyahBookmark = (ayahNumberInSurah: number) => {
    if (!surah) return;
    const refId = `quran-${surah.number}-${ayahNumberInSurah}`;
    const ayah = surah.ayahs.find((a) => a.numberInSurah === ayahNumberInSurah);
    if (isBookmarked(refId)) {
      const bm = bookmarks.find((b) => b.referenceId === refId);
      if (bm) removeBookmark(bm.id);
      toast.show(`Bookmark ayat ${ayahNumberInSurah} dihapus`, "info");
    } else {
      addBookmark({
        type: "quran",
        referenceId: refId,
        title: `${surah.name} : ${ayahNumberInSurah}`,
        subtitle: ayah?.translation.slice(0, 80),
        ayahNumber: ayahNumberInSurah,
        ayahText: ayah?.text.slice(0, 60),
      });
      toast.show(`Ayat ${ayahNumberInSurah} disimpan`);
    }
  };

  const copyAyah = (ayahNumberInSurah: number) => {
    if (!surah) return;
    const ayah = surah.ayahs.find((a) => a.numberInSurah === ayahNumberInSurah);
    if (!ayah) return;
    const text = [
      ayah.text,
      "",
      ayah.latin,
      "",
      `"${ayah.translation}"`,
      "",
      `— ${surah.name} : ${ayahNumberInSurah}`,
    ].join("\n");
    navigator.clipboard
      .writeText(text)
      .then(() => toast.show("Ayat disalin"))
      .catch(() => toast.show("Gagal menyalin", "error"));
  };

  const shareAyah = async (ayahNumberInSurah: number) => {
    if (!surah || !navigator.share) return;
    const ayah = surah.ayahs.find((a) => a.numberInSurah === ayahNumberInSurah);
    if (!ayah) return;
    try {
      await navigator.share({
        title: `${surah.name} : ${ayahNumberInSurah}`,
        text: `${ayah.text}\n\n"${ayah.translation}"\n\n— ${surah.name} : ${ayahNumberInSurah}`,
      });
    } catch {
      // User cancelled
    }
  };

  const jumpToAyah = (ayahNumberInSurah: number) => {
    const el = document.getElementById(`ayah-${ayahNumberInSurah}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("ring-2", "ring-primary-500/40");
      setTimeout(() => el.classList.remove("ring-2", "ring-primary-500/40"), 2000);
    }
  };

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title={surah?.name ?? `Surah ${num}`}
        subtitle={
          surah
            ? `${surah.nameTranslation} · ${surah.numberOfAyahs} Ayat`
            : undefined
        }
        showBack
        rightAction={
          surah && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => navigate(`/quran/${surah.number}/tafsir`)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-100 transition-colors"
                aria-label="Tafsir"
                title="Tafsir"
              >
                <BookOpenText className="w-5 h-5 text-surface-500" />
              </button>
              <button
                onClick={toggleBookmark}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-100 transition-colors"
                aria-label={bookmarked ? "Hapus bookmark" : "Tambah bookmark"}
              >
                {bookmarked ? (
                  <BookmarkCheck className="w-5 h-5 text-[var(--color-primary-on-surface)]" />
                ) : (
                  <Bookmark className="w-5 h-5 text-surface-400" />
                )}
              </button>
            </div>
          )
        }
      />

      {/* Surah Navigator (sticky) */}
      {surah && (
        <SurahNavigator
          currentNumber={surah.number}
          prevSurah={surah.prevSurah}
          nextSurah={surah.nextSurah}
          onNavigate={(n) => navigate(`/quran/${n}`)}
        />
      )}

      {/* Jump to Ayah Modal */}
      {surah && (
        <JumpToAyahModal
          totalAyahs={surah.numberOfAyahs}
          isOpen={showJumpModal}
          onClose={() => setShowJumpModal(false)}
          onJump={jumpToAyah}
        />
      )}

      <div className="px-4 py-4">
        {isLoading ? (
          <LoadingSpinner className="py-12" text="Memuat surah..." />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchSurah} />
        ) : surah ? (
          <div className="space-y-3">
            {/* Surah Info Card */}
            <div className="card p-4 text-center">
              <p className="font-arabic text-2xl text-[var(--color-primary-on-surface)] mb-1">
                {surah.nameArabic}
              </p>
              <p className="text-sm font-semibold text-surface-900">
                {surah.name}
              </p>
              <p className="text-xs text-surface-500 mt-0.5">
                {surah.nameTranslation} ·{" "}
                {surah.revelationType === "mekah" ? "Makkiyah" : "Madaniyah"} ·{" "}
                {surah.numberOfAyahs} Ayat
              </p>

              {/* Description toggle */}
              {surah.description && (
                <div className="mt-2">
                  <button
                    onClick={() => setShowInfo(!showInfo)}
                    className="text-xs text-primary-600 hover:underline"
                  >
                    {showInfo ? "Sembunyikan info" : "Lihat info surah"}
                  </button>
                  {showInfo && (
                    <p
                      className="text-xs text-surface-600 leading-relaxed mt-2 text-left"
                      dangerouslySetInnerHTML={{ __html: surah.description }}
                    />
                  )}
                </div>
              )}
            </div>

            {/* Controls Bar */}
            <div className="card p-3">
              <div className="flex items-center gap-2 flex-wrap">
                {/* Qari selector */}
                <select
                  value={selectedQari}
                  onChange={(e) => setSelectedQari(e.target.value)}
                  className="flex-1 min-w-0 text-xs bg-surface-50 border border-surface-200 rounded-lg px-2 py-1.5 text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-300"
                >
                  {Object.entries(QARI_NAMES).map(([key, name]) => (
                    <option key={key} value={key}>
                      {name}
                    </option>
                  ))}
                </select>

                {/* Continuous play */}
                <button
                  onClick={() => setContinuousPlay(!continuousPlay)}
                  className={cn(
                    "flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors",
                    continuousPlay
                      ? "bg-primary-600 text-white"
                      : "bg-surface-100 text-surface-600 hover:bg-surface-200",
                  )}
                  title="Putar otomatis ke ayat berikutnya"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  Auto
                </button>

                {/* Toggle Latin */}
                <button
                  onClick={() => setShowLatin(!showLatin)}
                  className={cn(
                    "flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors",
                    showLatin
                      ? "bg-primary-600/15 text-[var(--color-primary-on-surface)]"
                      : "bg-surface-100 text-surface-600 hover:bg-surface-200",
                  )}
                  title={showLatin ? "Sembunyikan latin" : "Tampilkan latin"}
                >
                  Latin
                </button>

                {/* Toggle Translation */}
                <button
                  onClick={() => setShowTranslation(!showTranslation)}
                  className={cn(
                    "flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors",
                    showTranslation
                      ? "bg-primary-600/15 text-[var(--color-primary-on-surface)]"
                      : "bg-surface-100 text-surface-600 hover:bg-surface-200",
                  )}
                  title={showTranslation ? "Sembunyikan terjemahan" : "Tampilkan terjemahan"}
                >
                  {showTranslation ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" />
                  )}
                  Arti
                </button>

                {/* Jump to Ayah */}
                <button
                  onClick={() => setShowJumpModal(true)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-surface-100 text-surface-600 hover:bg-surface-200 transition-colors"
                  title="Lompat ke ayat"
                >
                  <Hash className="w-3.5 h-3.5" />
                  Ayat
                </button>

                {/* Mode Per-Ayat */}
                <button
                  onClick={() => navigate(`/quran/${surah.number}/ayah/1`)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-accent-100 text-accent-700 hover:bg-accent-200 transition-colors"
                  title="Buka mode per-ayat"
                >
                  <Layers className="w-3.5 h-3.5" />
                  Per-Ayat
                </button>
              </div>
            </div>

            {/* Bismillah for non-At-Taubah */}
            {surah.number !== 9 && (
              <div className="text-center py-4">
                <p className="font-arabic text-2xl text-[var(--color-primary-on-surface)]">
                  بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
                </p>
              </div>
            )}

            {/* Ayahs */}
            {surah.ayahs.map((ayah) => (
              <div
                key={ayah.numberInSurah}
                id={`ayah-${ayah.numberInSurah}`}
                className={cn(
                  "card p-4",
                  playingAyah === ayah.numberInSurah &&
                    "ring-2 ring-primary-500/40",
                )}
              >
                {/* Ayah header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="w-8 h-8 rounded-full bg-primary-600/15 flex items-center justify-center">
                    <span className="text-xs font-bold text-[var(--color-primary-on-surface)]">
                      {ayah.numberInSurah}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Bookmark ayat */}
                    <button
                      onClick={() => toggleAyahBookmark(ayah.numberInSurah)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-surface-100 transition-colors"
                      title={isBookmarked(`quran-${surah.number}-${ayah.numberInSurah}`) ? "Hapus bookmark ayat" : "Bookmark ayat"}
                    >
                      {isBookmarked(`quran-${surah.number}-${ayah.numberInSurah}`) ? (
                        <BookmarkCheck className="w-3.5 h-3.5 text-[var(--color-primary-on-surface)]" />
                      ) : (
                        <Bookmark className="w-3.5 h-3.5 text-surface-400" />
                      )}
                    </button>

                    {/* Copy */}
                    <button
                      onClick={() => copyAyah(ayah.numberInSurah)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-surface-100 transition-colors"
                      title="Salin ayat"
                    >
                      <Copy className="w-3.5 h-3.5 text-surface-400" />
                    </button>

                    {/* Share */}
                    {hasShareApi && (
                      <button
                        onClick={() => shareAyah(ayah.numberInSurah)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-surface-100 transition-colors"
                        title="Bagikan ayat"
                      >
                        <Share2 className="w-3.5 h-3.5 text-surface-400" />
                      </button>
                    )}

                    {/* Mode per-ayat */}
                    <button
                      onClick={() => navigate(`/quran/${surah.number}/ayah/${ayah.numberInSurah}`)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-surface-100 transition-colors"
                      title="Buka mode per-ayat"
                    >
                      <Layers className="w-3.5 h-3.5 text-surface-400" />
                    </button>

                    {/* Audio */}
                    <button
                      onClick={() => toggleAudio(ayah.numberInSurah)}
                      className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
                        playingAyah === ayah.numberInSurah
                          ? "bg-primary-600 text-white"
                          : "bg-surface-100 text-surface-600 hover:bg-surface-200",
                      )}
                      aria-label={
                        playingAyah === ayah.numberInSurah
                          ? "Jeda audio"
                          : "Putar audio"
                      }
                    >
                      {playingAyah === ayah.numberInSurah ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5 ml-0.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Arabic text */}
                <ArabicText text={ayah.text} className="mb-3 py-1" />

                {/* Latin transliteration */}
                {showLatin && ayah.latin && (
                  <p className="text-sm text-primary-700 dark:text-primary-300 italic leading-relaxed mb-2">
                    {ayah.latin}
                  </p>
                )}

                {/* Translation */}
                {showTranslation && ayah.translation && (
                  <p className="text-sm text-surface-600 leading-relaxed border-t border-surface-200 pt-3">
                    {ayah.translation}
                  </p>
                )}
              </div>
            ))}

            {/* Prev/Next Surah Navigation */}
            <div className="flex gap-2 pt-2 pb-4">
              {surah.prevSurah ? (
                <button
                  onClick={() => navigate(`/quran/${surah.prevSurah!.number}`)}
                  className="flex-1 card p-3 flex items-center gap-2 hover:bg-surface-50 transition-colors text-left"
                >
                  <ChevronLeft className="w-4 h-4 text-surface-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-surface-500">Sebelumnya</p>
                    <p className="text-sm font-semibold text-surface-900 truncate">
                      {surah.prevSurah.number}. {surah.prevSurah.name}
                    </p>
                  </div>
                </button>
              ) : (
                <div className="flex-1" />
              )}

              {surah.nextSurah ? (
                <button
                  onClick={() => navigate(`/quran/${surah.nextSurah!.number}`)}
                  className="flex-1 card p-3 flex items-center justify-end gap-2 hover:bg-surface-50 transition-colors text-right"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-surface-500">Selanjutnya</p>
                    <p className="text-sm font-semibold text-surface-900 truncate">
                      {surah.nextSurah.number}. {surah.nextSurah.name}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-surface-400 flex-shrink-0" />
                </button>
              ) : (
                <div className="flex-1" />
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
