import { useState, useEffect, useCallback } from "react";
import type { LocationData } from "@/types";
import { useSettingsStore } from "@/stores/settings.store";

interface GeolocationState {
  location: LocationData | null;
  isLoading: boolean;
  error: string | null;
  requestLocation: () => void;
}

interface NominatimAddress {
  city?: string;
  town?: string;
  municipality?: string;
  county?: string;
  village?: string;
  suburb?: string;
  neighbourhood?: string;
  state?: string;
  country?: string;
}

async function reverseGeocodeQuick(
  lat: number,
  lon: number
): Promise<Partial<LocationData> | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=id&zoom=10`
    );
    if (!res.ok) return null;
    const data: { address?: NominatimAddress; display_name?: string } =
      await res.json();
    const addr = data.address ?? {};
    return {
      city:
        addr.city ??
        addr.town ??
        addr.municipality ??
        addr.county ??
        addr.village,
      district: addr.suburb ?? addr.village ?? addr.neighbourhood,
      province: addr.state,
      country: addr.country,
      displayName: data.display_name,
    };
  } catch {
    return null;
  }
}

export function useGeolocation(): GeolocationState {
  // Settings store is the single source of truth — any change made in
  // /pengaturan/lokasi propagates to all consumers (e.g. usePrayerTimes).
  const savedLocation = useSettingsStore((s) => s.location);
  const setLocation = useSettingsStore((s) => s.setLocation);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation tidak didukung oleh browser ini.");
      return;
    }

    setIsLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const loc: LocationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };

        // Persist coords immediately so prayer times can render ASAP.
        setLocation(loc);

        // Enrich with real reverse geocoding (best-effort, non-blocking UX).
        const enriched = await reverseGeocodeQuick(
          loc.latitude,
          loc.longitude
        );
        if (enriched) {
          setLocation({ ...loc, ...enriched });
        }

        setIsLoading(false);
      },
      (err) => {
        const messages: Record<number, string> = {
          1: "Izin lokasi ditolak. Aktifkan di pengaturan browser.",
          2: "Lokasi tidak tersedia.",
          3: "Waktu permintaan lokasi habis.",
        };
        setError(messages[err.code] ?? "Gagal mendapatkan lokasi.");
        setIsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 600000,
      }
    );
  }, [setLocation]);

  useEffect(() => {
    if (!savedLocation) {
      requestLocation();
    }
  }, [savedLocation, requestLocation]);

  return { location: savedLocation, isLoading, error, requestLocation };
}
