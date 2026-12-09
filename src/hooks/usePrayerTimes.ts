import { useMemo } from "react";
import {
  Coordinates,
  PrayerTimes,
  CalculationMethod,
  Prayer,
  SunnahTimes,
  Qibla,
} from "adhan";
import type {
  PrayerTimeData,
  PrayerName,
  LocationData,
  CalculationMethod as CalcMethodType,
} from "@/types";
import { useSettingsStore } from "@/stores/settings.store";
import { toLocalDateKey, addLocalDays } from "@/lib/date-utils";
import { useGeolocation } from "./useGeolocation";

const CALC_METHOD_MAP: Record<
  CalcMethodType,
  () => ReturnType<typeof CalculationMethod.MuslimWorldLeague>
> = {
  kemenag: () => {
    const params = CalculationMethod.Singapore();
    params.fajrAngle = 20;
    params.ishaAngle = 18;
    return params;
  },
  mwl: () => CalculationMethod.MuslimWorldLeague(),
  isna: () => CalculationMethod.NorthAmerica(),
  egypt: () => CalculationMethod.Egyptian(),
  makkah: () => CalculationMethod.UmmAlQura(),
  karachi: () => CalculationMethod.Karachi(),
};

interface UsePrayerTimesOptions {
  autoRequestLocation?: boolean;
}

interface UsePrayerTimesReturn {
  times: PrayerTimeData | null;
  currentPrayer: PrayerName | null;
  nextPrayer: PrayerName | null;
  nextPrayerTime: Date | null;
  qiblaDirection: number | null;
  sunnahTimes: { middleOfTheNight: Date; lastThirdOfTheNight: Date } | null;
  location: LocationData | null;
  isLoading: boolean;
  error: string | null;
  requestLocation: () => void;
}

export function usePrayerTimes(
  date?: Date,
  options?: UsePrayerTimesOptions
): UsePrayerTimesReturn {
  const { location, isLoading, error, requestLocation } = useGeolocation({
    autoRequest: options?.autoRequestLocation ?? true,
  });
  const calculationMethod = useSettingsStore((s) => s.calculationMethod);
  const targetDate = date ?? new Date();
  const dateKey = toLocalDateKey(targetDate);

  // Memoize today's PrayerTimes AND tomorrow's Fajr so we never re-allocate
  // PrayerTimes on every 1s countdown render after Isha.
  const stable = useMemo(() => {
    if (!location) return null;

    const coordinates = new Coordinates(location.latitude, location.longitude);
    const params = CALC_METHOD_MAP[calculationMethod]();
    const baseDate = new Date(
      targetDate.getFullYear(),
      targetDate.getMonth(),
      targetDate.getDate()
    );
    const prayerTimes = new PrayerTimes(coordinates, baseDate, params);
    const tomorrowPrayer = new PrayerTimes(
      coordinates,
      addLocalDays(baseDate, 1),
      params
    );
    const sunnah = new SunnahTimes(prayerTimes);

    const times: PrayerTimeData = {
      fajr: prayerTimes.fajr,
      sunrise: prayerTimes.sunrise,
      dhuhr: prayerTimes.dhuhr,
      asr: prayerTimes.asr,
      maghrib: prayerTimes.maghrib,
      isha: prayerTimes.isha,
    };

    return {
      prayerTimes,
      tomorrowFajr: tomorrowPrayer.fajr,
      times,
      qiblaDirection: Qibla(coordinates),
      sunnahTimes: {
        middleOfTheNight: sunnah.middleOfTheNight,
        lastThirdOfTheNight: sunnah.lastThirdOfTheNight,
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, calculationMethod, dateKey]);

  let currentPrayer: PrayerName | null = null;
  let nextPrayer: PrayerName | null = null;
  let nextPrayerTime: Date | null = null;

  if (stable) {
    const now = new Date();
    const currentAdhan = stable.prayerTimes.currentPrayer(now);
    const nextAdhan = stable.prayerTimes.nextPrayer(now);

    currentPrayer =
      currentAdhan !== Prayer.None ? (currentAdhan as PrayerName) : null;

    if (nextAdhan !== Prayer.None) {
      nextPrayer = nextAdhan as PrayerName;
      nextPrayerTime = stable.prayerTimes.timeForPrayer(nextAdhan) ?? null;
    } else {
      // After Isha → next prayer is tomorrow's precomputed Fajr
      nextPrayer = "fajr";
      nextPrayerTime = stable.tomorrowFajr;
    }
  }

  return {
    times: stable?.times ?? null,
    currentPrayer,
    nextPrayer,
    nextPrayerTime,
    qiblaDirection: stable?.qiblaDirection ?? null,
    sunnahTimes: stable?.sunnahTimes ?? null,
    location,
    isLoading,
    error,
    requestLocation,
  };
}
