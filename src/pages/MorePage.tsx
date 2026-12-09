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
import { useToast } from "@/components/ui/toast-context";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { cn } from "@/lib/utils";

const MENU_ITEMS = [
  {
    to: "/tasbih",
    icon: Timer,
    label: "Tasbih Digital",
    description: "Penghitung dzikir digital",
    color: "bg-purple-600/15 text-purple-700 dark:text-purple-400",
  },
  {
    to: "/asmaul-husna",
    icon: Sparkles,
    label: "Asmaul Husna",
    description: "99 nama Allah SWT",
    color: "bg-amber-600/15 text-[var(--color-accent-on-surface)]",
  },
  {
    to: "/hadits",
    icon: BookOpen,
    label: "Kumpulan Hadits",
    description: "Arba'in Imam Nawawi (42 Hadits)",
    color: "bg-indigo-600/15 text-indigo-700 dark:text-indigo-400",
  },
  {
    to: "/puasa-sunnah",
    icon: Moon,
    label: "Jadwal Puasa Sunnah",
    description: "Senin-Kamis, Ayyamul Bidh, dll",
    color: "bg-violet-600/15 text-violet-700 dark:text-violet-400",
  },
  {
    to: "/bookmark",
    icon: Bookmark,
    label: "Bookmark",
    description: "Koleksi ayat, hadits & doa tersimpan",
    color: "bg-orange-600/15 text-orange-700 dark:text-orange-400",
  },
  {
    to: "/statistik",
    icon: BarChart3,
    label: "Statistik Ibadah",
    description: "Ringkasan aktivitas ibadah",
    color: "bg-cyan-600/15 text-cyan-700 dark:text-cyan-400",
  },
  {
    to: "/qibla",
    icon: Compass,
    label: "Arah Kiblat",
    description: "Kompas & peta penunjuk kiblat",
    color: "bg-teal-600/15 text-teal-700 dark:text-teal-400",
  },
  {
    to: "/kalender",
    icon: CalendarDays,
    label: "Kalender Hijriah",
    description: "Kalender Islam",
    color: "bg-rose-600/15 text-rose-700 dark:text-rose-400",
  },
  {
    to: "/zakat",
    icon: Calculator,
    label: "Kalkulator Zakat",
    description: "Hitung zakat maal & fitrah",
    color: "bg-emerald-600/15 text-emerald-700 dark:text-emerald-400",
  },
  {
    to: "/wudhu",
    icon: Droplets,
    label: "Panduan Wudhu",
    description: "Tata cara bersuci",
    color: "bg-sky-600/15 text-sky-700 dark:text-sky-400",
  },
  {
    to: "/tahlil",
    icon: HeartHandshake,
    label: "Tahlil",
    description: "Panduan bacaan tahlil lengkap",
    color: "bg-pink-600/15 text-pink-700 dark:text-pink-400",
  },
  {
    to: "/pengaturan",
    icon: Settings,
    label: "Pengaturan",
    description: "Tema, font, notifikasi, lokasi",
    color: "bg-surface-500/15 text-surface-700",
  },
] as const;

export default function MorePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { isInstalled, isIOS, canTriggerInstall, install } = usePWAInstall();

  const handleInstallClick = async () => {
    if (isIOS) {
      toast.show(
        'Ketuk ikon Share di Safari lalu pilih "Add to Home Screen".',
        "info"
      );
      return;
    }
    const accepted = await install();
    if (accepted) {
      toast.show("Aplikasi berhasil diinstal!");
    } else if (!canTriggerInstall) {
      toast.show(
        "Gunakan menu browser Anda untuk menambahkan aplikasi ke layar utama.",
        "info"
      );
    }
  };

  return (
    <div className="animate-fade-in">
      <AppBar variant="tab" title="Lainnya" subtitle="Menu tambahan" />

      <div className="px-4 py-4 space-y-2">
        {MENU_ITEMS.map(({ to, icon: Icon, label, description, color }) => (
          <Card key={to} interactive onClick={() => navigate(to)}>
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 icon-accent",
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

        {/* Interactive PWA Install CTA (hidden once installed) */}
        {!isInstalled && (
          <Card
            interactive
            onClick={handleInstallClick}
            className="bg-primary-600/10 border border-primary-600/20 mt-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-600/15 flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5 text-[var(--color-primary-on-surface)]" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-[var(--color-primary-on-surface)]">
                  Instal Aplikasi
                </p>
                <p className="text-xs text-surface-600">
                  {isIOS
                    ? "Ketuk untuk panduan tambah ke Home Screen iOS"
                    : "Tambahkan ke layar utama untuk akses cepat & offline"}
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
