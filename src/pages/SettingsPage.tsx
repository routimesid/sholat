import {
  Sun,
  Moon,
  Monitor,
  BookOpen,
  Languages,
  Bell,
  MapPin,
  ChevronRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings.store";
import { useNotification } from "@/hooks/useNotification";
import type {
  ThemeMode,
  CalculationMethod,
  ArabicFontSize,
} from "@/types";

const THEME_OPTIONS: { value: ThemeMode; label: string; icon: React.ElementType }[] = [
  { value: "light", label: "Terang", icon: Sun },
  { value: "dark", label: "Gelap", icon: Moon },
  { value: "system", label: "Sistem", icon: Monitor },
];

const CALC_METHOD_OPTIONS: { value: CalculationMethod; label: string }[] = [
  { value: "kemenag", label: "Kemenag RI" },
  { value: "mwl", label: "Muslim World League" },
  { value: "isna", label: "ISNA (Amerika Utara)" },
  { value: "egypt", label: "Egyptian Authority" },
  { value: "makkah", label: "Umm al-Qura (Makkah)" },
  { value: "karachi", label: "University of Karachi" },
];

const FONT_SIZE_OPTIONS: { value: ArabicFontSize; label: string; sample: string }[] = [
  { value: "sm", label: "Kecil", sample: "بسم" },
  { value: "base", label: "Sedang", sample: "بسم" },
  { value: "lg", label: "Besar", sample: "بسم" },
  { value: "xl", label: "Sangat Besar", sample: "بسم" },
];

export default function SettingsPage() {
  const navigate = useNavigate();
  const {
    theme,
    calculationMethod,
    arabicFontSize,
    showLatin,
    showTranslation,
    notificationsEnabled,
    location,
    setTheme,
    setCalculationMethod,
    setArabicFontSize,
    setShowLatin,
    setShowTranslation,
    setNotificationsEnabled,
    ramadanMode,
    setRamadanMode,
  } = useSettingsStore();

  const { permission, requestPermission } = useNotification();

  const handleNotificationToggle = async () => {
    if (!notificationsEnabled && permission !== "granted") {
      await requestPermission();
    } else {
      setNotificationsEnabled(!notificationsEnabled);
    }
  };

  return (
    <div className="animate-fade-in">
      <AppBar variant="detail" title="Pengaturan" showBack />

      <div className="px-4 py-4 space-y-5">
        {/* Theme */}
        <section>
          <h3 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2 px-1">
            Tampilan
          </h3>
          <Card>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-surface-800 mb-2">
                  Tema
                </p>
                <div className="flex gap-2">
                  {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      onClick={() => setTheme(value)}
                      className={cn(
                        "flex-1 flex flex-col items-center gap-1.5 py-2.5 rounded-xl text-xs font-medium transition-all",
                        theme === value
                          ? "bg-primary-600/15 text-[var(--color-primary-on-surface)] ring-2 ring-primary-500/40"
                          : "bg-surface-50 text-surface-600 hover:bg-surface-100"
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* Arabic Font Size */}
        <section>
          <h3 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2 px-1">
            Teks Arab
          </h3>
          <Card>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-surface-800 mb-2">
                  Ukuran Font Arab
                </p>
                <div className="flex gap-2">
                  {FONT_SIZE_OPTIONS.map(({ value, label, sample }) => (
                    <button
                      key={value}
                      onClick={() => setArabicFontSize(value)}
                      className={cn(
                        "flex-1 flex flex-col items-center gap-1 py-2 rounded-xl text-xs font-medium transition-all",
                        arabicFontSize === value
                          ? "bg-primary-600/15 text-[var(--color-primary-on-surface)] ring-2 ring-primary-500/40"
                          : "bg-surface-50 text-surface-600 hover:bg-surface-100"
                      )}
                    >
                      <span className="font-arabic text-base">{sample}</span>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  <Languages className="w-4 h-4 text-surface-500" />
                  <span className="text-sm text-surface-800">
                    Tampilkan Latin
                  </span>
                </div>
                <button
                  onClick={() => setShowLatin(!showLatin)}
                  className={cn(
                    "w-10 h-6 rounded-full transition-colors relative",
                    showLatin ? "bg-primary-600" : "bg-surface-300"
                  )}
                >
                  <div
                    className={cn(
                      "absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform",
                      showLatin ? "translate-x-4.5" : "translate-x-0.5"
                    )}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-surface-500" />
                  <span className="text-sm text-surface-800">
                    Tampilkan Terjemahan
                  </span>
                </div>
                <button
                  onClick={() => setShowTranslation(!showTranslation)}
                  className={cn(
                    "w-10 h-6 rounded-full transition-colors relative",
                    showTranslation ? "bg-primary-600" : "bg-surface-300"
                  )}
                >
                  <div
                    className={cn(
                      "absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform",
                      showTranslation ? "translate-x-4.5" : "translate-x-0.5"
                    )}
                  />
                </button>
              </div>
            </div>
          </Card>
        </section>

        {/* Prayer calculation method */}
        <section>
          <h3 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2 px-1">
            Waktu Sholat
          </h3>
          <Card>
            <p className="text-sm font-medium text-surface-800 mb-2">
              Metode Perhitungan
            </p>
            <div className="space-y-1">
              {CALC_METHOD_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setCalculationMethod(value)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors",
                    calculationMethod === value
                      ? "bg-primary-600/10 text-[var(--color-primary-on-surface)] font-medium"
                      : "text-surface-700 hover:bg-surface-50"
                  )}
                >
                  {label}
                  {calculationMethod === value && (
                    <div className="w-2 h-2 rounded-full bg-primary-600" />
                  )}
                </button>
              ))}
            </div>
          </Card>
        </section>

        {/* Notifications */}
        <section>
          <h3 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2 px-1">
            Notifikasi
          </h3>
          <Card>
            <div className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-surface-500" />
                <div>
                  <span className="text-sm text-surface-800 block">
                    Pengingat Sholat
                  </span>
                  {permission === "denied" && (
                    <span className="text-[10px] text-red-500">
                      Izin notifikasi ditolak di browser
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={handleNotificationToggle}
                className={cn(
                  "w-10 h-6 rounded-full transition-colors relative",
                  notificationsEnabled ? "bg-primary-600" : "bg-surface-300"
                )}
              >
                <div
                  className={cn(
                    "absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform",
                    notificationsEnabled
                      ? "translate-x-4.5"
                      : "translate-x-0.5"
                  )}
                />
              </button>
            </div>
          </Card>
        </section>

        {/* Ramadan Mode */}
        <section>
          <h3 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2 px-1">
            Ramadan
          </h3>
          <Card>
            <p className="text-sm font-medium text-surface-800 mb-2">
              Mode Ramadan
            </p>
            <div className="flex gap-2">
              {([
                { value: "auto" as const, label: "Otomatis" },
                { value: "on" as const, label: "Aktif" },
                { value: "off" as const, label: "Nonaktif" },
              ]).map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setRamadanMode(value)}
                  className={cn(
                    "flex-1 py-2 rounded-xl text-xs font-medium transition-all",
                    ramadanMode === value
                      ? "bg-amber-600/15 text-amber-700 ring-2 ring-amber-500/40"
                      : "bg-surface-50 text-surface-600 hover:bg-surface-100"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-surface-400 mt-2">
              Otomatis: aktif saat bulan Ramadan berdasarkan kalender Hijriah
            </p>
          </Card>
        </section>

        {/* Location */}
        <section>
          <h3 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2 px-1">
            Lokasi
          </h3>
          <Card>
            <button
              onClick={() => navigate("/pengaturan/lokasi")}
              className="w-full flex items-center gap-2"
            >
              <MapPin className="w-4 h-4 text-surface-500 flex-shrink-0" />
              <div className="flex-1 text-left">
                <p className="text-sm font-medium text-surface-800">
                  {location
                    ? location.district
                      ? `${location.district}, ${location.city}`
                      : location.city ?? "Lokasi terdeteksi"
                    : "Belum diatur"}
                </p>
                <p className="text-xs text-surface-400">
                  {location
                    ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
                    : "Tap untuk atur lokasi"}
                </p>
              </div>
              <div className="flex items-center gap-1 text-primary-600">
                <span className="text-xs font-medium">Ubah</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </button>
          </Card>
        </section>

        {/* App info */}
        <section className="text-center py-4">
          <p className="text-xs text-surface-400">
            Tuntunan Ibadah Islam v1.0.0
          </p>
          <p className="text-[10px] text-surface-300 mt-1">
            Dibuat dengan ♥ untuk umat Islam
          </p>
        </section>
      </div>
    </div>
  );
}
