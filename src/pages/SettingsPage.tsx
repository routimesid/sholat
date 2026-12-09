import {
  Sun,
  Moon,
  Monitor,
  BookOpen,
  Languages,
  Bell,
  MapPin,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/toast-context";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings.store";
import {
  usePrayerAlarmStore,
  type FardhPrayer,
} from "@/stores/prayer-alarm.store";
import { useNotification } from "@/hooks/useNotification";
import type {
  ThemeMode,
  CalculationMethod,
  ArabicFontSize,
} from "@/types";

const THEME_OPTIONS: {
  value: ThemeMode;
  label: string;
  icon: React.ElementType;
}[] = [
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

const FONT_SIZE_OPTIONS: {
  value: ArabicFontSize;
  label: string;
  sample: string;
}[] = [
  { value: "sm", label: "Kecil", sample: "بسم" },
  { value: "base", label: "Sedang", sample: "بسم" },
  { value: "lg", label: "Besar", sample: "بسم" },
  { value: "xl", label: "Sangat Besar", sample: "بسم" },
  { value: "2xl", label: "Ekstra", sample: "بسم" },
];

const ALARM_PRAYERS: { key: FardhPrayer; label: string }[] = [
  { key: "fajr", label: "Subuh" },
  { key: "dhuhr", label: "Dzuhur" },
  { key: "asr", label: "Ashar" },
  { key: "maghrib", label: "Maghrib" },
  { key: "isha", label: "Isya" },
];

const OFFSET_OPTIONS = [0, 5, 10, 15, 30] as const;

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        "w-11 h-6 rounded-full transition-colors relative shrink-0",
        checked ? "bg-primary-600" : "bg-surface-300"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "block absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform",
          checked ? "translate-x-5.5" : "translate-x-0.5"
        )}
      />
    </button>
  );
}

export default function SettingsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [confirmReset, setConfirmReset] = useState(false);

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
    reset,
  } = useSettingsStore();

  const {
    enabled: alarmEnabled,
    offsetMinutes,
    setEnabled: setAlarmEnabled,
    setOffset,
  } = usePrayerAlarmStore();

  const { isSupported, permission, requestPermission } = useNotification();

  const handleNotificationToggle = async () => {
    if (!isSupported) {
      toast.show("Browser ini tidak mendukung notifikasi.", "info");
      return;
    }
    if (!notificationsEnabled && permission !== "granted") {
      const res = await requestPermission();
      if (res === "denied") {
        toast.show("Izin notifikasi ditolak di pengaturan browser.", "error");
      }
    } else {
      setNotificationsEnabled(!notificationsEnabled);
    }
  };

  const handleResetSettings = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    const savedLoc = location;
    reset();
    // Preserve onboarding state & location so user isn't kicked back into setup
    useSettingsStore.getState().setHasCompletedOnboarding(true);
    if (savedLoc) useSettingsStore.getState().setLocation(savedLoc);
    setConfirmReset(false);
    toast.show("Pengaturan dikembalikan ke bawaan", "info");
  };

  return (
    <div className="animate-fade-in">
      <AppBar variant="detail" title="Pengaturan" showBack />

      <div className="px-4 py-4 space-y-5">
        {/* Theme */}
        <section>
          <h2 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2 px-1">
            Tampilan
          </h2>
          <Card>
            <p className="text-sm font-medium text-surface-800 mb-2">Tema</p>
            <div className="flex gap-2">
              {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTheme(value)}
                  aria-pressed={theme === value}
                  className={cn(
                    "flex-1 flex flex-col items-center gap-1.5 py-2.5 rounded-xl text-xs font-medium transition-all",
                    theme === value
                      ? "bg-primary-600/15 text-[var(--color-primary-on-surface)] ring-2 ring-primary-600/40"
                      : "bg-surface-100 text-surface-600 hover:bg-surface-200"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
          </Card>
        </section>

        {/* Arabic Font Size */}
        <section>
          <h2 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2 px-1">
            Teks Arab
          </h2>
          <Card>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-surface-800 mb-2">
                  Ukuran Font Arab
                </p>
                <div className="grid grid-cols-5 gap-1.5">
                  {FONT_SIZE_OPTIONS.map(({ value, label, sample }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setArabicFontSize(value)}
                      aria-pressed={arabicFontSize === value}
                      className={cn(
                        "flex flex-col items-center gap-1 py-2 px-1 rounded-xl text-[11px] font-medium transition-all",
                        arabicFontSize === value
                          ? "bg-primary-600/15 text-[var(--color-primary-on-surface)] ring-2 ring-primary-600/40"
                          : "bg-surface-100 text-surface-600 hover:bg-surface-200"
                      )}
                    >
                      <span className="font-arabic text-base">{sample}</span>
                      <span className="truncate max-w-full">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  <Languages className="w-4 h-4 text-surface-500" />
                  <span className="text-sm text-surface-800">
                    Tampilkan Latin
                  </span>
                </div>
                <ToggleSwitch
                  checked={showLatin}
                  onChange={() => setShowLatin(!showLatin)}
                  label="Tampilkan transliterasi Latin"
                />
              </div>

              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-surface-500" />
                  <span className="text-sm text-surface-800">
                    Tampilkan Terjemahan
                  </span>
                </div>
                <ToggleSwitch
                  checked={showTranslation}
                  onChange={() => setShowTranslation(!showTranslation)}
                  label="Tampilkan terjemahan Bahasa Indonesia"
                />
              </div>
            </div>
          </Card>
        </section>

        {/* Prayer calculation method */}
        <section>
          <h2 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2 px-1">
            Waktu Sholat
          </h2>
          <Card>
            <p className="text-sm font-medium text-surface-800 mb-2">
              Metode Perhitungan
            </p>
            <div className="space-y-1">
              {CALC_METHOD_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setCalculationMethod(value)}
                  aria-pressed={calculationMethod === value}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors",
                    calculationMethod === value
                      ? "bg-primary-600/15 text-[var(--color-primary-on-surface)] font-medium"
                      : "text-surface-700 hover:bg-surface-100"
                  )}
                >
                  {label}
                  {calculationMethod === value && (
                    <div className="w-2.5 h-2.5 rounded-full bg-primary-600" />
                  )}
                </button>
              ))}
            </div>
          </Card>
        </section>

        {/* Notifications & Prayer Alarms */}
        <section>
          <h2 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2 px-1">
            Notifikasi &amp; Pengingat Sholat
          </h2>
          <Card className="space-y-4">
            <div className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-surface-500 shrink-0" />
                <div>
                  <span className="text-sm text-surface-800 block">
                    Pengingat Sholat
                  </span>
                  {permission === "denied" && (
                    <span className="text-xs text-red-600 dark:text-red-400">
                      Izin notifikasi ditolak di browser
                    </span>
                  )}
                  {!isSupported && (
                    <span className="text-xs text-surface-500">
                      Tidak didukung di browser ini
                    </span>
                  )}
                </div>
              </div>
              <ToggleSwitch
                checked={notificationsEnabled}
                onChange={handleNotificationToggle}
                label="Aktifkan pengingat waktu sholat"
              />
            </div>

            {notificationsEnabled && (
              <>
                <div className="border-t border-surface-200 pt-3">
                  <p className="text-xs font-medium text-surface-600 mb-2">
                    Ingatkan sebelum waktu sholat
                  </p>
                  <div className="flex gap-1.5 flex-wrap">
                    {OFFSET_OPTIONS.map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setOffset(mins)}
                        aria-pressed={offsetMinutes === mins}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                          offsetMinutes === mins
                            ? "bg-primary-600 text-white"
                            : "bg-surface-100 text-surface-700 hover:bg-surface-200"
                        )}
                      >
                        {mins === 0 ? "Tepat waktu" : `${mins} mnt`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-surface-200 pt-3 space-y-2">
                  <p className="text-xs font-medium text-surface-600">
                    Waktu yang diingatkan
                  </p>
                  {ALARM_PRAYERS.map(({ key, label }) => (
                    <div
                      key={key}
                      className="flex items-center justify-between py-1"
                    >
                      <span className="text-sm text-surface-800">{label}</span>
                      <ToggleSwitch
                        checked={alarmEnabled[key]}
                        onChange={() => setAlarmEnabled(key, !alarmEnabled[key])}
                        label={`Pengingat sholat ${label}`}
                      />
                    </div>
                  ))}
                </div>

                <p className="text-[11px] text-surface-500 leading-relaxed border-t border-surface-200 pt-2">
                  Catatan: Pengingat berbasis browser bekerja saat aplikasi atau
                  tab sedang terbuka.
                </p>
              </>
            )}
          </Card>
        </section>

        {/* Ramadan Mode */}
        <section>
          <h2 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2 px-1">
            Ramadan
          </h2>
          <Card>
            <p className="text-sm font-medium text-surface-800 mb-2">
              Mode Ramadan
            </p>
            <div className="flex gap-2">
              {(
                [
                  { value: "auto" as const, label: "Otomatis" },
                  { value: "on" as const, label: "Aktif" },
                  { value: "off" as const, label: "Nonaktif" },
                ] as const
              ).map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRamadanMode(value)}
                  aria-pressed={ramadanMode === value}
                  className={cn(
                    "flex-1 py-2 rounded-xl text-xs font-medium transition-all",
                    ramadanMode === value
                      ? "bg-accent-500/15 text-[var(--color-accent-on-surface)] ring-2 ring-accent-600/40"
                      : "bg-surface-100 text-surface-600 hover:bg-surface-200"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="text-xs text-surface-500 mt-2">
              Otomatis: aktif saat bulan Ramadan berdasarkan kalender Hijriah
              Umm al-Qura.
            </p>
          </Card>
        </section>

        {/* Location */}
        <section>
          <h2 className="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2 px-1">
            Lokasi
          </h2>
          <Card interactive onClick={() => navigate("/pengaturan/lokasi")}>
            <div className="w-full flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-surface-500 shrink-0" />
              <div className="flex-1 text-left min-w-0">
                <p className="text-sm font-medium text-surface-900 truncate">
                  {location
                    ? location.district
                      ? `${location.district}, ${location.city}`
                      : location.city ?? "Lokasi terdeteksi"
                    : "Belum diatur"}
                </p>
                <p className="text-xs text-surface-500">
                  {location
                    ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
                    : "Ketuk untuk atur lokasi"}
                </p>
              </div>
              <div className="flex items-center gap-1 text-[var(--color-primary-on-surface)] shrink-0">
                <span className="text-xs font-medium">Ubah</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </Card>
        </section>

        {/* Reset settings */}
        <section>
          <button
            type="button"
            onClick={handleResetSettings}
            onBlur={() => setConfirmReset(false)}
            className={cn(
              "w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-medium transition-colors",
              confirmReset
                ? "bg-red-700 text-white"
                : "bg-surface-100 text-surface-600 hover:bg-surface-200"
            )}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {confirmReset
              ? "Ketuk sekali lagi untuk konfirmasi reset"
              : "Reset Pengaturan ke Bawaan"}
          </button>
        </section>

        {/* App info */}
        <section className="text-center py-4">
          <p className="text-xs text-surface-500">
            Tuntunan Ibadah Islam v1.0.0
          </p>
          <p className="text-xs text-surface-400 mt-1">
            Dibuat dengan ♥ untuk umat Islam
          </p>
        </section>
      </div>
    </div>
  );
}
