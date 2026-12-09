import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppBar } from "@/components/layout/AppBar";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ErrorState } from "@/components/ui/ErrorState";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getSurahTafsir } from "@/lib/quran-api";
import type { QuranTafsir } from "@/types";

export default function QuranTafsirPage() {
  const { surahNumber } = useParams<{ surahNumber: string }>();
  const navigate = useNavigate();
  const num = parseInt(surahNumber ?? "1", 10);

  const [tafsir, setTafsir] = useState<QuranTafsir | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTafsir = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getSurahTafsir(num);
      setTafsir(data);
    } catch {
      setError("Gagal memuat tafsir. Periksa koneksi internet.");
    } finally {
      setIsLoading(false);
    }
  }, [num]);

  useEffect(() => {
    fetchTafsir();
  }, [fetchTafsir]);

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title={`Tafsir ${tafsir?.name ?? `Surah ${num}`}`}
        subtitle={
          tafsir
            ? `${tafsir.nameTranslation} · ${tafsir.numberOfAyahs} Ayat`
            : undefined
        }
        showBack
      />

      <div className="px-4 py-4">
        {isLoading ? (
          <LoadingSpinner className="py-12" text="Memuat tafsir..." />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchTafsir} />
        ) : tafsir ? (
          <div className="space-y-3">
            {/* Surah header */}
            <div className="card p-4 text-center">
              <p className="font-arabic text-xl text-[var(--color-primary-on-surface)] mb-1">
                {tafsir.nameArabic}
              </p>
              <p className="text-sm font-semibold text-surface-900">
                Tafsir {tafsir.name}
              </p>
              <p className="text-xs text-surface-500 mt-0.5">
                Kementerian Agama RI
              </p>
            </div>

            {/* Tafsir per ayah */}
            {tafsir.tafsir.map((item) => (
              <div key={item.ayat} className="card p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-full bg-primary-600/15 flex items-center justify-center">
                    <span className="text-xs font-bold text-[var(--color-primary-on-surface)]">
                      {item.ayat}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-surface-500">
                    Ayat {item.ayat}
                  </span>
                </div>
                <p className="text-sm text-surface-700 leading-relaxed whitespace-pre-line">
                  {item.teks}
                </p>
              </div>
            ))}

            {/* Navigation */}
            <div className="flex gap-2 pt-2 pb-4">
              {num > 1 ? (
                <button
                  onClick={() => navigate(`/quran/${num - 1}/tafsir`)}
                  className="flex-1 card p-3 flex items-center gap-2 hover:bg-surface-50 transition-colors text-left"
                >
                  <ChevronLeft className="w-4 h-4 text-surface-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-surface-500">Sebelumnya</p>
                    <p className="text-sm font-semibold text-surface-900 truncate">
                      Surah {num - 1}
                    </p>
                  </div>
                </button>
              ) : (
                <div className="flex-1" />
              )}

              <button
                onClick={() => navigate(`/quran/${num}`)}
                className="card p-3 flex items-center justify-center hover:bg-surface-50 transition-colors"
              >
                <p className="text-xs font-medium text-primary-600">
                  Baca Surah
                </p>
              </button>

              {num < 114 ? (
                <button
                  onClick={() => navigate(`/quran/${num + 1}/tafsir`)}
                  className="flex-1 card p-3 flex items-center justify-end gap-2 hover:bg-surface-50 transition-colors text-right"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-surface-500">Selanjutnya</p>
                    <p className="text-sm font-semibold text-surface-900 truncate">
                      Surah {num + 1}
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
