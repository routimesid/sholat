import { useState, useEffect, useCallback } from "react";
import type { LocationData } from "@/types";
import { useSettingsStore } from "@/stores/settings.store";
import { reverseGeocodeCoords } from "./useReverseGeocode";

interface GeolocationState {
  location: LocationData | null;
  isLoading: boolean;
  error: string | null;
  requestLocation: () => void;
}

interface UseGeolocationOptions {
  /** Automatically request GPS when no location is saved (default: true) */
  autoRequest?: boolean;
}

// Module-level deduplication so multiple consumers calling useGeolocation()
// never trigger concurrent browser geolocation prompts or duplicate Nominatim requests.
let inFlightRequest: Promise<{ error: string | null }> | null = null;
let autoAttemptedOnce = false;

function runSharedGeolocation(): Promise<{ error: string | null }> {
  if (inFlightRequest) return inFlightRequest;

  inFlightRequest = new Promise<{ error: string | null }>((resolve) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      resolve({ error: "Geolocation tidak didukung oleh browser ini." });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const loc: LocationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };

        const store = useSettingsStore.getState();
        store.setLocation(loc);

        // Best-effort reverse geocode; guard against overwriting a location
        // the user manually selected while this request was in flight.
        const enriched = await reverseGeocodeCoords(loc.latitude, loc.longitude);
        if (enriched) {
          const latest = useSettingsStore.getState().location;
          if (
            latest &&
            latest.latitude === loc.latitude &&
            latest.longitude === loc.longitude
          ) {
            useSettingsStore.getState().setLocation({ ...loc, ...enriched });
          }
        }

        resolve({ error: null });
      },
      (err) => {
        const messages: Record<number, string> = {
          1: "Izin lokasi ditolak. Atur lokasi secara manual atau aktifkan izin browser.",
          2: "Lokasi tidak tersedia saat ini.",
          3: "Waktu permintaan lokasi habis.",
        };
        resolve({ error: messages[err.code] ?? "Gagal mendapatkan lokasi." });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 600000,
      }
    );
  }).finally(() => {
    inFlightRequest = null;
  });

  return inFlightRequest;
}

export function useGeolocation(
  options?: UseGeolocationOptions
): GeolocationState {
  const autoRequest = options?.autoRequest ?? true;
  const savedLocation = useSettingsStore((s) => s.location);
  const hasCompletedOnboarding = useSettingsStore(
    (s) => s.hasCompletedOnboarding
  );

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestLocation = useCallback(() => {
    setIsLoading(true);
    setError(null);
    runSharedGeolocation().then((res) => {
      setError(res.error);
      setIsLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!autoRequest || !hasCompletedOnboarding || savedLocation || autoAttemptedOnce) {
      return;
    }
    autoAttemptedOnce = true;
    let cancelled = false;

    runSharedGeolocation().then((res) => {
      if (cancelled) return;
      setError(res.error);
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [autoRequest, hasCompletedOnboarding, savedLocation]);

  return { location: savedLocation, isLoading, error, requestLocation };
}
