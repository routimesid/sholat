import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Sunrise,
  Sunset,
  Moon,
  Utensils,
  Map,
  Heart,
} from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import dzikirData from "@/data/dzikir-doa.json";

const ICON_MAP: Record<string, React.ElementType> = {
  "book-open": BookOpen,
  sunrise: Sunrise,
  sunset: Sunset,
  moon: Moon,
  utensils: Utensils,
  map: Map,
  heart: Heart,
};

const COLOR_MAP: Record<string, string> = {
  "setelah-sholat": "bg-primary-600/15 text-[var(--color-primary-on-surface)]",
  pagi: "bg-amber-600/15 text-amber-600",
  petang: "bg-orange-600/15 text-orange-600",
  tidur: "bg-indigo-600/15 text-indigo-600",
  makan: "bg-emerald-600/15 text-emerald-600",
  bepergian: "bg-sky-600/15 text-sky-600",
  harian: "bg-rose-600/15 text-rose-600",
};

export default function DzikirListPage() {
  const navigate = useNavigate();

  return (
    <div className="animate-fade-in">
      <AppBar variant="tab" title="Dzikir & Doa" subtitle="Kumpulan dzikir dan doa harian" />

      <div className="px-4 py-4 space-y-2">
        {dzikirData.categories.map((cat) => {
          const Icon = ICON_MAP[cat.icon] ?? Heart;
          const color = COLOR_MAP[cat.id] ?? "bg-surface-100 text-surface-700";

          return (
            <Card
              key={cat.id}
              interactive
              onClick={() => navigate(`/dzikir/${cat.id}`)}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 icon-accent",
                    color
                  )}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-surface-900">
                      {cat.name}
                    </p>
                    <Badge variant="outline">{cat.items.length} doa</Badge>
                  </div>
                  <p className="text-xs text-surface-500 line-clamp-1 mt-0.5">
                    {cat.description}
                  </p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
