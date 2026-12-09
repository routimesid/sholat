import { useState, useCallback, lazy, Suspense } from "react";
import {
  MapPin,
  Clock,
  Bell,
  BookOpen,
  ChevronRight,
  ChevronLeft,
  Check,
  LocateFixed,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ArabicText } from "@/components/ui/ArabicText";
import { useToast } from "@/components/ui/toast-context";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings.store";
import { LocationSearch } from "@/components/location/LocationSearch";
import {
  useReverseGeocode,
  type LocationSearchResult,
} from "@/hooks/useReverseGeocode";
import { useNotification } from "@/hooks/useNotification";
import type { CalculationMethod, ArabicFontSize, LocationData } from "@/types";

const LocationPicker = lazy(
  () => import("@/components/location/LocationPicker")
);

const CALC_OPTIONS: {
  value: CalculationMethod;
  label: string;
  desc: string;
}[] = [
  { value: "kemenag", label: "Kemenag RI", desc: "Rekomendasi untuk Indonesia" },
  { value: "mwl", label: "Muslim World League", desc: "Standar internasional" },
  { value: "isna", label: "ISNA", desc: "Amerika Utara" },
  { value: "makkah", label: "Umm al-Qura", desc: "Makkah / Saudi Arabia" },
];

const FONT_OPTIONS: { value: ArabicFontSize; label: string }[] = [
  { value: "sm", label: "Kecil" },
  { value: "base", label: "Sedang" },
  { value: "lg", label: "Besar" },
  { value: "xl", label: "Sangat Besar" },
];

interface StepProps {
  onNext: () => void;
  onBack?: () => void;
}

function WelcomeStep({ onNext }: StepProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 flex-1 max-w-lg mx-auto w-full">
      <div className="w-20 h-20 rounded-full bg-primary-600/15 flex items-center justify-center mb-6">
        <span className="text-4xl" aria-hidden="true">
          🕌
        </span>
      </div>
      <h1 className="text-2xl font-bold text-surface-900 mb-2">
        Assalamu&apos;alaikum
      </h1>
      <p className="text-surface-600 text-sm leading-relaxed mb-8 max-w-xs">
        Selamat datang di Tuntunan Ibadah Islam. Aplikasi pendamping ibadah
        harian Anda dengan panduan sholat, Al-Quran, dzikir, dan lainnya.
      </p>
      <button
        type="button"
        onClick={onNext}
        className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors"
      >
        Mulai <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

function LocationStep({ onNext, onBack }: StepProps) {
  const savedLocation = useSettingsStore((s) => s.location);
  const setLocation = useSettingsStore((s) => s.setLocation);
  const { reverseGeocode, isLoading: isGeocoding } = useReverseGeocode();
  const toast = useToast();

  // Default: Jakarta (more practical fallback if user skips or picks map)
  const DEFAULT_LAT = -6.2088;
  const DEFAULT_LNG = 106.8456;

  const [lat, setLat] = useState(savedLocation?.latitude ?? DEFAULT_LAT);
  const [lng, setLng] = useState(savedLocation?.longitude ?? DEFAULT_LNG);
  const [hasPicked, setHasPicked] = useState(!!savedLocation);
  const [info, setInfo] = useState<{
    city: string;
    district?: string;
    province?: string;
    country: string;
    displayName: string;
  } | null>(
    savedLocation
      ? {
          city: savedLocation.city ?? "Lokasi tersimpan",
          district: savedLocation.district,
          province: savedLocation.province,
          country: savedLocation.country ?? "",
          displayName: savedLocation.displayName ?? "",
        }
      : null
  );
  const [isDetecting, setIsDetecting] = useState(false);

  const updateFromCoords = useCallback(
    async (latitude: number, longitude: number) => {
      setLat(latitude);
      setLng(longitude);
      setHasPicked(true);
      setInfo(null);
      const result = await reverseGeocode(latitude, longitude);
      if (result) {
        setInfo(result);
      } else {
        setInfo({
          city: `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`,
          country: "",
          displayName: "",
        });
      }
    },
    [reverseGeocode]
  );

  const handleSearchSelect = useCallback((result: LocationSearchResult) => {
    setLat(result.lat);
    setLng(result.lon);
    setHasPicked(true);
    setInfo({
      city: result.city ?? result.displayName.split(",")[0],
      district: result.district,
      province: result.province,
      country: result.country ?? "",
      displayName: result.displayName,
    });
  }, []);

  const handleDetectGPS = useCallback(() => {
    if (!navigator.geolocation) {
      toast.show("Browser ini tidak mendukung GPS.", "error");
      return;
    }
    setIsDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        await updateFromCoords(
          position.coords.latitude,
          position.coords.longitude
        );
        setIsDetecting(false);
      },
      (err) => {
        setIsDetecting(false);
        const msg =
          err.code === 1
            ? "Izin lokasi ditolak. Pilih lokasi di peta atau pencarian."
            : "Gagal mendeteksi lokasi GPS.";
        toast.show(msg, "error");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [updateFromCoords, toast]);

  const handleNext = () => {
    const loc: LocationData = {
      latitude: lat,
      longitude: lng,
      city: info?.city,
      district: info?.district,
      province: info?.province,
      country: info?.country,
      displayName: info?.displayName,
    };
    setLocation(loc);
    onNext();
  };

  return (
    <div className="flex flex-col px-6 flex-1 min-h-0 max-w-lg mx-auto w-full pb-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-600/15 flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5 text-blue-700 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-surface-900">Lokasi Anda</h2>
            <p className="text-xs text-surface-500">
              Untuk waktu sholat yang akurat
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onNext}
          className="text-xs font-medium text-surface-500 hover:text-surface-800 px-2 py-1"
        >
          Lewati
        </button>
      </div>

      <div className="space-y-3 overflow-y-auto flex-1 pb-2 -mx-6 px-6">
        <LocationSearch onSelect={handleSearchSelect} />

        <Suspense
          fallback={
            <div
              className="rounded-xl border border-surface-200 bg-surface-100 flex items-center justify-center text-xs text-surface-500"
              style={{ height: "34vh", minHeight: "200px" }}
            >
              Memuat peta...
            </div>
          }
        >
          <LocationPicker
            latitude={lat}
            longitude={lng}
            onLocationSelect={updateFromCoords}
            height="34vh"
            minHeight="200px"
          />
        </Suspense>

        <button
          type="button"
          onClick={handleDetectGPS}
          disabled={isDetecting}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-surface-100 text-surface-700 text-sm font-medium hover:bg-surface-200 transition-colors disabled:opacity-50"
        >
          <LocateFixed className="w-4 h-4" />
          {isDetecting ? "Mendeteksi lokasi..." : "Deteksi Lokasi (GPS)"}
        </button>

        <Card>
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[var(--color-primary-on-surface)] mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-surface-800">
                Lokasi Terpilih
              </p>
              {isGeocoding ? (
                <p className="text-xs text-surface-500 mt-1">
                  Memuat info lokasi...
                </p>
              ) : hasPicked && info ? (
                <>
                  <p className="text-sm text-surface-700 mt-1">
                    {info.district ? `${info.district}, ` : ""}
                    {info.city}
                  </p>
                  {info.province && (
                    <p className="text-xs text-surface-500">
                      {info.province}
                      {info.country ? `, ${info.country}` : ""}
                    </p>
                  )}
                  <p className="inline-flex items-center gap-1 mt-1 text-xs text-[var(--color-primary-on-surface)] font-medium">
                    <Check className="w-3.5 h-3.5" />
                    Lokasi siap
                  </p>
                </>
              ) : (
                <p className="text-xs text-surface-500 mt-1">
                  Ketuk di peta, cari kota, atau gunakan GPS
                </p>
              )}
              <p className="text-[11px] text-surface-400 mt-1 font-mono">
                {lat.toFixed(4)}, {lng.toFixed(4)}
              </p>
            </div>
          </div>
        </Card>

        <p className="text-xs text-surface-500 text-center pt-1">
          Anda bisa mengubah lokasi kapan saja di Pengaturan
        </p>
      </div>

      <div className="flex gap-3 pt-3">
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-3 text-surface-600 text-sm font-medium hover:bg-surface-100 rounded-xl transition-colors"
        >
          <ChevronLeft className="w-4 h-4 inline mr-1" />
          Kembali
        </button>
        <button
          type="button"
          onClick={handleNext}
          disabled={!hasPicked}
          className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          Lanjut
        </button>
      </div>
    </div>
  );
}

function MethodStep({ onNext, onBack }: StepProps) {
  const method = useSettingsStore((s) => s.calculationMethod);
  const setMethod = useSettingsStore((s) => s.setCalculationMethod);

  return (
    <div className="flex flex-col px-6 flex-1 max-w-lg mx-auto w-full pb-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-accent-500/15 flex items-center justify-center shrink-0">
          <Clock className="w-5 h-5 text-[var(--color-accent-on-surface)]" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-surface-900">Metode Hitung</h2>
          <p className="text-xs text-surface-500">Penentuan waktu sholat</p>
        </div>
      </div>

      <div className="space-y-2 mb-6">
        {CALC_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setMethod(opt.value)}
            aria-pressed={method === opt.value}
            className={cn(
              "w-full text-left px-4 py-3 rounded-xl border transition-colors",
              method === opt.value
                ? "border-primary-600 bg-primary-600/15"
                : "border-surface-200 hover:bg-surface-100"
            )}
          >
            <p
              className={cn(
                "text-sm font-medium",
                method === opt.value
                  ? "text-[var(--color-primary-on-surface)]"
                  : "text-surface-800"
              )}
            >
              {opt.label}
            </p>
            <p className="text-xs text-surface-500">{opt.desc}</p>
          </button>
        ))}
      </div>

      <div className="mt-auto flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-3 text-surface-600 text-sm font-medium hover:bg-surface-100 rounded-xl transition-colors"
        >
          <ChevronLeft className="w-4 h-4 inline mr-1" />
          Kembali
        </button>
        <button
          type="button"
          onClick={onNext}
          className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors"
        >
          Lanjut
        </button>
      </div>
    </div>
  );
}

function FontStep({ onNext, onBack }: StepProps) {
  const fontSize = useSettingsStore((s) => s.arabicFontSize);
  const setFontSize = useSettingsStore((s) => s.setArabicFontSize);

  return (
    <div className="flex flex-col px-6 flex-1 max-w-lg mx-auto w-full pb-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-purple-600/15 flex items-center justify-center shrink-0">
          <BookOpen className="w-5 h-5 text-purple-700 dark:text-purple-400" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-surface-900">
            Ukuran Huruf Arab
          </h2>
          <p className="text-xs text-surface-500">
            Pilih ukuran yang nyaman dibaca
          </p>
        </div>
      </div>

      <Card className="mb-4 text-center">
        <ArabicText
          text="بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ"
          size={fontSize}
          className="text-center text-surface-900 py-1"
        />
        <p className="text-xs text-surface-500 mt-2 italic">
          Bismillahirrahmanirrahim
        </p>
      </Card>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
        {FONT_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setFontSize(opt.value)}
            aria-pressed={fontSize === opt.value}
            className={cn(
              "py-2.5 px-2 rounded-xl border text-xs font-medium transition-colors",
              fontSize === opt.value
                ? "border-primary-600 bg-primary-600/15 text-[var(--color-primary-on-surface)]"
                : "border-surface-200 text-surface-600 hover:bg-surface-100"
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="mt-auto flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-3 text-surface-600 text-sm font-medium hover:bg-surface-100 rounded-xl transition-colors"
        >
          <ChevronLeft className="w-4 h-4 inline mr-1" />
          Kembali
        </button>
        <button
          type="button"
          onClick={onNext}
          className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors"
        >
          Lanjut
        </button>
      </div>
    </div>
  );
}

function NotificationStep({ onNext, onBack }: StepProps) {
  const enabled = useSettingsStore((s) => s.notificationsEnabled);
  const { isSupported, permission, requestPermission } = useNotification();
  const toast = useToast();

  const handleEnable = async () => {
    if (!isSupported) {
      toast.show("Browser ini tidak mendukung notifikasi.", "info");
      return;
    }
    const res = await requestPermission();
    if (res === "denied") {
      toast.show(
        "Izin notifikasi ditolak. Anda bisa mengaktifkannya lewat pengaturan browser.",
        "info"
      );
    }
  };

  return (
    <div className="flex flex-col px-6 flex-1 max-w-lg mx-auto w-full pb-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-primary-600/15 flex items-center justify-center shrink-0">
          <Bell className="w-5 h-5 text-[var(--color-primary-on-surface)]" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-surface-900">Notifikasi</h2>
          <p className="text-xs text-surface-500">Pengingat waktu sholat</p>
        </div>
      </div>

      <Card className="text-center py-6 mb-6">
        <Bell
          className={cn(
            "w-10 h-10 mx-auto mb-3",
            enabled
              ? "text-[var(--color-primary-on-surface)]"
              : "text-surface-400"
          )}
        />
        {enabled ? (
          <>
            <p className="font-medium text-[var(--color-primary-on-surface)]">
              Notifikasi Aktif
            </p>
            <p className="text-xs text-surface-500 mt-1">
              Anda akan menerima pengingat sholat saat aplikasi aktif
            </p>
          </>
        ) : !isSupported ? (
          <p className="text-sm text-surface-600">
            Notifikasi tidak didukung di browser ini. Anda tetap dapat
            menggunakan semua fitur aplikasi.
          </p>
        ) : (
          <>
            <p className="text-sm text-surface-600 mb-3">
              Aktifkan notifikasi agar tidak terlewat waktu sholat
            </p>
            {permission === "denied" ? (
              <p className="text-xs text-red-600 dark:text-red-400">
                Izin notifikasi diblokir di pengaturan browser Anda.
              </p>
            ) : (
              <button
                type="button"
                onClick={handleEnable}
                className="px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors"
              >
                Aktifkan Notifikasi
              </button>
            )}
          </>
        )}
      </Card>

      <div className="mt-auto flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-3 text-surface-600 text-sm font-medium hover:bg-surface-100 rounded-xl transition-colors"
        >
          <ChevronLeft className="w-4 h-4 inline mr-1" />
          Kembali
        </button>
        <button
          type="button"
          onClick={onNext}
          className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors"
        >
          Selesai
        </button>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const setDone = useSettingsStore((s) => s.setHasCompletedOnboarding);

  const finish = () => setDone(true);

  const STEPS = [
    <WelcomeStep key="welcome" onNext={() => setStep(1)} />,
    <LocationStep
      key="location"
      onNext={() => setStep(2)}
      onBack={() => setStep(0)}
    />,
    <MethodStep
      key="method"
      onNext={() => setStep(3)}
      onBack={() => setStep(1)}
    />,
    <FontStep
      key="font"
      onNext={() => setStep(4)}
      onBack={() => setStep(2)}
    />,
    <NotificationStep key="notif" onNext={finish} onBack={() => setStep(3)} />,
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan awal aplikasi"
      className="fixed inset-0 bg-elevated z-[100] flex flex-col"
    >
      <div className="flex justify-center gap-2 pt-6 pb-4 safe-top">
        {STEPS.map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-2 rounded-full transition-all",
              i === step
                ? "w-6 bg-primary-600"
                : i < step
                  ? "w-2 bg-primary-400"
                  : "w-2 bg-surface-200"
            )}
          />
        ))}
      </div>

      {STEPS[step]}
    </div>
  );
}
