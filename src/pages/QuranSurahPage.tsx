import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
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
import { cn, copyToClipboard, shareContent, stripHtmlTags } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings.store";
import { useBookmarkStore } from "@/stores/bookmark.store";
import { useLastReadStore } from "@/stores/last-read.store";
import { useToast } from "@/components/ui/toast-context";
import { getSurahDetail } from "@/lib/quran-api";
import { QARI_LIST, getAyahAudioCandidates } from "@/lib/quran-audio";

const hasShareApi = typeof navigator !== "undefined" && !!navigator.share;

export default function QuranSurahPage() {
  const { surahNumber } = useParams<{ surahNumber: string }>();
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
  const isValidSurah = Number.isInteger(num) && num >= 1 && num <= 114;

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

  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [continuousPlay, setContinuousPlay] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [showJumpModal, setShowJumpModal] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const continuousPlayRef = useRef(continuousPlay);
  const toastRef = useRef(toast);
  const playAyahRef = useRef<(ayahNum: number) => void>(() => {});

  useEffect(() => {
    continuousPlayRef.current = continuousPlay;
  }, [continuousPlay]);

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
    setPlayingAyah(null);
  }, []);

  // Cleanup audio on surah change or unmount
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
  }, [num]);

  // Scroll to ayah from hash (e.g., from last-read link)
  useEffect(() => {
    if (!surah || isLoading) return;
    const hash = window.location.hash;
    if (hash.startsWith("#ayah-")) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        const t = setTimeout(
          () => el.scrollIntoView({ behavior: "smooth", block: "center" }),
          120
        );
        return () => clearTimeout(t);
      }
    }
  }, [surah, isLoading]);

  const playAyah = useCallback(
    (ayahNum: number) => {
      if (!surah) return;
      const ayah = surah.ayahs.find((a) => a.numberInSurah === ayahNum);
      if (!ayah) return;

      const candidates = getAyahAudioCandidates(
        surah.number,
        ayahNum,
        selectedQari,
        ayah.audio
      );
      if (candidates.length === 0) {
        toastRef.current.show("Audio tidak tersedia untuk ayat ini.", "error");
        return;
      }

      stopAudio();
      setPlayingAyah(ayahNum);
      setLastRead({
        surahNumber: surah.number,
        surahName: surah.name,
        ayahNumber: ayahNum,
      });

      let failedAlready = false;

      const tryCandidate = (index: number) => {
        if (index >= candidates.length) {
          if (!failedAlready) {
            failedAlready = true;
            setPlayingAyah(null);
            toastRef.current.show(
              "Gagal memutar audio. Periksa koneksi internet.",
              "error"
            );
          }
          return;
        }

        const audio = new Audio(candidates[index]);
        audioRef.current = audio;

        audio.onended = () => {
          if (continuousPlayRef.current && surah) {
            const nextAyah = ayahNum + 1;
            if (nextAyah <= surah.numberOfAyahs) {
              playAyahRef.current(nextAyah);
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
    },
    [surah, selectedQari, setLastRead, stopAudio]
  );

  useEffect(() => {
    playAyahRef.current = playAyah;
  }, [playAyah]);

  const toggleAudio = (ayahNum: number) => {
    if (playingAyah === ayahNum) {
      stopAudio();
      return;
    }
    playAyah(ayahNum);
  };

  const toggleBookmark = () => {
    if (!surah) return;
    const refId = `quran-${surah.number}`;
    if (isBookmarked(refId, "quran")) {
      const bm = bookmarks.find(
        (b) => b.type === "quran" && b.referenceId === refId
      );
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

  const bookmarked = surah ? isBookmarked(`quran-${surah.number}`, "quran") : false;

  const toggleAyahBookmark = (ayahNumberInSurah: number) => {
    if (!surah) return;
    const refId = `quran-${surah.number}-${ayahNumberInSurah}`;
    const ayah = surah.ayahs.find((a) => a.numberInSurah === ayahNumberInSurah);
    if (isBookmarked(refId, "quran")) {
      const bm = bookmarks.find(
        (b) => b.type === "quran" && b.referenceId === refId
      );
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

  const copyAyah = async (ayahNumberInSurah: number) => {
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
    const ok = await copyToClipboard(text);
    toast.show(ok ? "Ayat disalin" : "Gagal menyalin ayat", ok ? "success" : "error");
  };

  const shareAyah = async (ayahNumberInSurah: number) => {
    if (!surah) return;
    const ayah = surah.ayahs.find((a) => a.numberInSurah === ayahNumberInSurah);
    if (!ayah) return;
    await shareContent({
      title: `${surah.name} : ${ayahNumberInSurah}`,
      text: `${ayah.text}\n\n"${ayah.translation}"\n\n— ${surah.name} : ${ayahNumberInSurah}`,
    });
  };

  const jumpToAyah = (ayahNumberInSurah: number) => {
    const el = document.getElementById(`ayah-${ayahNumberInSurah}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("ring-2", "ring-primary-500/60");
      setTimeout(
        () => el.classList.remove("ring-2", "ring-primary-500/60"),
        2000
      );
    }
  };

  const handleNavigateSurah = (targetNum: number) => {
    stopAudio();
    setContinuousPlay(false);
    setShowInfo(false);
    navigate(`/quran/${targetNum}`);
  };

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title={surah?.name ?? (isValidSurah ? `Surah ${num}` : "Surah Tidak Valid")}
        subtitle={
          surah
            ? `${surah.nameTranslation} · ${surah.numberOfAyahs} Ayat`
            : undefined
        }
        showBack
        fallbackBackTo="/quran"
        rightAction={
          surah && (
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => navigate(`/quran/${surah.number}/tafsir`)}
                className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-surface-100 transition-colors"
                aria-label="Baca tafsir surah"
                title="Tafsir"
              >
                <BookOpenText className="w-5 h-5 text-surface-600" />
              </button>
              <button
                type="button"
                onClick={toggleBookmark}
                className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-surface-100 transition-colors"
                aria-label={bookmarked ? "Hapus bookmark surah" : "Simpan bookmark surah"}
              >
                {bookmarked ? (
                  <BookmarkCheck className="w-5 h-5 text-[var(--color-primary-on-surface)]" />
                ) : (
                  <Bookmark className="w-5 h-5 text-surface-500" />
                )}
              </button>
            </div>
          )
        }
      />

      {surah && (
        <SurahNavigator
          currentNumber={surah.number}
          prevSurah={surah.prevSurah}
          nextSurah={surah.nextSurah}
          onNavigate={handleNavigateSurah}
          onJumpToSurah={() => navigate("/quran")}
        />
      )}

      {surah && (
        <JumpToAyahModal
          totalAyahs={surah.numberOfAyahs}
          currentAyah={playingAyah ?? 1}
          isOpen={showJumpModal}
          onClose={() => setShowJumpModal(false)}
          onJump={jumpToAyah}
        />
      )}

      <div className="px-4 py-4">
        {!isValidSurah ? (
          <ErrorState
            message="Nomor surah tidak valid (harus 1 sampai 114)."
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
        ) : surah ? (
          <div className="space-y-3">
            {/* Surah Info Card */}
            <div className="card p-4 text-center">
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic text-2xl text-[var(--color-primary-on-surface)] mb-1"
              >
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

              {surah.description && (
                <div className="mt-2">
                  <button
                    type="button"
                    onClick={() => setShowInfo(!showInfo)}
                    className="text-xs font-medium text-[var(--color-primary-on-surface)] hover:underline py-1 px-2"
                  >
                    {showInfo ? "Sembunyikan info" : "Lihat info surah"}
                  </button>
                  {showInfo && (
                    <p className="text-xs text-surface-600 leading-relaxed mt-2 text-left whitespace-pre-line">
                      {stripHtmlTags(surah.description)}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Controls Bar */}
            <div className="card p-3">
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={selectedQari}
                  onChange={(e) => setSelectedQari(e.target.value)}
                  aria-label="Pilih Qari murottal"
                  className="flex-1 min-w-[160px] text-xs bg-surface-100 border border-surface-200 rounded-lg px-2.5 py-2 text-surface-800 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
                >
                  {QARI_LIST.map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setContinuousPlay(!continuousPlay)}
                  aria-pressed={continuousPlay}
                  className={cn(
                    "flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors",
                    continuousPlay
                      ? "bg-primary-600 text-white"
                      : "bg-surface-100 text-surface-700 hover:bg-surface-200"
                  )}
                  title="Putar otomatis ke ayat berikutnya"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  Auto
                </button>

                <button
                  type="button"
                  onClick={() => setShowLatin(!showLatin)}
                  aria-pressed={showLatin}
                  className={cn(
                    "flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors",
                    showLatin
                      ? "bg-primary-600/15 text-[var(--color-primary-on-surface)]"
                      : "bg-surface-100 text-surface-700 hover:bg-surface-200"
                  )}
                >
                  Latin
                </button>

                <button
                  type="button"
                  onClick={() => setShowTranslation(!showTranslation)}
                  aria-pressed={showTranslation}
                  className={cn(
                    "flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors",
                    showTranslation
                      ? "bg-primary-600/15 text-[var(--color-primary-on-surface)]"
                      : "bg-surface-100 text-surface-700 hover:bg-surface-200"
                  )}
                >
                  {showTranslation ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" />
                  )}
                  Arti
                </button>

                <button
                  type="button"
                  onClick={() => setShowJumpModal(true)}
                  className="flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium bg-surface-100 text-surface-700 hover:bg-surface-200 transition-colors"
                >
                  <Hash className="w-3.5 h-3.5" />
                  Ayat
                </button>

                <button
                  type="button"
                  onClick={() => navigate(`/quran/${surah.number}/ayah/1`)}
                  className="flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium bg-accent-500/15 text-[var(--color-accent-on-surface)] hover:bg-accent-500/25 transition-colors"
                >
                  <Layers className="w-3.5 h-3.5" />
                  Per-Ayat
                </button>
              </div>
            </div>

            {/* Bismillah — omit on Al-Fatihah (ayah 1 IS Bismillah) and At-Taubah (no Bismillah) */}
            {surah.number !== 1 && surah.number !== 9 && (
              <div className="text-center py-4">
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-2xl text-[var(--color-primary-on-surface)]"
                >
                  بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
                </p>
              </div>
            )}

            {/* Ayahs */}
            {surah.ayahs.map((ayah) => {
              const ayahBookmarked = isBookmarked(
                `quran-${surah.number}-${ayah.numberInSurah}`,
                "quran"
              );
              const isThisPlaying = playingAyah === ayah.numberInSurah;

              return (
                <div
                  key={ayah.numberInSurah}
                  id={`ayah-${ayah.numberInSurah}`}
                  className={cn(
                    "card p-4 transition-shadow",
                    isThisPlaying && "ring-2 ring-primary-600/50"
                  )}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-8 h-8 rounded-full bg-primary-600/15 flex items-center justify-center">
                      <span className="text-xs font-bold text-[var(--color-primary-on-surface)] tabular-nums">
                        {ayah.numberInSurah}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleAyahBookmark(ayah.numberInSurah)}
                        className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-surface-100 transition-colors"
                        aria-label={
                          ayahBookmarked
                            ? `Hapus bookmark ayat ${ayah.numberInSurah}`
                            : `Bookmark ayat ${ayah.numberInSurah}`
                        }
                        title={
                          ayahBookmarked
                            ? "Hapus bookmark ayat"
                            : "Bookmark ayat"
                        }
                      >
                        {ayahBookmarked ? (
                          <BookmarkCheck className="w-4 h-4 text-[var(--color-primary-on-surface)]" />
                        ) : (
                          <Bookmark className="w-4 h-4 text-surface-500" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => copyAyah(ayah.numberInSurah)}
                        className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-surface-100 transition-colors"
                        aria-label={`Salin ayat ${ayah.numberInSurah}`}
                        title="Salin ayat"
                      >
                        <Copy className="w-4 h-4 text-surface-500" />
                      </button>

                      {hasShareApi && (
                        <button
                          type="button"
                          onClick={() => shareAyah(ayah.numberInSurah)}
                          className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-surface-100 transition-colors"
                          aria-label={`Bagikan ayat ${ayah.numberInSurah}`}
                          title="Bagikan ayat"
                        >
                          <Share2 className="w-4 h-4 text-surface-500" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/quran/${surah.number}/ayah/${ayah.numberInSurah}`
                          )
                        }
                        className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-surface-100 transition-colors"
                        aria-label={`Buka ayat ${ayah.numberInSurah} dalam mode per-ayat`}
                        title="Buka mode per-ayat"
                      >
                        <Layers className="w-4 h-4 text-surface-500" />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleAudio(ayah.numberInSurah)}
                        className={cn(
                          "w-9 h-9 rounded-full flex items-center justify-center transition-colors",
                          isThisPlaying
                            ? "bg-primary-600 text-white"
                            : "bg-surface-100 text-surface-700 hover:bg-surface-200"
                        )}
                        aria-label={
                          isThisPlaying
                            ? `Jeda audio ayat ${ayah.numberInSurah}`
                            : `Putar audio ayat ${ayah.numberInSurah}`
                        }
                      >
                        {isThisPlaying ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4 ml-0.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <ArabicText text={ayah.text} className="mb-3 py-1" />

                  {showLatin && ayah.latin && (
                    <p className="text-sm text-[var(--color-primary-on-surface)] italic leading-relaxed mb-2">
                      {ayah.latin}
                    </p>
                  )}

                  {showTranslation && ayah.translation && (
                    <p className="text-sm text-surface-600 leading-relaxed border-t border-surface-200 pt-3">
                      {ayah.translation}
                    </p>
                  )}
                </div>
              );
            })}

            {/* Prev/Next Surah Navigation */}
            <div className="flex gap-2 pt-2 pb-4">
              {surah.prevSurah ? (
                <button
                  type="button"
                  onClick={() => handleNavigateSurah(surah.prevSurah!.number)}
                  className="flex-1 card p-3 flex items-center gap-2 hover:bg-surface-100 transition-colors text-left"
                >
                  <ChevronLeft className="w-4 h-4 text-surface-500 shrink-0" />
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
                  type="button"
                  onClick={() => handleNavigateSurah(surah.nextSurah!.number)}
                  className="flex-1 card p-3 flex items-center justify-end gap-2 hover:bg-surface-100 transition-colors text-right"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-surface-500">Selanjutnya</p>
                    <p className="text-sm font-semibold text-surface-900 truncate">
                      {surah.nextSurah.number}. {surah.nextSurah.name}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-surface-500 shrink-0" />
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
