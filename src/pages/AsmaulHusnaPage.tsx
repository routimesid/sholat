import { useState, useMemo } from "react";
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

  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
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
        {/* Search */}
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari nama atau arti..."
          aria-label="Cari Asmaul Husna"
        />

        {/* Grid */}
        <div className="grid grid-cols-3 gap-2">
          {filtered.map((item) => (
            <button
              key={item.number}
              onClick={() =>
                setSelected(selected?.number === item.number ? null : item)
              }
              aria-label={`${item.latin} (${item.meaning})`}
              aria-pressed={selected?.number === item.number}
              className={cn(
                "flex flex-col items-center gap-1 py-3 px-2 rounded-xl transition-all duration-200 active:scale-95",
                selected?.number === item.number
                  ? "bg-primary-600 text-white shadow-lg shadow-primary-600/25"
                  : "bg-surface-100 hover:bg-surface-200"
              )}
            >
              <span
                className={cn(
                  "text-[10px] font-medium tabular-nums",
                  selected?.number === item.number
                    ? "text-white/70"
                    : "text-surface-400"
                )}
              >
                {item.number}
              </span>
              <span className="font-arabic text-lg leading-tight">
                {item.arabic}
              </span>
              <span
                className={cn(
                  "text-[10px] font-medium leading-tight text-center",
                  selected?.number === item.number
                    ? "text-white/80"
                    : "text-surface-500"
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
            className="fixed inset-0 z-(--z-modal) flex items-end justify-center bg-black/40 animate-fade-in"
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`Detail ${selected.latin}`}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-elevated rounded-t-2xl p-6 animate-slide-up safe-bottom"
            >
              <div className="w-10 h-1 bg-surface-300 rounded-full mx-auto mb-4" />
              <div className="text-center space-y-2">
                <span className="inline-block text-xs font-semibold text-primary-700 bg-primary-100 px-2.5 py-0.5 rounded-full">
                  #{selected.number}
                </span>
                <p className="font-arabic text-4xl text-surface-900 leading-tight pt-1">
                  {selected.arabic}
                </p>
                <p className="text-base font-semibold text-surface-800">
                  {selected.latin}
                </p>
                <p className="text-sm text-surface-600 leading-relaxed">
                  {selected.meaning}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="mt-5 w-full py-2.5 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition-colors"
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
