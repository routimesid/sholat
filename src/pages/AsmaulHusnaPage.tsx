import { useState, useMemo, useEffect } from "react";
import { Star } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { SearchInput } from "@/components/ui/SearchInput";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";
import asmaulHusnaData from "@/data/asmaul-husna.json";

interface AsmaulHusnaItem {
  number: number;
  arabic: string;
  latin: string;
  meaning: string;
}

const data = asmaulHusnaData as AsmaulHusnaItem[];

export default function AsmaulHusnaPage() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<AsmaulHusnaItem | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase().trim();
    return data.filter(
      (item) =>
        item.latin.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        String(item.number) === q
    );
  }, [search]);

  return (
    <div className="animate-fade-in">
      <AppBar title="Asmaul Husna" subtitle="99 Nama Allah" showBack />

      <div className="px-4 py-4 space-y-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari nama atau arti..."
          aria-label="Cari Asmaul Husna"
        />

        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {filtered.map((item) => (
            <button
              key={item.number}
              type="button"
              onClick={() =>
                setSelected(selected?.number === item.number ? null : item)
              }
              aria-label={`${item.latin} (${item.meaning})`}
              aria-pressed={selected?.number === item.number}
              className={cn(
                "flex flex-col items-center gap-1 py-3 px-2 rounded-xl transition-all duration-200 active:scale-95",
                selected?.number === item.number
                  ? "bg-primary-600 text-white shadow-lg shadow-primary-900/20"
                  : "bg-surface-100 hover:bg-surface-200"
              )}
            >
              <span
                className={cn(
                  "text-[11px] font-medium tabular-nums",
                  selected?.number === item.number
                    ? "text-white/85"
                    : "text-surface-500"
                )}
              >
                {item.number}
              </span>
              <span dir="rtl" lang="ar" className="font-arabic text-lg leading-tight">
                {item.arabic}
              </span>
              <span
                className={cn(
                  "text-[11px] font-medium leading-tight text-center",
                  selected?.number === item.number
                    ? "text-white/90"
                    : "text-surface-600"
                )}
              >
                {item.latin}
              </span>
            </button>
          ))}
        </div>

        {/* Detail bottom sheet */}
        {selected && (
          <div
            className="fixed inset-0 z-(--z-modal) flex items-end justify-center bg-black/50 animate-fade-in"
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`Detail ${selected.latin}`}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-elevated rounded-t-2xl p-6 animate-slide-up border-t border-surface-200 pb-8"
            >
              <div className="w-10 h-1 bg-surface-300 rounded-full mx-auto mb-4" />
              <div className="text-center space-y-2">
                <span className="inline-block text-xs font-semibold text-[var(--color-primary-on-surface)] bg-primary-600/15 px-2.5 py-0.5 rounded-full tabular-nums">
                  #{selected.number}
                </span>
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-4xl text-surface-900 leading-tight pt-1"
                >
                  {selected.arabic}
                </p>
                <p className="text-base font-semibold text-surface-900">
                  {selected.latin}
                </p>
                <p className="text-sm text-surface-600 leading-relaxed">
                  {selected.meaning}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="mt-5 w-full py-3 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        )}

        {filtered.length === 0 && (
          <EmptyState
            icon={Star}
            title="Tidak ditemukan"
            description="Coba kata kunci lain"
          />
        )}
      </div>
    </div>
  );
}
