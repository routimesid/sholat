import { useState, useCallback, useEffect, useRef, lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, LocateFixed, Save } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/toast-context";
import { LocationSearch } from "@/components/location/LocationSearch";
import {
  useReverseGeocode,
  type LocationSearchResult,
} from "@/hooks/useReverseGeocode";
import { useSettingsStore } from "@/stores/settings.store";
import type { LocationData } from "@/types";

const LocationPicker = lazy(
  () => import("@/components/location/LocationPicker")
);

// Default: Jakarta
const DEFAULT_LAT = -6.2088;
const DEFAULT_LNG = 106.8456;

export default function LocationSettingsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const savedLocation = useSettingsStore((s) => s.location);
  const setLocation = useSettingsStore((s) => s.setLocation);
  const { reverseGeocode, isLoading: isGeocoding } = useReverseGeocode();

  const [lat, setLat] = useState(savedLocation?.latitude ?? DEFAULT_LAT);
  const [lng, setLng] = useState(savedLocation?.longitude ?? DEFAULT_LNG);
  const [locationInfo, setLocationInfo] = useState<{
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
  const [saved, setSaved] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const updateLocationInfo = useCallback(
    async (latitude: number, longitude: number) => {
      setLat(latitude);
      setLng(longitude);
      // Clear stale previous city so failed geocode never saves new coords with old city name
      setLocationInfo(null);
      const result = await reverseGeocode(latitude, longitude);
      if (result) {
        setLocationInfo(result);
      } else {
        setLocationInfo({
          city: `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`,
          country: "",
          displayName: "",
        });
      }
    },
    [reverseGeocode]
  );

  const handleMapClick = useCallback(
    (latitude: number, longitude: number) => {
      updateLocationInfo(latitude, longitude);
    },
    [updateLocationInfo]
  );

  // Use rich search result directly — avoids redundant second Nominatim API call
  const handleSearchSelect = useCallback((result: LocationSearchResult) => {
    setLat(result.lat);
    setLng(result.lon);
    setLocationInfo({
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
        await updateLocationInfo(
          position.coords.latitude,
          position.coords.longitude
        );
        setIsDetecting(false);
      },
      (err) => {
        setIsDetecting(false);
        const msg =
          err.code === 1
            ? "Izin lokasi ditolak. Aktifkan izin lokasi di browser atau pilih di peta."
            : err.code === 3
              ? "Waktu deteksi GPS habis. Coba lagi atau pilih di peta."
              : "Gagal mendeteksi lokasi GPS.";
        toast.show(msg, "error");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [updateLocationInfo, toast]);

  const handleSave = () => {
    const loc: LocationData = {
      latitude: lat,
      longitude: lng,
      city: locationInfo?.city,
      district: locationInfo?.district,
      province: locationInfo?.province,
      country: locationInfo?.country,
      displayName: locationInfo?.displayName,
    };
    setLocation(loc);
    setSaved(true);
    toast.show("Lokasi berhasil disimpan");
    saveTimerRef.current = setTimeout(() => {
      if (window.history.length > 1) navigate(-1);
      else navigate("/");
    }, 500);
  };

  return (
    <div className="animate-fade-in">
      <AppBar
        variant="detail"
        title="Pengaturan Lokasi"
        showBack
        fallbackBackTo="/pengaturan"
      />

      <div className="px-4 py-4 space-y-4">
        <LocationSearch onSelect={handleSearchSelect} />

        <Suspense
          fallback={
            <div
              className="rounded-xl border border-surface-200 bg-surface-100 flex items-center justify-center text-xs text-surface-500"
              style={{ height: "48vh", minHeight: "260px" }}
            >
              Memuat peta...
            </div>
          }
        >
          <LocationPicker
            latitude={lat}
            longitude={lng}
            onLocationSelect={handleMapClick}
            height="48vh"
            minHeight="260px"
          />
        </Suspense>

        <button
          type="button"
          onClick={handleDetectGPS}
          disabled={isDetecting}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-surface-100 text-surface-700 text-sm font-medium hover:bg-surface-200 transition-colors disabled:opacity-50"
        >
          <LocateFixed className="w-4 h-4" />
          {isDetecting ? "Mendeteksi lokasi..." : "Deteksi Lokasi Saya (GPS)"}
        </button>

        <Card>
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[var(--color-primary-on-surface)] mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-surface-900">
                Lokasi Terpilih
              </p>
              {isGeocoding ? (
                <p className="text-xs text-surface-500 mt-1">
                  Memuat info lokasi...
                </p>
              ) : locationInfo ? (
                <>
                  <p className="text-sm text-surface-700 mt-1">
                    {locationInfo.district ? `${locationInfo.district}, ` : ""}
                    {locationInfo.city}
                  </p>
                  {locationInfo.province && (
                    <p className="text-xs text-surface-500">
                      {locationInfo.province}
                      {locationInfo.country ? `, ${locationInfo.country}` : ""}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-xs text-surface-500 mt-1">
                  Ketuk di peta atau cari lokasi
                </p>
              )}
              <p className="text-xs text-surface-400 mt-1 font-mono">
                {lat.toFixed(6)}, {lng.toFixed(6)}
              </p>
            </div>
          </div>
        </Card>

        <button
          type="button"
          onClick={handleSave}
          disabled={saved}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary-600 text-white font-semibold text-sm hover:bg-primary-700 transition-colors disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saved ? "Tersimpan ✓" : "Simpan Lokasi"}
        </button>
      </div>
    </div>
  );
}
