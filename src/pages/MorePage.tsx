import { useNavigate } from "react-router-dom";
import {
  Timer,
  Compass,
  CalendarDays,
  Calculator,
  Droplets,
  Settings,
  Smartphone,
  Sparkles,
  BookOpen,
  Moon,
  Bookmark,
  BarChart3,
  HeartHandshake,
} from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

const MENU_ITEMS = [
  {
    to: "/tasbih",
    icon: Timer,
    label: "Tasbih Digital",
    description: "Penghitung dzikir digital",
    color: "bg-purple-600/15 text-purple-600",
  },
  {
    to: "/asmaul-husna",
    icon: Sparkles,
    label: "Asmaul Husna",
    description: "99 nama Allah SWT",
    color: "bg-amber-600/15 text-amber-600",
  },
  {
    to: "/hadits",
    icon: BookOpen,
    label: "Kumpulan Hadits",
    description: "40 Hadits Imam Nawawi",
    color: "bg-indigo-600/15 text-indigo-600",
  },
  {
    to: "/puasa-sunnah",
    icon: Moon,
    label: "Jadwal Puasa Sunnah",
    description: "Senin-Kamis, Ayyamul Bidh, dll",
    color: "bg-violet-600/15 text-violet-600",
  },
  {
    to: "/bookmark",
    icon: Bookmark,
    label: "Bookmark",
    description: "Koleksi ayat & doa tersimpan",
    color: "bg-orange-600/15 text-orange-600",
  },
  {
    to: "/statistik",
    icon: BarChart3,
    label: "Statistik Ibadah",
    description: "Ringkasan aktivitas ibadah",
    color: "bg-cyan-600/15 text-cyan-600",
  },
  {
    to: "/qibla",
    icon: Compass,
    label: "Arah Kiblat",
    description: "Kompas penunjuk kiblat",
    color: "bg-teal-600/15 text-teal-600",
  },
  {
    to: "/kalender",
    icon: CalendarDays,
    label: "Kalender Hijriah",
    description: "Kalender Islam",
    color: "bg-rose-600/15 text-rose-600",
  },
  {
    to: "/zakat",
    icon: Calculator,
    label: "Kalkulator Zakat",
    description: "Hitung zakat maal & fitrah",
    color: "bg-emerald-600/15 text-emerald-600",
  },
  {
    to: "/wudhu",
    icon: Droplets,
    label: "Panduan Wudhu",
    description: "Tata cara bersuci",
    color: "bg-sky-600/15 text-sky-600",
  },
  {
    to: "/tahlil",
    icon: HeartHandshake,
    label: "Tahlil",
    description: "Panduan bacaan tahlil lengkap",
    color: "bg-pink-600/15 text-pink-600",
  },
  {
    to: "/pengaturan",
    icon: Settings,
    label: "Pengaturan",
    description: "Tema, font, notifikasi",
    color: "bg-surface-500/10 text-surface-600",
  },
] as const;

export default function MorePage() {
  const navigate = useNavigate();

  return (
    <div className="animate-fade-in">
      <AppBar variant="tab" title="Lainnya" subtitle="Menu tambahan" />

      <div className="px-4 py-4 space-y-2">
        {MENU_ITEMS.map(({ to, icon: Icon, label, description, color }) => (
          <Card key={to} interactive onClick={() => navigate(to)}>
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
                <p className="text-sm font-semibold text-surface-900">
                  {label}
                </p>
                <p className="text-xs text-surface-500">{description}</p>
              </div>
            </div>
          </Card>
        ))}

        {/* Install PWA prompt */}
        <Card className="!bg-primary-600/10 border border-primary-600/20 mt-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-600/15 flex items-center justify-center flex-shrink-0">
              <Smartphone className="w-5 h-5 text-[var(--color-primary-on-surface)]" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-[var(--color-primary-on-surface)]">
                Install Aplikasi
              </p>
              <p className="text-xs text-[var(--color-primary-on-surface-muted)]">
                Tambahkan ke layar utama untuk akses lebih cepat
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
