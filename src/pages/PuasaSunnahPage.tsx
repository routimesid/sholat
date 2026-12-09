import { useMemo, useState } from "react";
import { Moon, ChevronLeft, ChevronRight, Check, CalendarDays } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface FastDay {
  date: Date;
  label: string;
  type: "senin-kamis" | "ayyamul-bidh" | "khusus";
  description?: string;
}

function getHijriMonth(date: Date): { day: number; month: number; year: number } {
  // Approximate Hijri date calculation using the Umm al-Qura approximation
  const jd = Math.floor(date.getTime() / 86400000) + 2440587.5;
  const l = Math.floor(jd - 1948439.5 + 10632 / 30);
  const n = Math.floor((l - 1) / 10631);
  const remaining = l - 10631 * n - 354;
  const j = Math.floor((10985 - remaining) / 5316) * Math.floor((50 * remaining) / 17719) +
    Math.floor(remaining / 5670) * Math.floor((43 * remaining) / 15238);
  const adjustedRemaining = remaining - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const month = Math.floor((24 * adjustedRemaining) / 709);
  const day = adjustedRemaining - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { day, month, year };
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function computeFastDays(year: number, month: number): FastDay[] {
  const days: FastDay[] = [];
  const daysInMonth = getDaysInMonth(year, month);

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const dayOfWeek = date.getDay();
    const hijri = getHijriMonth(date);

    // Senin-Kamis
    if (dayOfWeek === 1) {
      days.push({ date, label: "Puasa Senin", type: "senin-kamis", description: "Sunnah puasa hari Senin" });
    }
    if (dayOfWeek === 4) {
      days.push({ date, label: "Puasa Kamis", type: "senin-kamis", description: "Sunnah puasa hari Kamis" });
    }

    // Ayyamul Bidh (13, 14, 15 Hijriah)
    if (hijri.day === 13 || hijri.day === 14 || hijri.day === 15) {
      const existing = days.find((x) => x.date.getTime() === date.getTime());
      if (existing) {
        existing.label += " + Ayyamul Bidh";
        existing.type = "ayyamul-bidh";
      } else {
        days.push({
          date,
          label: "Ayyamul Bidh",
          type: "ayyamul-bidh",
          description: `Puasa tanggal ${hijri.day} bulan Hijriah`,
        });
      }
    }

    // Puasa Arafah (9 Dzulhijjah)
    if (hijri.month === 12 && hijri.day === 9) {
      const existing = days.find((x) => x.date.getTime() === date.getTime());
      if (existing) {
        existing.label += " + Arafah";
        existing.type = "khusus";
      } else {
        days.push({ date, label: "Puasa Arafah", type: "khusus", description: "9 Dzulhijjah — pahala menghapus dosa 2 tahun" });
      }
    }

    // Puasa Asyura (10 Muharram)
    if (hijri.month === 1 && (hijri.day === 9 || hijri.day === 10)) {
      const label = hijri.day === 9 ? "Puasa Tasu'a" : "Puasa Asyura";
      const existing = days.find((x) => x.date.getTime() === date.getTime());
      if (existing) {
        existing.label += ` + ${label}`;
        existing.type = "khusus";
      } else {
        days.push({ date, label, type: "khusus", description: hijri.day === 10 ? "10 Muharram — pahala menghapus dosa 1 tahun" : "9 Muharram — disunnahkan bersamaan Asyura" });
      }
    }
  }

  return days.sort((a, b) => a.date.getTime() - b.date.getTime());
}

const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const TYPE_COLORS: Record<string, string> = {
  "senin-kamis": "bg-primary-600/15 text-[var(--color-primary-on-surface)]",
  "ayyamul-bidh": "bg-amber-600/15 text-amber-700",
  khusus: "bg-rose-600/15 text-rose-700",
};

export default function PuasaSunnahPage() {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const fastDays = useMemo(() => computeFastDays(viewYear, viewMonth), [viewYear, viewMonth]);

  const goToPrev = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const goToNext = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingDays = fastDays.filter((d) => d.date >= today);
  const pastDays = fastDays.filter((d) => d.date < today);

  return (
    <div className="animate-fade-in">
      <AppBar title="Puasa Sunnah" subtitle="Jadwal & kalkulasi otomatis" showBack />

      <div className="px-4 py-4 space-y-4">
        {/* Month Navigator */}
        <div className="flex items-center justify-between">
          <button onClick={goToPrev} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-100">
            <ChevronLeft className="w-4 h-4 text-surface-600" />
          </button>
          <h3 className="text-sm font-semibold text-surface-900">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </h3>
          <button onClick={goToNext} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-100">
            <ChevronRight className="w-4 h-4 text-surface-600" />
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-2">
          <Card className="!p-3 text-center">
            <p className="text-lg font-bold text-[var(--color-primary-on-surface)]">{fastDays.length}</p>
            <p className="text-[10px] text-surface-500">Total</p>
          </Card>
          <Card className="!p-3 text-center">
            <p className="text-lg font-bold text-amber-600">
              {fastDays.filter((d) => d.type === "ayyamul-bidh" || d.type === "khusus").length}
            </p>
            <p className="text-[10px] text-surface-500">Khusus</p>
          </Card>
          <Card className="!p-3 text-center">
            <p className="text-lg font-bold text-emerald-600">{upcomingDays.length}</p>
            <p className="text-[10px] text-surface-500">Mendatang</p>
          </Card>
        </div>

        {/* Upcoming */}
        {upcomingDays.length > 0 && (
          <section>
            <h4 className="text-xs font-semibold text-surface-500 mb-2">Mendatang</h4>
            <div className="space-y-2">
              {upcomingDays.map((day, i) => (
                <div key={i} className="card p-3 flex items-center gap-3">
                  <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0", TYPE_COLORS[day.type])}>
                    <Moon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-900">{day.label}</p>
                    <p className="text-xs text-surface-500">
                      {day.date.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })}
                    </p>
                    {day.description && (
                      <p className="text-[10px] text-surface-400 mt-0.5">{day.description}</p>
                    )}
                  </div>
                  <CalendarDays className="w-4 h-4 text-surface-300 flex-shrink-0" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Past */}
        {pastDays.length > 0 && (
          <section>
            <h4 className="text-xs font-semibold text-surface-500 mb-2">Telah Lewat</h4>
            <div className="space-y-2">
              {pastDays.map((day, i) => (
                <div key={i} className="card p-3 flex items-center gap-3 opacity-50">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-surface-100 flex-shrink-0">
                    <Check className="w-4 h-4 text-surface-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-700">{day.label}</p>
                    <p className="text-xs text-surface-400">
                      {day.date.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {fastDays.length === 0 && (
          <div className="py-12 text-center">
            <Moon className="w-10 h-10 text-surface-300 mx-auto mb-3" />
            <p className="text-sm text-surface-500">
              Tidak ada jadwal puasa sunnah bulan ini.
            </p>
          </div>
        )}

        {/* Info */}
        <Card className="border border-surface-200">
          <h4 className="text-xs font-semibold text-surface-700 mb-2">Jenis Puasa Sunnah</h4>
          <div className="space-y-1.5 text-[11px] text-surface-600">
            <p><span className="font-medium">Senin-Kamis:</span> Disunnahkan setiap minggu (HR. Tirmidzi)</p>
            <p><span className="font-medium">Ayyamul Bidh:</span> Tanggal 13, 14, 15 bulan Hijriah (HR. Nasa'i)</p>
            <p><span className="font-medium">Puasa Arafah:</span> 9 Dzulhijjah, menghapus dosa 2 tahun (HR. Muslim)</p>
            <p><span className="font-medium">Puasa Asyura:</span> 10 Muharram + 9 Muharram, menghapus dosa 1 tahun (HR. Muslim)</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
