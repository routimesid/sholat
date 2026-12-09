import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
import type { QuranSurah } from "@/types";

export default function QuranListPage() {
  const navigate = useNavigate();
  const lastRead = useLastReadStore((s) => s.lastRead);
  const [surahs, setSurahs] = useState<QuranSurah[]>([]);
  const [filtered, setFiltered] = useState<QuranSurah[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSurahs = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getSurahList();
      setSurahs(data);
      setFiltered(data);
    } catch {
      setError("Gagal memuat daftar surah.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSurahs();
  }, []);

  useEffect(() => {
    if (!search.trim()) {
      setFiltered(surahs);
      return;
    }
    const q = search.toLowerCase();
    setFiltered(
      surahs.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.nameTranslation.toLowerCase().includes(q) ||
          s.number.toString() === q
      )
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
              navigate(`/quran/${lastRead.surahNumber}#ayah-${lastRead.ayahNumber}`)
            }
            className="!p-3 bg-gradient-to-r from-primary-600/10 to-primary-600/5"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary-600/20 flex items-center justify-center flex-shrink-0">
                <BookOpen className="w-4 h-4 text-[var(--color-primary-on-surface)]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-surface-500">Terakhir dibaca</p>
                <p className="text-sm font-semibold text-surface-900">
                  {lastRead.surahName} · Ayat {lastRead.ayahNumber}
                </p>
              </div>
              <span className="text-xs text-primary-600 font-medium">Lanjutkan →</span>
            </div>
          </Card>
        </div>
      )}

      {/* Search */}
      <div className="px-4 pt-3 pb-2 sticky top-0 bg-surface-50 z-10">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari surah..."
          aria-label="Cari surah"
        />
      </div>

      <div className="px-4 py-2">
        {isLoading ? (
          <SkeletonList rows={8} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchSurahs} />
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
                className="!p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-primary-600/15 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-[var(--color-primary-on-surface)]">
                      {surah.number}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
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
                  <p className="font-arabic text-lg text-[var(--color-primary-on-surface)] flex-shrink-0">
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
