import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { BookOpen } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ErrorState } from "@/components/ui/ErrorState";
import { SearchInput } from "@/components/ui/SearchInput";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonList } from "@/components/ui/Skeleton";
import { getSurahList } from "@/lib/quran-api";
import { useLastReadStore } from "@/stores/last-read.store";

function normalizeQuery(text: string): string {
  return text.toLowerCase().replace(/[-'\s]+/g, "");
}

export default function QuranListPage() {
  const navigate = useNavigate();
  const lastRead = useLastReadStore((s) => s.lastRead);
  const [search, setSearch] = useState("");

  const {
    data: surahs = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["quran-surah-list"],
    queryFn: ({ signal }) => getSurahList(signal),
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
    gcTime: 1000 * 60 * 60 * 24 * 7,
  });

  const filtered = useMemo(() => {
    const trimmed = search.trim();
    if (!trimmed) return surahs;
    const rawQ = trimmed.toLowerCase();
    const normQ = normalizeQuery(trimmed);

    return surahs.filter(
      (s) =>
        s.name.toLowerCase().includes(rawQ) ||
        normalizeQuery(s.name).includes(normQ) ||
        s.nameTranslation.toLowerCase().includes(rawQ) ||
        String(s.number) === trimmed
    );
  }, [search, surahs]);

  return (
    <div className="animate-fade-in">
      <AppBar variant="tab" title="Al-Quran" subtitle="114 Surah" />

      {/* Last Read */}
      {lastRead && (
        <div className="px-4 pt-3">
          <Card
            interactive
            onClick={() =>
              navigate(
                `/quran/${lastRead.surahNumber}#ayah-${lastRead.ayahNumber}`
              )
            }
            className="p-3 bg-gradient-to-r from-primary-600/15 to-primary-600/5 border border-primary-600/20"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary-600/20 flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4 text-[var(--color-primary-on-surface)]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-surface-500">Terakhir dibaca</p>
                <p className="text-sm font-semibold text-surface-900 truncate">
                  {lastRead.surahName} · Ayat {lastRead.ayahNumber}
                </p>
              </div>
              <span className="text-xs text-[var(--color-primary-on-surface)] font-semibold shrink-0">
                Lanjutkan →
              </span>
            </div>
          </Card>
        </div>
      )}

      {/* Search (sticks cleanly below AppBar) */}
      <div
        className="px-4 pt-3 pb-2 sticky z-30 bg-surface-50/95 backdrop-blur-sm"
        style={{ top: "calc(var(--spacing-safe-top) + var(--header-height))" }}
      >
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari nama surah, arti, atau nomor..."
          aria-label="Cari surah"
        />
      </div>

      <div className="px-4 py-2">
        {isLoading ? (
          <SkeletonList rows={8} />
        ) : isError ? (
          <ErrorState
            message="Gagal memuat daftar surah. Periksa koneksi internet."
            onRetry={() => refetch()}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="Surah tidak ditemukan"
            description={`Tidak ada hasil untuk "${search}"`}
          />
        ) : (
          <div className="space-y-1.5">
            {filtered.map((surah) => (
              <Card
                key={surah.number}
                interactive
                onClick={() => navigate(`/quran/${surah.number}`)}
                className="p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary-600/15 flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-[var(--color-primary-on-surface)] tabular-nums">
                      {surah.number}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-surface-900">
                        {surah.name}
                      </p>
                      <Badge variant="outline">
                        {surah.numberOfAyahs} ayat
                      </Badge>
                    </div>
                    <p className="text-xs text-surface-500">
                      {surah.nameTranslation} ·{" "}
                      {surah.revelationType === "mekah"
                        ? "Makkiyah"
                        : "Madaniyah"}
                    </p>
                  </div>
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-lg text-[var(--color-primary-on-surface)] shrink-0"
                  >
                    {surah.nameArabic}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
