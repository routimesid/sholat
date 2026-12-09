import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, ChevronRight } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Badge } from "@/components/ui/Badge";
import { SearchInput } from "@/components/ui/SearchInput";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";
import haditsData from "@/data/hadits/nawawi-40.json";

interface Hadits {
  id: number;
  title: string;
  narrator: string;
  category: string;
  arabic: string;
  translation: string;
  source: string;
  status: string;
}

const data = haditsData as Hadits[];

const CATEGORIES = [
  { id: "semua", label: "Semua" },
  { id: "aqidah", label: "Aqidah" },
  { id: "ibadah", label: "Ibadah" },
  { id: "akhlak", label: "Akhlak" },
  { id: "muamalah", label: "Muamalah" },
];

export default function HaditsListPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("semua");

  const filtered = useMemo(() => {
    let result = data;
    if (activeCategory !== "semua") {
      result = result.filter((h) => h.category === activeCategory);
    }
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter(
        (h) =>
          h.title.toLowerCase().includes(q) ||
          h.translation.toLowerCase().includes(q) ||
          String(h.id) === q
      );
    }
    return result;
  }, [search, activeCategory]);

  return (
    <div className="animate-fade-in">
      <AppBar
        title="Kumpulan Hadits"
        subtitle={`Arba'in Imam Nawawi (${data.length} Hadits)`}
        showBack
      />

      <div className="px-4 py-4 space-y-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Cari hadits..."
          aria-label="Cari hadits"
        />

        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              aria-pressed={activeCategory === cat.id}
              className={cn(
                "px-3.5 py-2 text-xs font-medium rounded-full whitespace-nowrap transition-colors",
                activeCategory === cat.id
                  ? "bg-primary-600 text-white"
                  : "bg-surface-100 text-surface-700 hover:bg-surface-200"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {filtered.map((hadits) => (
            <button
              key={hadits.id}
              type="button"
              onClick={() => navigate(`/hadits/${hadits.id}`)}
              className="w-full card p-4 text-left hover:bg-surface-100 transition-colors active:scale-[0.99]"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary-600/15 flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-[var(--color-primary-on-surface)] tabular-nums">
                    {hadits.id}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-sm font-semibold text-surface-900 truncate">
                      {hadits.title}
                    </h2>
                    <Badge
                      variant={
                        hadits.status === "shahih" ? "primary" : "outline"
                      }
                    >
                      {hadits.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-surface-600 line-clamp-2">
                    {hadits.translation}
                  </p>
                  <p className="text-[11px] text-surface-500 mt-1">
                    {hadits.source}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-surface-400 shrink-0 mt-1" />
              </div>
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <EmptyState
            icon={BookOpen}
            title="Hadits tidak ditemukan"
            description={
              search ? `Tidak ada hasil untuk "${search}"` : "Coba kategori lain"
            }
          />
        )}
      </div>
    </div>
  );
}
