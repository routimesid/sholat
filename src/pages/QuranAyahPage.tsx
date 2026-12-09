import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Eye,
  EyeOff,
} from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { ArabicText } from "@/components/ui/ArabicText";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ErrorState } from "@/components/ui/ErrorState";
import { AyahActions } from "@/components/quran/AyahActions";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings.store";
import { useBookmarkStore } from "@/stores/bookmark.store";
import { useLastReadStore } from "@/stores/last-read.store";
import { getSurahDetail } from "@/lib/quran-api";
import { QARI_LIST, DEFAULT_QARI_ID, getAyahAudioUrl } from "@/lib/quran-audio";
import type { QuranSurahDetail, QuranAyah } from "@/types";

const QARI_NAMES: Record<string, string> = Object.fromEntries(
  QARI_LIST.map((q) => [q.id, q.name])
);

const DEFAULT_QARI = DEFAULT_QARI_ID;
const REPEAT_OPTIONS = [1, 2, 3, 5, 10];

export default function QuranAyahPage() {
  const { surahNumber, ayahNumber } = useParams<{
    surahNumber: string;
    ayahNumber: string;
  }>();
  const navigate = useNavigate();
  const showLatin = useSettingsStore((s) => s.showLatin);
  const showTranslation = useSettingsStore((s) => s.showTranslation);
  const setShowLatin = useSettingsStore((s) => s.setShowLatin);
  const setShowTranslation = useSettingsStore((s) => s.setShowTranslation);
  const { addBookmark, removeBookmark, isBookmarked, bookmarks } =
    useBookmarkStore();
  const setLastRead = useLastReadStore((s) => s.setLastRead);

  const [surah, setSurah] = useState<QuranSurahDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedQari, setSelectedQari] = useState(DEFAULT_QARI);
  const [repeatCount, setRepeatCount] = useState(1);
  const [currentRepeat, setCurrentRepeat] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const num = parseInt(surahNumber ?? "1", 10);
  const ayahNum = parseInt(ayahNumber ?? "1", 10);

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
    return () => {
      audioRef.current?.pause();
    };
  }, [fetchSurah]);

  const currentAyah: QuranAyah | undefined = surah?.ayahs.find(
    (a) => a.numberInSurah === ayahNum
  );

  // Track last read
  useEffect(() => {
    if (surah && currentAyah) {
      setLastRead({
        surahNumber: surah.number,
        surahName: surah.name,
        ayahNumber: currentAyah.numberInSurah,
      });
    }
  }, [surah, currentAyah, setLastRead]);

  const playAudio = useCallback(() => {
    if (!currentAyah || !surah) return;
    const audioUrl = getAyahAudioUrl(surah.number, currentAyah.numberInSurah, selectedQari);

    audioRef.current?.pause();
    const audio = new Audio(audioUrl);
    audioRef.current = audio;
    setIsPlaying(true);
    setCurrentRepeat(1);

    audio.play();
    audio.onended = () => {
      setCurrentRepeat((prev) => {
        const next = prev + 1;
        if (next <= repeatCount) {
          audio.currentTime = 0;
          audio.play();
          return next;
        }
        setIsPlaying(false);
        return 0;
      });
    };
    audio.onerror = () => setIsPlaying(false);
  }, [currentAyah, surah, selectedQari, repeatCount]);

  const stopAudio = () => {
    audioRef.current?.pause();
    setIsPlaying(false);
    setCurrentRepeat(0);
  };

  const navigateAyah = (newAyahNum: number) => {
    stopAudio();
    navigate(`/quran/${num}/ayah/${newAyahNum}`, { replace: true });
  };

  // Bookmark
  const ayahRefId = `quran-${num}-${ayahNum}`;
  const ayahBookmarked = isBookmarked(ayahRefId);

  const toggleBookmark = () => {
    if (!surah || !currentAyah) return;
    if (ayahBookmarked) {
      const bm = bookmarks.find((b) => b.referenceId === ayahRefId);
      if (bm) removeBookmark(bm.id);
    } else {
      addBookmark({
        type: "quran",
        referenceId: ayahRefId,
        title: `${surah.name} : ${ayahNum}`,
        subtitle: currentAyah.translation.slice(0, 80),
        ayahNumber: ayahNum,
        ayahText: currentAyah.text.slice(0, 60),
      });
    }
  };

  const copyAyah = () => {
    if (!currentAyah || !surah) return;
    const text = [
      currentAyah.text,
      "",
      currentAyah.latin,
      "",
      `"${currentAyah.translation}"`,
      "",
      `— ${surah.name} : ${ayahNum}`,
    ].join("\n");
    navigator.clipboard.writeText(text);
  };

  const shareAyah = async () => {
    if (!currentAyah || !surah || !navigator.share) return;
    try {
      await navigator.share({
        title: `${surah.name} : ${ayahNum}`,
        text: `${currentAyah.text}\n\n"${currentAyah.translation}"\n\n— ${surah.name} : ${ayahNum}`,
      });
    } catch {
      // User cancelled or not supported
    }
  };

  const progress = surah
    ? Math.round((ayahNum / surah.numberOfAyahs) * 100)
    : 0;

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title={surah ? `${surah.name} · Ayat ${ayahNum}` : `Surah ${num}`}
        subtitle={
          surah
            ? `${surah.nameTranslation} · ${ayahNum}/${surah.numberOfAyahs}`
            : undefined
        }
        showBack
      />

      <div className="px-4 py-4">
        {isLoading ? (
          <LoadingSpinner className="py-12" text="Memuat surah..." />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchSurah} />
        ) : surah && currentAyah ? (
          <div className="space-y-4">
            {/* Progress bar */}
            <div className="w-full bg-surface-200 rounded-full h-1.5">
              <div
                className="bg-primary-600 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Arabic text card */}
            <div className="card p-6 text-center">
              <ArabicText
                text={currentAyah.text}
                className="text-2xl leading-loose py-4"
              />
            </div>

            {/* Latin */}
            {showLatin && currentAyah.latin && (
              <div className="card p-4">
                <p className="text-sm text-primary-700 dark:text-primary-300 italic leading-relaxed text-center">
                  {currentAyah.latin}
                </p>
              </div>
            )}

            {/* Translation */}
            {showTranslation && currentAyah.translation && (
              <div className="card p-4">
                <p className="text-sm text-surface-600 leading-relaxed text-center">
                  "{currentAyah.translation}"
                </p>
              </div>
            )}

            {/* Audio controls */}
            <div className="card p-4 space-y-3">
              {/* Qari selector */}
              <select
                value={selectedQari}
                onChange={(e) => setSelectedQari(e.target.value)}
                className="w-full text-xs bg-surface-50 border border-surface-200 rounded-lg px-3 py-2 text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-300"
              >
                {Object.entries(QARI_NAMES).map(([key, name]) => (
                  <option key={key} value={key}>
                    {name}
                  </option>
                ))}
              </select>

              {/* Play button */}
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={isPlaying ? stopAudio : playAudio}
                  className={cn(
                    "w-14 h-14 rounded-full flex items-center justify-center transition-colors",
                    isPlaying
                      ? "bg-primary-600 text-white"
                      : "bg-primary-100 text-primary-700 hover:bg-primary-200"
                  )}
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6" />
                  ) : (
                    <Play className="w-6 h-6 ml-1" />
                  )}
                </button>
              </div>

              {/* Repeat */}
              <div className="flex items-center justify-center gap-2">
                <RotateCcw className="w-3.5 h-3.5 text-surface-500" />
                <span className="text-xs text-surface-500">Ulangi:</span>
                {REPEAT_OPTIONS.map((n) => (
                  <button
                    key={n}
                    onClick={() => setRepeatCount(n)}
                    className={cn(
                      "w-8 h-8 rounded-lg text-xs font-medium transition-colors",
                      repeatCount === n
                        ? "bg-primary-600 text-white"
                        : "bg-surface-100 text-surface-600 hover:bg-surface-200"
                    )}
                  >
                    {n}x
                  </button>
                ))}
              </div>

              {isPlaying && (
                <p className="text-xs text-center text-surface-500">
                  Pengulangan {currentRepeat}/{repeatCount}
                </p>
              )}
            </div>

            {/* Toggle controls */}
            <div className="flex justify-center gap-2">
              <button
                onClick={() => setShowLatin(!showLatin)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors",
                  showLatin
                    ? "bg-primary-600/15 text-[var(--color-primary-on-surface)]"
                    : "bg-surface-100 text-surface-600 hover:bg-surface-200"
                )}
              >
                Latin
              </button>
              <button
                onClick={() => setShowTranslation(!showTranslation)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors",
                  showTranslation
                    ? "bg-primary-600/15 text-[var(--color-primary-on-surface)]"
                    : "bg-surface-100 text-surface-600 hover:bg-surface-200"
                )}
              >
                {showTranslation ? (
                  <Eye className="w-3.5 h-3.5" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5" />
                )}
                Terjemahan
              </button>
            </div>

            {/* Actions */}
            <AyahActions
              isBookmarked={ayahBookmarked}
              onToggleBookmark={toggleBookmark}
              onCopy={copyAyah}
              onShare={shareAyah}
              onTafsir={() =>
                navigate(`/quran/${num}/tafsir`)
              }
            />

            {/* Ayah navigation */}
            <div className="flex items-center gap-2 pt-2 pb-4">
              <button
                onClick={() => ayahNum > 1 && navigateAyah(ayahNum - 1)}
                disabled={ayahNum <= 1}
                className="flex-1 card p-3 flex items-center justify-center gap-1.5 hover:bg-surface-50 transition-colors disabled:opacity-30"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="text-sm font-medium">
                  Ayat {ayahNum - 1}
                </span>
              </button>

              <span className="text-xs font-bold text-primary-700 bg-primary-50 px-3 py-2 rounded-xl">
                {ayahNum}/{surah.numberOfAyahs}
              </span>

              <button
                onClick={() =>
                  ayahNum < surah.numberOfAyahs &&
                  navigateAyah(ayahNum + 1)
                }
                disabled={ayahNum >= surah.numberOfAyahs}
                className="flex-1 card p-3 flex items-center justify-center gap-1.5 hover:bg-surface-50 transition-colors disabled:opacity-30"
              >
                <span className="text-sm font-medium">
                  Ayat {ayahNum + 1}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Back to surah */}
            <button
              onClick={() => navigate(`/quran/${num}#ayah-${ayahNum}`)}
              className="w-full py-2.5 rounded-xl bg-surface-100 text-surface-700 text-sm font-medium hover:bg-surface-200 transition-colors text-center"
            >
              ← Kembali ke Surah {surah.name}
            </button>
          </div>
        ) : (
          <ErrorState
            message={`Ayat ${ayahNum} tidak ditemukan.`}
            onRetry={fetchSurah}
          />
        )}
      </div>
    </div>
  );
}
