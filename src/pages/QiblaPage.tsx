import { useState, lazy, Suspense } from "react";
import { Navigation, Locate, Box, Map as MapIcon } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ErrorState } from "@/components/ui/ErrorState";
import { cn } from "@/lib/utils";
import { usePrayerTimes } from "@/hooks/usePrayerTimes";
import { useQibla } from "@/hooks/useQibla";

const QiblaMapView = lazy(() => import("@/components/qibla/QiblaMapView"));

export default function QiblaPage() {
  const { qiblaDirection, location, isLoading, error } = usePrayerTimes();
  const {
    qiblaAngle,
    compassHeading,
    isSupported,
    permissionState,
    error: qiblaError,
    requestPermission,
  } = useQibla(qiblaDirection);

  const [, setHasRequested] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const handleRequestPermission = async () => {
    await requestPermission();
    setHasRequested(true);
  };

  return (
    <div className="animate-fade-in">
      <AppBar variant="detail" title="Arah Kiblat" subtitle="Kompas penunjuk kiblat" showBack />

      <div className="px-4 py-4 space-y-5">
        {isLoading ? (
          <LoadingSpinner className="py-12" text="Mendeteksi lokasi..." />
        ) : error ? (
          <ErrorState message={error} />
        ) : (
          <>
            {/* Toggle: Compass / Map */}
            <div className="flex gap-2">
              <button
                onClick={() => setShowMap(false)}
                className={cn(
                  "flex-1 py-2 text-xs font-medium rounded-xl transition-colors",
                  !showMap
                    ? "bg-primary-600 text-white"
                    : "bg-surface-100 text-surface-600 hover:bg-surface-200"
                )}
              >
                Kompas
              </button>
              <button
                onClick={() => setShowMap(true)}
                className={cn(
                  "flex-1 py-2 text-xs font-medium rounded-xl transition-colors flex items-center justify-center gap-1.5",
                  showMap
                    ? "bg-primary-600 text-white"
                    : "bg-surface-100 text-surface-600 hover:bg-surface-200"
                )}
              >
                <MapIcon className="w-3.5 h-3.5" />
                Peta
              </button>
            </div>

            {showMap && location ? (
              <Suspense fallback={<LoadingSpinner className="py-12" text="Memuat peta..." />}>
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
                {/* Compass dial — rotates with device heading; cardinals counter-rotate to stay readable */}
                <div
                  className="absolute inset-0 rounded-full border-4 border-surface-200 transition-transform duration-200"
                  style={{
                    transform:
                      compassHeading !== null
                        ? `rotate(${-compassHeading}deg)`
                        : undefined,
                  }}
                  aria-hidden="true"
                >
                  {/* Cardinal directions */}
                  {(["N", "E", "S", "W"] as const).map((dir, i) => {
                    const angle = i * 90;
                    const counterRotate = compassHeading ?? 0;
                    return (
                      <span
                        key={dir}
                        className={cn(
                          "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-sm font-bold select-none",
                          dir === "N" ? "text-red-500" : "text-surface-400"
                        )}
                        style={{
                          transform: `rotate(${angle}deg) translateY(-110px) rotate(${counterRotate - angle}deg)`,
                        }}
                      >
                        {dir}
                      </span>
                    );
                  })}
                </div>

                {/* Qibla needle */}
                {qiblaAngle !== null && (
                  <div
                    className="absolute inset-0 flex items-center justify-center transition-transform duration-200"
                    style={{ transform: `rotate(${qiblaAngle}deg)` }}
                    aria-hidden="true"
                  >
                    <div className="flex flex-col items-center">
                      <Navigation className="w-8 h-8 text-primary-600 -mt-20 fill-primary-600" />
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
                      Arah kiblat dari posisi Anda
                    </span>
                    <span className="font-semibold text-[var(--color-primary-on-surface)]">
                      {qiblaDirection.toFixed(1)}°
                    </span>
                  </div>
                )}

                {compassHeading !== null && (
                  <div className="flex justify-between text-sm">
                    <span className="text-surface-500">Heading kompas</span>
                    <span className="font-medium tabular-nums">
                      {compassHeading.toFixed(0)}°
                    </span>
                  </div>
                )}

                {location && (
                  <div className="flex justify-between text-sm">
                    <span className="text-surface-500">Lokasi</span>
                    <span className="font-medium">
                      {location.city ?? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`}
                    </span>
                  </div>
                )}
              </div>
            </Card>
            </>
            )}

            {/* Permission request */}
            {permissionState !== "granted" && isSupported && (
              <Card className="bg-amber-500/10 border border-amber-500/20">
                <div className="text-center space-y-3">
                  <p className="text-sm text-amber-600">
                    Aktifkan sensor kompas untuk menunjukkan arah kiblat secara
                    real-time.
                  </p>
                  <button
                    onClick={handleRequestPermission}
                    className="px-4 py-2 bg-primary-700 text-white text-sm font-medium rounded-xl hover:bg-primary-800 transition-colors"
                  >
                    <Locate className="w-4 h-4 inline mr-2" />
                    Aktifkan Kompas
                  </button>
                </div>
              </Card>
            )}

            {!isSupported && (
              <Card className="!bg-surface-100">
                <p className="text-sm text-surface-600 text-center">
                  Sensor kompas tidak tersedia. Arah kiblat ditunjukkan dalam
                  derajat berdasarkan lokasi Anda.
                </p>
              </Card>
            )}

            {qiblaError && (
              <p className="text-xs text-red-500 text-center">{qiblaError}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
