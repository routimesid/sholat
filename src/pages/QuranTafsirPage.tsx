import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ErrorState } from "@/components/ui/ErrorState";
import { getSurahTafsir } from "@/lib/quran-api";

export default function QuranTafsirPage() {
  const { surahNumber } = useParams<{ surahNumber: string }>();
  const navigate = useNavigate();
  const num = Number(surahNumber ?? "1");
  const isValidSurah = Number.isInteger(num) && num >= 1 && num <= 114;

  const {
    data: tafsir,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["quran-tafsir", num],
    queryFn: ({ signal }) => getSurahTafsir(num, signal),
    enabled: isValidSurah,
    staleTime: 1000 * 60 * 60 * 24,
    gcTime: 1000 * 60 * 60 * 24 * 7,
  });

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
        fallbackBackTo={isValidSurah ? `/quran/${num}` : "/quran"}
      />

      <div className="px-4 py-4">
        {!isValidSurah ? (
          <ErrorState
            message="Nomor surah tidak valid (harus 1 sampai 114)."
            onRetry={() => navigate("/quran")}
            retryLabel="Kembali ke Daftar Surah"
          />
        ) : isLoading ? (
          <LoadingSpinner className="py-12" text="Memuat tafsir..." />
        ) : error ? (
          <ErrorState
            message="Gagal memuat tafsir. Periksa koneksi internet."
            onRetry={() => refetch()}
          />
        ) : tafsir ? (
          <div className="space-y-3">
            <div className="card p-4 text-center">
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic text-xl text-[var(--color-primary-on-surface)] mb-1"
              >
                {tafsir.nameArabic}
              </p>
              <p className="text-sm font-semibold text-surface-900">
                Tafsir {tafsir.name}
              </p>
              <p className="text-xs text-surface-500 mt-0.5">
                Kementerian Agama RI
              </p>
            </div>

            {tafsir.tafsir.map((item) => (
              <div key={item.ayat} className="card p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-full bg-primary-600/15 flex items-center justify-center">
                    <span className="text-xs font-bold text-[var(--color-primary-on-surface)] tabular-nums">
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

            <div className="flex gap-2 pt-2 pb-4">
              {num > 1 ? (
                <button
                  type="button"
                  onClick={() => navigate(`/quran/${num - 1}/tafsir`)}
                  className="flex-1 card p-3 flex items-center gap-2 hover:bg-surface-100 transition-colors text-left"
                >
                  <ChevronLeft className="w-4 h-4 text-surface-500 shrink-0" />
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
                type="button"
                onClick={() => navigate(`/quran/${num}`)}
                className="card px-3.5 py-3 flex items-center justify-center hover:bg-surface-100 transition-colors"
              >
                <span className="text-xs font-semibold text-[var(--color-primary-on-surface)]">
                  Baca Surah
                </span>
              </button>

              {num < 114 ? (
                <button
                  type="button"
                  onClick={() => navigate(`/quran/${num + 1}/tafsir`)}
                  className="flex-1 card p-3 flex items-center justify-end gap-2 hover:bg-surface-100 transition-colors text-right"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-surface-500">Selanjutnya</p>
                    <p className="text-sm font-semibold text-surface-900 truncate">
                      Surah {num + 1}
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
