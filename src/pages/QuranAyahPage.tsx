import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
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
import { useToast } from "@/components/ui/toast-context";
import { cn, copyToClipboard, shareContent } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings.store";
import { useBookmarkStore } from "@/stores/bookmark.store";
import { useLastReadStore } from "@/stores/last-read.store";
import { getSurahDetail } from "@/lib/quran-api";
import { QARI_LIST, getAyahAudioCandidates } from "@/lib/quran-audio";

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
  const selectedQari = useSettingsStore((s) => s.selectedQari);
  const setSelectedQari = useSettingsStore((s) => s.setSelectedQari);

  const { addBookmark, removeBookmark, isBookmarked, bookmarks } =
    useBookmarkStore();
  const setLastRead = useLastReadStore((s) => s.setLastRead);
  const toast = useToast();

  const num = Number(surahNumber ?? "1");
  const ayahNum = Number(ayahNumber ?? "1");
  const isValidSurah = Number.isInteger(num) && num >= 1 && num <= 114;

  // Shares the exact same React Query cache key as QuranSurahPage
  const {
    data: surah,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["quran-surah", num],
    queryFn: ({ signal }) => getSurahDetail(num, signal),
    enabled: isValidSurah,
    staleTime: 1000 * 60 * 60 * 24,
    gcTime: 1000 * 60 * 60 * 24 * 7,
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [repeatCount, setRepeatCount] = useState(1);
  const [currentRepeat, setCurrentRepeat] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const repeatCountRef = useRef(repeatCount);
  const currentRepeatRef = useRef(0);
  const toastRef = useRef(toast);

  useEffect(() => {
    repeatCountRef.current = repeatCount;
  }, [repeatCount]);

  useEffect(() => {
    toastRef.current = toast;
  }, [toast]);

  const stopAudio = useCallback(() => {
    const prev = audioRef.current;
    if (prev) {
      prev.onended = null;
      prev.onerror = null;
      prev.pause();
      audioRef.current = null;
    }
    currentRepeatRef.current = 0;
    setIsPlaying(false);
    setCurrentRepeat(0);
  }, []);

  useEffect(() => {
    return () => {
      const prev = audioRef.current;
      if (prev) {
        prev.onended = null;
        prev.onerror = null;
        prev.pause();
        audioRef.current = null;
      }
    };
  }, [num, ayahNum]);

  const currentAyah = surah?.ayahs.find((a) => a.numberInSurah === ayahNum);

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
    const candidates = getAyahAudioCandidates(
      surah.number,
      currentAyah.numberInSurah,
      selectedQari,
      currentAyah.audio
    );
    if (candidates.length === 0) {
      toastRef.current.show("Audio tidak tersedia untuk ayat ini.", "error");
      return;
    }

    stopAudio();
    setIsPlaying(true);
    currentRepeatRef.current = 1;
    setCurrentRepeat(1);

    let failedAlready = false;

    const tryCandidate = (index: number) => {
      if (index >= candidates.length) {
        if (!failedAlready) {
          failedAlready = true;
          stopAudio();
          toastRef.current.show(
            "Gagal memutar audio. Periksa koneksi internet.",
            "error"
          );
        }
        return;
      }

      const audio = new Audio(candidates[index]);
      audioRef.current = audio;

      // Keep side effects outside React state updaters (StrictMode-safe!)
      audio.onended = () => {
        if (audioRef.current !== audio) return;
        const nextRepeat = currentRepeatRef.current + 1;
        if (nextRepeat <= repeatCountRef.current) {
          currentRepeatRef.current = nextRepeat;
          setCurrentRepeat(nextRepeat);
          audio.currentTime = 0;
          audio.play().catch(() => {
            stopAudio();
            toastRef.current.show("Gagal mengulang audio.", "error");
          });
        } else {
          stopAudio();
        }
      };

      let advanced = false;
      const onFail = () => {
        if (advanced || audioRef.current !== audio) return;
        advanced = true;
        audio.onended = null;
        audio.onerror = null;
        tryCandidate(index + 1);
      };

      audio.onerror = onFail;
      audio.play().catch(onFail);
    };

    tryCandidate(0);
  }, [currentAyah, surah, selectedQari, stopAudio]);

  const navigateAyah = (newAyahNum: number) => {
    stopAudio();
    navigate(`/quran/${num}/ayah/${newAyahNum}`, { replace: true });
  };

  const ayahRefId = `quran-${num}-${ayahNum}`;
  const ayahBookmarked = isBookmarked(ayahRefId, "quran");

  const toggleBookmark = () => {
    if (!surah || !currentAyah) return;
    if (ayahBookmarked) {
      const bm = bookmarks.find(
        (b) => b.type === "quran" && b.referenceId === ayahRefId
      );
      if (bm) removeBookmark(bm.id);
      toast.show(`Bookmark ayat ${ayahNum} dihapus`, "info");
    } else {
      addBookmark({
        type: "quran",
        referenceId: ayahRefId,
        title: `${surah.name} : ${ayahNum}`,
        subtitle: currentAyah.translation.slice(0, 80),
        ayahNumber: ayahNum,
        ayahText: currentAyah.text.slice(0, 60),
      });
      toast.show(`Ayat ${ayahNum} disimpan`);
    }
  };

  const copyAyah = async () => {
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
    const ok = await copyToClipboard(text);
    toast.show(
      ok ? "Ayat disalin" : "Gagal menyalin ayat",
      ok ? "success" : "error"
    );
  };

  const shareAyah = async () => {
    if (!currentAyah || !surah) return;
    await shareContent({
      title: `${surah.name} : ${ayahNum}`,
      text: `${currentAyah.text}\n\n"${currentAyah.translation}"\n\n— ${surah.name} : ${ayahNum}`,
    });
  };

  const progress = surah
    ? Math.min(100, Math.max(0, Math.round((ayahNum / surah.numberOfAyahs) * 100)))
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
        fallbackBackTo={isValidSurah ? `/quran/${num}` : "/quran"}
      />

      <div className="px-4 py-4">
        {!isValidSurah ? (
          <ErrorState
            message="Nomor surah tidak valid."
            onRetry={() => navigate("/quran")}
            retryLabel="Kembali ke Daftar Surah"
          />
        ) : isLoading ? (
          <LoadingSpinner className="py-12" text="Memuat surah..." />
        ) : error ? (
          <ErrorState
            message="Gagal memuat surah. Periksa koneksi internet."
            onRetry={() => refetch()}
          />
        ) : surah && currentAyah ? (
          <div className="space-y-4">
            {/* Progress bar */}
            <div
              className="w-full bg-surface-200 rounded-full h-1.5"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={surah.numberOfAyahs}
              aria-valuenow={ayahNum}
              aria-label={`Ayat ${ayahNum} dari ${surah.numberOfAyahs}`}
            >
              <div
                className="bg-primary-600 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Arabic text card */}
            <div className="card p-6 text-center">
              <ArabicText
                text={currentAyah.text}
                className="text-center py-3"
              />
            </div>

            {/* Latin */}
            {showLatin && currentAyah.latin && (
              <div className="card p-4">
                <p className="text-sm text-[var(--color-primary-on-surface)] italic leading-relaxed text-center">
                  {currentAyah.latin}
                </p>
              </div>
            )}

            {/* Translation */}
            {showTranslation && currentAyah.translation && (
              <div className="card p-4">
                <p className="text-sm text-surface-600 leading-relaxed text-center">
                  &ldquo;{currentAyah.translation}&rdquo;
                </p>
              </div>
            )}

            {/* Audio controls */}
            <div className="card p-4 space-y-3">
              <select
                value={selectedQari}
                onChange={(e) => setSelectedQari(e.target.value)}
                aria-label="Pilih Qari murottal"
                className="w-full text-xs bg-surface-100 border border-surface-200 rounded-lg px-3 py-2 text-surface-800 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
              >
                {QARI_LIST.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.name}
                  </option>
                ))}
              </select>

              <div className="flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={isPlaying ? stopAudio : playAudio}
                  aria-label={isPlaying ? "Jeda audio ayat" : "Putar audio ayat"}
                  className={cn(
                    "w-14 h-14 rounded-full flex items-center justify-center transition-colors",
                    isPlaying
                      ? "bg-primary-600 text-white"
                      : "bg-primary-600/15 text-[var(--color-primary-on-surface)] hover:bg-primary-600/25"
                  )}
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6" />
                  ) : (
                    <Play className="w-6 h-6 ml-1" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 flex-wrap">
                <RotateCcw
                  className="w-3.5 h-3.5 text-surface-500"
                  aria-hidden="true"
                />
                <span className="text-xs text-surface-500 mr-1">Ulangi:</span>
                {REPEAT_OPTIONS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRepeatCount(n)}
                    aria-pressed={repeatCount === n}
                    className={cn(
                      "min-w-9 h-9 px-2 rounded-lg text-xs font-medium transition-colors",
                      repeatCount === n
                        ? "bg-primary-600 text-white"
                        : "bg-surface-100 text-surface-700 hover:bg-surface-200"
                    )}
                  >
                    {n}x
                  </button>
                ))}
              </div>

              {isPlaying && (
                <p className="text-xs text-center text-surface-500 tabular-nums">
                  Pengulangan {currentRepeat}/{repeatCount}
                </p>
              )}
            </div>

            {/* Toggle controls */}
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => setShowLatin(!showLatin)}
                aria-pressed={showLatin}
                className={cn(
                  "flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors",
                  showLatin
                    ? "bg-primary-600/15 text-[var(--color-primary-on-surface)]"
                    : "bg-surface-100 text-surface-600 hover:bg-surface-200"
                )}
              >
                Latin
              </button>
              <button
                type="button"
                onClick={() => setShowTranslation(!showTranslation)}
                aria-pressed={showTranslation}
                className={cn(
                  "flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors",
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

            <AyahActions
              isBookmarked={ayahBookmarked}
              onToggleBookmark={toggleBookmark}
              onCopy={copyAyah}
              onShare={shareAyah}
              onTafsir={() => navigate(`/quran/${num}/tafsir`)}
            />

            {/* Ayah navigation */}
            <div className="flex items-center gap-2 pt-2 pb-2">
              <button
                type="button"
                onClick={() => ayahNum > 1 && navigateAyah(ayahNum - 1)}
                disabled={ayahNum <= 1}
                className="flex-1 card p-3 flex items-center justify-center gap-1.5 hover:bg-surface-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {ayahNum > 1 ? `Ayat ${ayahNum - 1}` : "Awal"}
                </span>
              </button>

              <span className="text-xs font-bold text-[var(--color-primary-on-surface)] bg-primary-600/15 px-3 py-2.5 rounded-xl tabular-nums">
                {ayahNum}/{surah.numberOfAyahs}
              </span>

              <button
                type="button"
                onClick={() =>
                  ayahNum < surah.numberOfAyahs && navigateAyah(ayahNum + 1)
                }
                disabled={ayahNum >= surah.numberOfAyahs}
                className="flex-1 card p-3 flex items-center justify-center gap-1.5 hover:bg-surface-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span className="text-sm font-medium">
                  {ayahNum < surah.numberOfAyahs
                    ? `Ayat ${ayahNum + 1}`
                    : "Akhir"}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => navigate(`/quran/${num}#ayah-${ayahNum}`)}
              className="w-full py-2.5 rounded-xl bg-surface-100 text-surface-700 text-sm font-medium hover:bg-surface-200 transition-colors text-center"
            >
              ← Kembali ke Surah {surah.name}
            </button>
          </div>
        ) : (
          <ErrorState
            message={`Ayat ${ayahNum} tidak ditemukan dalam surah ini.`}
            onRetry={() => navigate(`/quran/${num}`)}
            retryLabel="Kembali ke Surah"
          />
        )}
      </div>
    </div>
  );
}
