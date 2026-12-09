import { useState, lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { Navigation, Locate, Box, Map as MapIcon, MapPin } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ErrorState } from "@/components/ui/ErrorState";
import { cn } from "@/lib/utils";
import { usePrayerTimes } from "@/hooks/usePrayerTimes";
import { useQibla } from "@/hooks/useQibla";

const QiblaMapView = lazy(() => import("@/components/qibla/QiblaMapView"));

const CARDINALS = [
  { label: "U", angle: 0, isNorth: true },
  { label: "T", angle: 90, isNorth: false },
  { label: "S", angle: 180, isNorth: false },
  { label: "B", angle: 270, isNorth: false },
] as const;

export default function QiblaPage() {
  const navigate = useNavigate();
  const { qiblaDirection, location, isLoading, error, requestLocation } =
    usePrayerTimes();
  const {
    compassHeading,
    continuousHeading,
    continuousQiblaAngle,
    isAbsolute,
    sensorUnavailable,
    isSupported,
    permissionState,
    error: qiblaError,
    requestPermission,
  } = useQibla(qiblaDirection);

  const [showMap, setShowMap] = useState(false);

  // When live compass is active, rotate dial by -continuousHeading and point needle by continuousQiblaAngle.
  // When compass is inactive/unavailable (e.g. desktop), display static bearing relative to North (qiblaDirection).
  const dialRotation = continuousHeading !== null ? -continuousHeading : 0;
  const needleRotation =
    continuousQiblaAngle !== null
      ? continuousQiblaAngle
      : qiblaDirection !== null
        ? qiblaDirection
        : null;

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title="Arah Kiblat"
        subtitle="Kompas & peta penunjuk kiblat"
        showBack
      />

      <div className="px-4 py-4 space-y-5">
        {isLoading ? (
          <LoadingSpinner className="py-12" text="Mendeteksi lokasi..." />
        ) : error && !location ? (
          <div className="space-y-3 text-center">
            <ErrorState message={error} onRetry={requestLocation} />
            <button
              type="button"
              onClick={() => navigate("/pengaturan/lokasi")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors"
            >
              <MapPin className="w-4 h-4" />
              Atur Lokasi Manual
            </button>
          </div>
        ) : !location ? (
          <Card className="text-center py-8 space-y-3">
            <MapPin className="w-8 h-8 text-surface-400 mx-auto" />
            <p className="text-sm text-surface-600">
              Atur lokasi Anda terlebih dahulu untuk menentukan arah kiblat.
            </p>
            <button
              type="button"
              onClick={() => navigate("/pengaturan/lokasi")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors"
            >
              <MapPin className="w-4 h-4" />
              Pilih Lokasi
            </button>
          </Card>
        ) : (
          <>
            {/* Toggle: Compass / Map */}
            <div className="flex gap-2" role="tablist" aria-label="Mode tampilan kiblat">
              <button
                type="button"
                role="tab"
                aria-selected={!showMap}
                onClick={() => setShowMap(false)}
                className={cn(
                  "flex-1 py-2.5 text-xs font-medium rounded-xl transition-colors",
                  !showMap
                    ? "bg-primary-600 text-white"
                    : "bg-surface-100 text-surface-700 hover:bg-surface-200"
                )}
              >
                Kompas
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={showMap}
                onClick={() => setShowMap(true)}
                className={cn(
                  "flex-1 py-2.5 text-xs font-medium rounded-xl transition-colors flex items-center justify-center gap-1.5",
                  showMap
                    ? "bg-primary-600 text-white"
                    : "bg-surface-100 text-surface-700 hover:bg-surface-200"
                )}
              >
                <MapIcon className="w-3.5 h-3.5" />
                Peta
              </button>
            </div>

            {showMap ? (
              <Suspense
                fallback={
                  <LoadingSpinner className="py-12" text="Memuat peta..." />
                }
              >
                <QiblaMapView
                  latitude={location.latitude}
                  longitude={location.longitude}
                  qiblaDirection={qiblaDirection ?? 0}
                />
              </Suspense>
            ) : (
              <>
                {/* Compass */}
                <div className="flex justify-center py-4">
                  <div className="relative w-64 h-64">
                    {/* Compass dial (continuous rotation avoids 359°→0° snapping) */}
                    <div
                      className="absolute inset-0 rounded-full border-4 border-surface-200 will-change-transform"
                      style={{
                        transform: `rotate(${dialRotation}deg)`,
                      }}
                      aria-hidden="true"
                    >
                      {CARDINALS.map(({ label, angle, isNorth }) => (
                        <span
                          key={label}
                          className={cn(
                            "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-sm font-bold select-none",
                            isNorth ? "text-red-600 dark:text-red-400" : "text-surface-500"
                          )}
                          style={{
                            transform: `rotate(${angle}deg) translateY(-110px) rotate(${-dialRotation - angle}deg)`,
                          }}
                        >
                          {label}
                        </span>
                      ))}
                    </div>

                    {/* Qibla needle (visible both in live sensor mode AND static North-up bearing mode) */}
                    {needleRotation !== null && (
                      <div
                        className="absolute inset-0 flex items-center justify-center will-change-transform"
                        style={{ transform: `rotate(${needleRotation}deg)` }}
                        aria-hidden="true"
                      >
                        <div className="flex flex-col items-center">
                          <Navigation className="w-8 h-8 text-[var(--color-primary-on-surface)] -mt-20 fill-current" />
                        </div>
                      </div>
                    )}

                    {/* Center dot */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-primary-600 shadow-lg" />

                    {/* Kaaba icon */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-6">
                      <Box className="w-6 h-6 text-surface-900" />
                    </div>
                  </div>
                </div>

                {/* Info */}
                <Card>
                  <div className="space-y-3">
                    {qiblaDirection !== null && (
                      <div className="flex justify-between text-sm">
                        <span className="text-surface-500">
                          Arah kiblat (dari Utara)
                        </span>
                        <span className="font-semibold text-[var(--color-primary-on-surface)] tabular-nums">
                          {qiblaDirection.toFixed(1)}°
                        </span>
                      </div>
                    )}

                    {compassHeading !== null && (
                      <div className="flex justify-between text-sm">
                        <span className="text-surface-500">
                          Heading kompas {!isAbsolute && "(relatif)"}
                        </span>
                        <span className="font-medium tabular-nums">
                          {compassHeading.toFixed(0)}°
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between text-sm gap-3">
                      <span className="text-surface-500 shrink-0">Lokasi</span>
                      <button
                        type="button"
                        onClick={() => navigate("/pengaturan/lokasi")}
                        className="font-medium text-[var(--color-primary-on-surface)] hover:underline truncate"
                      >
                        {location.city ??
                          `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`}
                      </button>
                    </div>
                  </div>
                </Card>

                {/* Sensor guidance */}
                {permissionState !== "granted" && isSupported && (
                  <Card className="bg-accent-500/10 border border-accent-500/25">
                    <div className="text-center space-y-3">
                      <p className="text-sm text-surface-700">
                        Aktifkan sensor kompas untuk mengikuti arah perangkat
                        secara real-time.
                      </p>
                      <button
                        type="button"
                        onClick={() => requestPermission()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 transition-colors"
                      >
                        <Locate className="w-4 h-4" />
                        Aktifkan Kompas
                      </button>
                    </div>
                  </Card>
                )}

                {(!isSupported || sensorUnavailable) && (
                  <Card className="bg-surface-100">
                    <p className="text-xs text-surface-600 text-center leading-relaxed">
                      Sensor kompas magnetik tidak terdeteksi pada perangkat
                      ini. Panah menunjukkan arah kiblat statis (
                      {qiblaDirection?.toFixed(1)}° dari Utara) — Anda juga
                      dapat memakai tab <strong>Peta</strong> untuk orientasi
                      visual.
                    </p>
                  </Card>
                )}

                {compassHeading !== null && !isAbsolute && (
                  <Card className="bg-accent-500/10 border border-accent-500/25">
                    <p className="text-xs text-surface-700 text-center leading-relaxed">
                      Sensor kompas hanya melaporkan orientasi relatif. Putar
                      ponsel membentuk angka 8 untuk kalibrasi, atau gunakan tab{" "}
                      <strong>Peta</strong> untuk akurasi penuh.
                    </p>
                  </Card>
                )}

                {qiblaError && (
                  <p className="text-xs text-red-600 dark:text-red-400 text-center">
                    {qiblaError}
                  </p>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
