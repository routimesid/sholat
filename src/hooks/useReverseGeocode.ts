import { useState, useCallback } from "react";

interface ReverseGeocodeResult {
  city: string;
  district?: string;
  province?: string;
  country: string;
  displayName: string;
}

const APP_USER_AGENT = "TuntutanIbadahIslam/1.0";

export function useReverseGeocode() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reverseGeocode = useCallback(
    async (lat: number, lon: number): Promise<ReverseGeocodeResult | null> => {
      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=id`,
          {
            headers: { "User-Agent": APP_USER_AGENT },
          }
        );

        if (!res.ok) {
          throw new Error("Gagal mendapatkan data lokasi");
        }

        const data = await res.json();
        const addr = data.address ?? {};

        const result: ReverseGeocodeResult = {
          city:
            addr.city ??
            addr.town ??
            addr.municipality ??
            addr.county ??
            "Tidak diketahui",
          district: addr.suburb ?? addr.village ?? addr.neighbourhood,
          province: addr.state,
          country: addr.country ?? "Indonesia",
          displayName: data.display_name ?? "",
        };

        setIsLoading(false);
        return result;
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Gagal reverse geocoding";
        setError(msg);
        setIsLoading(false);
        return null;
      }
    },
    []
  );

  return { reverseGeocode, isLoading, error };
}

export async function searchLocation(
  query: string,
  signal?: AbortSignal
): Promise<
  Array<{
    lat: number;
    lon: number;
    displayName: string;
    city?: string;
    province?: string;
  }>
> {
  if (!query.trim()) return [];

  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      query
    )}&format=json&limit=5&countrycodes=id&accept-language=id&addressdetails=1`,
    {
      headers: { "User-Agent": APP_USER_AGENT },
      signal,
    }
  );

  if (!res.ok) return [];

  const data = await res.json();
  return data.map(
    (item: {
      lat: string;
      lon: string;
      display_name: string;
      address?: { city?: string; town?: string; state?: string };
    }) => ({
      lat: parseFloat(item.lat),
      lon: parseFloat(item.lon),
      displayName: item.display_name,
      city: item.address?.city ?? item.address?.town,
      province: item.address?.state,
    })
  );
}
