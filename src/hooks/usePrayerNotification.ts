import { useEffect, useRef, useCallback } from "react";
import { usePrayerTimes } from "./usePrayerTimes";
import { useNotification } from "./useNotification";
import { usePrayerAlarmStore } from "@/stores/prayer-alarm.store";
import { useSettingsStore } from "@/stores/settings.store";
import { toLocalDateKey } from "@/lib/date-utils";
import { formatTime } from "@/lib/utils";
import { PRAYER_NAMES_ID } from "@/types";
import type { PrayerName, PrayerTimeData } from "@/types";

const FARDH_MAP: Record<string, PrayerName> = {
  fajr: "fajr",
  dhuhr: "dhuhr",
  asr: "asr",
  maghrib: "maghrib",
  isha: "isha",
};

export function usePrayerNotification() {
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const onboarded = useSettingsStore((s) => s.hasCompletedOnboarding);
  const active = onboarded && notificationsEnabled;

  const { times } = usePrayerTimes(undefined, { autoRequestLocation: false });
  const { sendNotification, permission } = useNotification();
  const enabled = usePrayerAlarmStore((s) => s.enabled);
  const offsetMinutes = usePrayerAlarmStore((s) => s.offsetMinutes);
  const sentRef = useRef<Set<string>>(new Set());

  const checkAndNotify = useCallback(() => {
    if (!active || permission !== "granted" || !times) return;

    const now = Date.now();
    const todayKey = toLocalDateKey();

    for (const [key, prayerName] of Object.entries(FARDH_MAP)) {
      if (!enabled[key as keyof typeof enabled]) continue;

      const prayerTime = times[prayerName as keyof PrayerTimeData];
      if (!prayerTime) continue;

      const notifyAt = prayerTime.getTime() - offsetMinutes * 60000;
      const notifKey = `${todayKey}-${key}-${offsetMinutes}`;

      if (sentRef.current.has(notifKey)) continue;

      // Notify within a 90s window of the scheduled notification time
      if (now >= notifyAt && now < notifyAt + 90000) {
        const prayerLabel = PRAYER_NAMES_ID[prayerName];
        const timeStr = formatTime(prayerTime);

        if (offsetMinutes > 0) {
          sendNotification(`${offsetMinutes} menit menuju ${prayerLabel}`, {
            body: `Waktu ${prayerLabel} pukul ${timeStr}. Persiapkan diri untuk sholat.`,
            tag: `prayer-${key}`,
          });
        } else {
          sendNotification(`Waktu ${prayerLabel} telah tiba`, {
            body: `Sholat ${prayerLabel} pukul ${timeStr}. Segera tunaikan sholat.`,
            tag: `prayer-${key}`,
          });
        }

        sentRef.current.add(notifKey);
      }
    }
  }, [active, times, permission, enabled, offsetMinutes, sendNotification]);

  // Recurring midnight cleanup so multi-day open sessions keep resetting cleanly
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const scheduleMidnightReset = () => {
      const now = new Date();
      const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
        0,
        0,
        2
      );
      const ms = Math.max(1000, nextMidnight.getTime() - now.getTime());
      timer = setTimeout(() => {
        sentRef.current.clear();
        scheduleMidnightReset();
      }, ms);
    };
    scheduleMidnightReset();
    return () => clearTimeout(timer);
  }, []);

  // Check every 30 seconds while active
  useEffect(() => {
    if (!active) return;
    checkAndNotify();
    const interval = setInterval(checkAndNotify, 30000);
    return () => clearInterval(interval);
  }, [active, checkAndNotify]);
}
