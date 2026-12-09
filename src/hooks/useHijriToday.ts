import { useQuery } from "@tanstack/react-query";
import { getHijriDate } from "@/lib/aladhan-api";
import { getFullOfflineHijriDate } from "@/lib/hijri";
import { toLocalDateKey } from "@/lib/date-utils";
import type { HijriDate } from "@/types";

export function useHijriToday() {
  const todayKey = toLocalDateKey();

  return useQuery<HijriDate>({
    queryKey: ["hijri-today", todayKey],
    queryFn: async ({ signal }) => {
      try {
        return await getHijriDate(new Date(), signal);
      } catch {
        return getFullOfflineHijriDate(new Date());
      }
    },
    // Instant offline placeholder while API resolves so UI never looks empty
    placeholderData: () => getFullOfflineHijriDate(new Date()),
    staleTime: 1000 * 60 * 60 * 6, // 6 hours
    gcTime: 1000 * 60 * 60 * 24,
    retry: 1,
  });
}
