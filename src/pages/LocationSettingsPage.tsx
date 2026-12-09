import { useState, useCallback, lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, LocateFixed, Save } from "lucide-react";
import { AppBar } from "@/components/layout/AppBar";
import { Card } from "@/components/ui/Card";
import { LocationSearch } from "@/components/location/LocationSearch";
import { useReverseGeocode } from "@/hooks/useReverseGeocode";
import { useSettingsStore } from "@/stores/settings.store";
import type { LocationData } from "@/types";

const LocationPicker = lazy(
  () => import("@/components/location/LocationPicker")
);

// Default: center of Indonesia
const DEFAULT_LAT = -2.5;
const DEFAULT_LNG = 118.0;

export default function LocationSettingsPage() {
  const navigate = useNavigate();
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

  const updateLocationInfo = useCallback(
    async (latitude: number, longitude: number) => {
      setLat(latitude);
      setLng(longitude);
      const result = await reverseGeocode(latitude, longitude);
      if (result) {
        setLocationInfo(result);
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

  const handleSearchSelect = useCallback(
    (latitude: number, longitude: number, _name: string) => {
      updateLocationInfo(latitude, longitude);
    },
    [updateLocationInfo]
  );

  const handleDetectGPS = useCallback(() => {
    if (!navigator.geolocation) return;
    setIsDetecting(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        await updateLocationInfo(
          position.coords.latitude,
          position.coords.longitude
        );
        setIsDetecting(false);
      },
      () => {
        setIsDetecting(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [updateLocationInfo]);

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
    setTimeout(() => navigate(-1), 600);
  };

  return (
    <div className="animate-fade-in">
      <AppBar variant="detail" title="Pengaturan Lokasi" showBack />

      <div className="px-4 py-4 space-y-4">
        {/* Search */}
        <LocationSearch onSelect={handleSearchSelect} />

        {/* Map */}
        <Suspense
          fallback={
            <div
              className="rounded-xl border border-surface-200 bg-surface-50 flex items-center justify-center text-xs text-surface-500"
              style={{ height: "55vh", minHeight: "280px" }}
            >
              Memuat peta...
            </div>
          }
        >
          <LocationPicker
            latitude={lat}
            longitude={lng}
            onLocationSelect={handleMapClick}
          />
        </Suspense>

        {/* GPS Button */}
        <button
          onClick={handleDetectGPS}
          disabled={isDetecting}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-surface-100 text-surface-700 text-sm font-medium hover:bg-surface-200 transition-colors disabled:opacity-50"
        >
          <LocateFixed className="w-4 h-4" />
          {isDetecting ? "Mendeteksi lokasi..." : "Deteksi Lokasi Saya (GPS)"}
        </button>

        {/* Location Info */}
        <Card>
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-primary-600 mt-0.5 flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-surface-800">
                Lokasi Terpilih
              </p>
              {isGeocoding ? (
                <p className="text-xs text-surface-500 mt-1">
                  Memuat info lokasi...
                </p>
              ) : locationInfo ? (
                <>
                  <p className="text-sm text-surface-700 mt-1">
                    {locationInfo.district
                      ? `${locationInfo.district}, `
                      : ""}
                    {locationInfo.city}
                  </p>
                  {locationInfo.province && (
                    <p className="text-xs text-surface-500">
                      {locationInfo.province}, {locationInfo.country}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-xs text-surface-500 mt-1">
                  Tap di peta atau cari lokasi
                </p>
              )}
              <p className="text-[10px] text-surface-400 mt-1 font-mono">
                {lat.toFixed(6)}, {lng.toFixed(6)}
              </p>
            </div>
          </div>
        </Card>

        {/* Save Button */}
        <button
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
