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
import { useGeolocation } from "./useGeolocation";

const CALC_METHOD_MAP: Record<CalcMethodType, () => ReturnType<typeof CalculationMethod.MuslimWorldLeague>> = {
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
}

export function usePrayerTimes(date?: Date): UsePrayerTimesReturn {
  const { location, isLoading, error } = useGeolocation();
  const calculationMethod = useSettingsStore((s) => s.calculationMethod);
  const targetDate = date ?? new Date();
  const dateKey = targetDate.toDateString();

  // Stable: expensive PrayerTimes computation, only recomputes when date/location/method changes
  const stable = useMemo(() => {
    if (!location) {
      return null;
    }

    const coordinates = new Coordinates(
      location.latitude,
      location.longitude
    );

    const params = CALC_METHOD_MAP[calculationMethod]();
    const prayerTimes = new PrayerTimes(coordinates, targetDate, params);
    const sunnah = new SunnahTimes(prayerTimes);

    const times: PrayerTimeData = {
      fajr: prayerTimes.fajr,
      sunrise: prayerTimes.sunrise,
      dhuhr: prayerTimes.dhuhr,
      asr: prayerTimes.asr,
      maghrib: prayerTimes.maghrib,
      isha: prayerTimes.isha,
    };

    const qiblaDirection = Qibla(coordinates);

    return {
      prayerTimes,
      coordinates,
      params,
      times,
      qiblaDirection,
      sunnahTimes: {
        middleOfTheNight: sunnah.middleOfTheNight,
        lastThirdOfTheNight: sunnah.lastThirdOfTheNight,
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, calculationMethod, dateKey]);

  // Dynamic: current/next prayer derived from cached PrayerTimes (cheap date comparisons)
  // Recomputes on every render so transitions are detected via countdown-driven re-renders
  let currentPrayer: PrayerName | null = null;
  let nextPrayer: PrayerName | null = null;
  let nextPrayerTime: Date | null = null;

  if (stable) {
    const currentAdhan = stable.prayerTimes.currentPrayer();
    const nextAdhan = stable.prayerTimes.nextPrayer();

    // Adhan's Prayer enum string values match our PrayerName type for fardh prayers.
    currentPrayer =
      currentAdhan !== Prayer.None ? (currentAdhan as PrayerName) : null;

    nextPrayer =
      nextAdhan !== Prayer.None ? (nextAdhan as PrayerName) : null;

    nextPrayerTime = nextAdhan !== Prayer.None
      ? stable.prayerTimes.timeForPrayer(nextAdhan) ?? null
      : null;

    // After Isha, next prayer is tomorrow's Fajr
    if (!nextPrayer) {
      const tomorrow = new Date(targetDate);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowPrayer = new PrayerTimes(stable.coordinates, tomorrow, stable.params);
      nextPrayer = "fajr";
      nextPrayerTime = tomorrowPrayer.fajr;
    }
  }

  return {
    times: stable?.times ?? null,
    currentPrayer,
    nextPrayer,
    nextPrayerTime: nextPrayerTime ?? null,
    qiblaDirection: stable?.qiblaDirection ?? null,
    sunnahTimes: stable?.sunnahTimes ?? null,
    location,
    isLoading,
    error,
  };
}
