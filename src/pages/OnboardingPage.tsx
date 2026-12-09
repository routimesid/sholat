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
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings.store";
import { LocationSearch } from "@/components/location/LocationSearch";
import { useReverseGeocode } from "@/hooks/useReverseGeocode";
import type { CalculationMethod, ArabicFontSize, LocationData } from "@/types";

const LocationPicker = lazy(
  () => import("@/components/location/LocationPicker")
);

const CALC_OPTIONS: { value: CalculationMethod; label: string; desc: string }[] = [
  { value: "kemenag", label: "Kemenag RI", desc: "Rekomendasi untuk Indonesia" },
  { value: "mwl", label: "Muslim World League", desc: "Standar internasional" },
  { value: "isna", label: "ISNA", desc: "Amerika Utara" },
  { value: "makkah", label: "Umm al-Qura", desc: "Makkah / Saudi Arabia" },
];

const FONT_OPTIONS: { value: ArabicFontSize; label: string; size: string }[] = [
  { value: "sm", label: "Kecil", size: "text-sm" },
  { value: "base", label: "Sedang", size: "text-base" },
  { value: "lg", label: "Besar", size: "text-lg" },
  { value: "xl", label: "Sangat Besar", size: "text-xl" },
];

interface StepProps {
  onNext: () => void;
  onBack?: () => void;
}

function WelcomeStep({ onNext }: StepProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 flex-1">
      <div className="w-20 h-20 rounded-full bg-primary-600/15 flex items-center justify-center mb-6">
        <span className="text-4xl">🕌</span>
      </div>
      <h1 className="text-2xl font-bold text-surface-900 mb-2">
        Assalamu'alaikum
      </h1>
      <p className="text-surface-600 text-sm leading-relaxed mb-8 max-w-xs">
        Selamat datang di Tuntunan Ibadah Islam. Aplikasi pendamping ibadah
        harian Anda dengan panduan sholat, Al-Quran, dzikir, dan lainnya.
      </p>
      <button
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

  // Default: center of Indonesia
  const DEFAULT_LAT = -2.5;
  const DEFAULT_LNG = 118.0;

  const [lat, setLat] = useState(savedLocation?.latitude ?? DEFAULT_LAT);
  const [lng, setLng] = useState(savedLocation?.longitude ?? DEFAULT_LNG);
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

  const updateInfo = useCallback(
    async (latitude: number, longitude: number) => {
      setLat(latitude);
      setLng(longitude);
      const result = await reverseGeocode(latitude, longitude);
      if (result) setInfo(result);
    },
    [reverseGeocode]
  );

  const handleDetectGPS = useCallback(() => {
    if (!navigator.geolocation) return;
    setIsDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        await updateInfo(
          position.coords.latitude,
          position.coords.longitude
        );
        setIsDetecting(false);
      },
      () => setIsDetecting(false),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [updateInfo]);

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

  const hasLocation = !!info && (lat !== DEFAULT_LAT || lng !== DEFAULT_LNG);

  return (
    <div className="flex flex-col px-6 flex-1 min-h-0">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
          <MapPin className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-surface-900">Lokasi Anda</h2>
          <p className="text-xs text-surface-500">
            Untuk waktu sholat yang akurat
          </p>
        </div>
      </div>

      <div className="space-y-3 overflow-y-auto flex-1 pb-2 -mx-6 px-6">
        {/* Search */}
        <LocationSearch
          onSelect={(latitude, longitude) =>
            updateInfo(latitude, longitude)
          }
        />

        {/* Map */}
        <Suspense
          fallback={
            <div
              className="rounded-xl border border-surface-200 bg-surface-50 flex items-center justify-center text-xs text-surface-500"
              style={{ height: "38vh", minHeight: "220px" }}
            >
              Memuat peta...
            </div>
          }
        >
          <div style={{ height: "38vh", minHeight: "220px" }}>
            <LocationPicker
              latitude={lat}
              longitude={lng}
              onLocationSelect={(latitude, longitude) =>
                updateInfo(latitude, longitude)
              }
            />
          </div>
        </Suspense>

        {/* GPS button */}
        <button
          onClick={handleDetectGPS}
          disabled={isDetecting}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-surface-100 text-surface-700 text-sm font-medium hover:bg-surface-200 transition-colors disabled:opacity-50"
        >
          <LocateFixed className="w-4 h-4" />
          {isDetecting ? "Mendeteksi lokasi..." : "Deteksi Lokasi (GPS)"}
        </button>

        {/* Selected location info */}
        <Card>
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-primary-600 mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-surface-800">
                Lokasi Terpilih
              </p>
              {isGeocoding ? (
                <p className="text-xs text-surface-500 mt-1">
                  Memuat info lokasi...
                </p>
              ) : info ? (
                <>
                  <p className="text-sm text-surface-700 mt-1">
                    {info.district ? `${info.district}, ` : ""}
                    {info.city}
                  </p>
                  {info.province && (
                    <p className="text-xs text-surface-500">
                      {info.province}, {info.country}
                    </p>
                  )}
                  {hasLocation && (
                    <p className="inline-flex items-center gap-1 mt-1 text-[11px] text-green-600">
                      <Check className="w-3 h-3" />
                      Lokasi siap
                    </p>
                  )}
                </>
              ) : (
                <p className="text-xs text-surface-500 mt-1">
                  Tap di peta, cari lokasi, atau gunakan GPS
                </p>
              )}
              <p className="text-[10px] text-surface-400 mt-1 font-mono">
                {lat.toFixed(4)}, {lng.toFixed(4)}
              </p>
            </div>
          </div>
        </Card>

        <p className="text-[11px] text-surface-400 text-center pt-1">
          Anda bisa mengubah ini nanti di Pengaturan
        </p>
      </div>

      <div className="flex gap-3 pt-3">
        <button
          onClick={onBack}
          className="px-4 py-3 text-surface-600 text-sm font-medium"
        >
          <ChevronLeft className="w-4 h-4 inline mr-1" />
          Kembali
        </button>
        <button
          onClick={handleNext}
          disabled={!hasLocation}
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
    <div className="flex flex-col px-6 flex-1">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
          <Clock className="w-5 h-5 text-amber-600" />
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
            onClick={() => setMethod(opt.value)}
            className={cn(
              "w-full text-left px-4 py-3 rounded-xl border transition-colors",
              method === opt.value
                ? "border-primary-500 bg-primary-50"
                : "border-surface-200 hover:bg-surface-50"
            )}
          >
            <p className={cn("text-sm font-medium", method === opt.value ? "text-primary-700" : "text-surface-800")}>
              {opt.label}
            </p>
            <p className="text-xs text-surface-500">{opt.desc}</p>
          </button>
        ))}
      </div>

      <div className="mt-auto flex gap-3">
        <button onClick={onBack} className="px-4 py-3 text-surface-600 text-sm font-medium">
          <ChevronLeft className="w-4 h-4 inline mr-1" />Kembali
        </button>
        <button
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
    <div className="flex flex-col px-6 flex-1">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-surface-900">Ukuran Huruf Arab</h2>
          <p className="text-xs text-surface-500">Pilih ukuran yang nyaman dibaca</p>
        </div>
      </div>

      <Card className="mb-4 text-center">
        <p className={cn("font-arabic leading-relaxed", `text-${fontSize === "sm" ? "sm" : fontSize === "base" ? "base" : fontSize === "lg" ? "lg" : "xl"}`)}>
          بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
        </p>
        <p className="text-xs text-surface-500 mt-2 italic">Bismillahirrahmanirrahim</p>
      </Card>

      <div className="flex gap-2 mb-6">
        {FONT_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setFontSize(opt.value)}
            className={cn(
              "flex-1 py-2.5 rounded-xl border text-sm font-medium transition-colors",
              fontSize === opt.value
                ? "border-primary-500 bg-primary-50 text-primary-700"
                : "border-surface-200 text-surface-600 hover:bg-surface-50"
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="mt-auto flex gap-3">
        <button onClick={onBack} className="px-4 py-3 text-surface-600 text-sm font-medium">
          <ChevronLeft className="w-4 h-4 inline mr-1" />Kembali
        </button>
        <button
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
  const setEnabled = useSettingsStore((s) => s.setNotificationsEnabled);

  const handleEnable = async () => {
    if ("Notification" in window) {
      const perm = await Notification.requestPermission();
      setEnabled(perm === "granted");
    }
  };

  return (
    <div className="flex flex-col px-6 flex-1">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
          <Bell className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-surface-900">Notifikasi</h2>
          <p className="text-xs text-surface-500">Pengingat waktu sholat</p>
        </div>
      </div>

      <Card className="text-center py-6 mb-6">
        <Bell className={cn("w-10 h-10 mx-auto mb-3", enabled ? "text-green-500" : "text-surface-300")} />
        {enabled ? (
          <>
            <p className="font-medium text-green-700">Notifikasi Aktif</p>
            <p className="text-xs text-surface-500 mt-1">Anda akan menerima pengingat sholat</p>
          </>
        ) : (
          <>
            <p className="text-sm text-surface-600 mb-3">
              Aktifkan notifikasi agar tidak terlewat waktu sholat
            </p>
            <button
              onClick={handleEnable}
              className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
            >
              Aktifkan Notifikasi
            </button>
          </>
        )}
      </Card>

      <div className="mt-auto flex gap-3">
        <button onClick={onBack} className="px-4 py-3 text-surface-600 text-sm font-medium">
          <ChevronLeft className="w-4 h-4 inline mr-1" />Kembali
        </button>
        <button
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
    <LocationStep key="location" onNext={() => setStep(2)} onBack={() => setStep(0)} />,
    <MethodStep key="method" onNext={() => setStep(3)} onBack={() => setStep(1)} />,
    <FontStep key="font" onNext={() => setStep(4)} onBack={() => setStep(2)} />,
    <NotificationStep key="notif" onNext={finish} onBack={() => setStep(3)} />,
  ];

  return (
    <div className="fixed inset-0 bg-elevated z-[100] flex flex-col">
      {/* Progress dots */}
      <div className="flex justify-center gap-2 pt-6 pb-4 safe-top">
        {STEPS.map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-2 rounded-full transition-all",
              i === step
                ? "w-6 bg-primary-600"
                : i < step
                ? "w-2 bg-primary-300"
                : "w-2 bg-surface-200"
            )}
          />
        ))}
      </div>

      {STEPS[step]}
    </div>
  );
}
