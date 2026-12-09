import { useState, useCallback } from "react";

export interface ReverseGeocodeResult {
  city: string;
  district?: string;
  province?: string;
  country: string;
  displayName: string;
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

const GEOCODE_TIMEOUT_MS = 8000;

/**
 * Shared reverse geocoding helper via OpenStreetMap Nominatim.
 * Does NOT send forbidden browser `User-Agent` header (avoids CORS preflight issues).
 */
export async function reverseGeocodeCoords(
  lat: number,
  lon: number,
  externalSignal?: AbortSignal
): Promise<ReverseGeocodeResult | null> {
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener("abort", onAbort, { once: true });
  }
  const timer = setTimeout(() => controller.abort(), GEOCODE_TIMEOUT_MS);

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=id`,
      { signal: controller.signal }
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
        addr.village ??
        "Lokasi terpilih",
      district: addr.suburb ?? addr.village ?? addr.neighbourhood,
      province: addr.state,
      country: addr.country ?? "",
      displayName: data.display_name ?? "",
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener("abort", onAbort);
  }
}

export function useReverseGeocode() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reverseGeocode = useCallback(
    async (lat: number, lon: number): Promise<ReverseGeocodeResult | null> => {
      setIsLoading(true);
      setError(null);

      const result = await reverseGeocodeCoords(lat, lon);
      setIsLoading(false);
      if (!result) {
        setError("Gagal mendapatkan nama lokasi. Koordinat tetap dapat disimpan.");
        return null;
      }
      return result;
    },
    []
  );

  return { reverseGeocode, isLoading, error };
}

export interface LocationSearchResult {
  lat: number;
  lon: number;
  displayName: string;
  city?: string;
  district?: string;
  province?: string;
  country?: string;
}

/**
 * Global location search via Nominatim (supports Indonesia AND worldwide cities
 * such as Makkah, Madinah, Singapore, Kuala Lumpur, Tokyo, etc.).
 */
export async function searchLocation(
  query: string,
  signal?: AbortSignal
): Promise<LocationSearchResult[]> {
  if (!query.trim()) return [];

  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      query.trim()
    )}&format=json&limit=6&accept-language=id&addressdetails=1`,
    { signal }
  );

  if (!res.ok) {
    throw new Error("Gagal mencari lokasi. Periksa koneksi internet.");
  }

  const data = await res.json();
  return data.map(
    (item: {
      lat: string;
      lon: string;
      display_name: string;
      address?: NominatimAddress;
    }) => {
      const addr = item.address ?? {};
      return {
        lat: parseFloat(item.lat),
        lon: parseFloat(item.lon),
        displayName: item.display_name,
        city:
          addr.city ??
          addr.town ??
          addr.municipality ??
          addr.county ??
          addr.village ??
          item.display_name.split(",")[0],
        district: addr.suburb ?? addr.neighbourhood,
        province: addr.state,
        country: addr.country,
      };
    }
  );
}
