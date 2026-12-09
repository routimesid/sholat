import { useEffect, useRef, useCallback } from "react";
import { usePrayerTimes } from "./usePrayerTimes";
import { useNotification } from "./useNotification";
import { usePrayerAlarmStore } from "@/stores/prayer-alarm.store";
import { PRAYER_NAMES_ID } from "@/types";
import type { PrayerName, PrayerTimeData } from "@/types";

const FARDH_MAP: Record<string, PrayerName> = {
  fajr: "fajr",
  dhuhr: "dhuhr",
  asr: "asr",
  maghrib: "maghrib",
  isha: "isha",
};

function formatTimeShort(date: Date): string {
  return date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function usePrayerNotification() {
  const { times } = usePrayerTimes();
  const { sendNotification, permission } = useNotification();
  const enabled = usePrayerAlarmStore((s) => s.enabled);
  const offsetMinutes = usePrayerAlarmStore((s) => s.offsetMinutes);
  const sentRef = useRef<Set<string>>(new Set());

  const checkAndNotify = useCallback(() => {
    if (permission !== "granted" || !times) return;

    const now = Date.now();
    const todayKey = new Date().toISOString().slice(0, 10);

    for (const [key, prayerName] of Object.entries(FARDH_MAP)) {
      if (!enabled[key as keyof typeof enabled]) continue;

      const prayerTime = times[prayerName as keyof PrayerTimeData];
      if (!prayerTime) continue;

      const notifyAt = prayerTime.getTime() - offsetMinutes * 60000;
      const notifKey = `${todayKey}-${key}`;

      // Already sent today
      if (sentRef.current.has(notifKey)) continue;

      // Should notify: within 60 seconds of the notify-at time
      if (now >= notifyAt && now < notifyAt + 60000) {
        const prayerLabel = PRAYER_NAMES_ID[prayerName];
        const timeStr = formatTimeShort(prayerTime);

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
  }, [times, permission, enabled, offsetMinutes, sendNotification]);

  // Reset sent notifications at midnight
  useEffect(() => {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const msUntilMidnight = midnight.getTime() - now.getTime();

    const timer = setTimeout(() => {
      sentRef.current.clear();
    }, msUntilMidnight);

    return () => clearTimeout(timer);
  }, []);

  // Check every 30 seconds
  useEffect(() => {
    checkAndNotify();
    const interval = setInterval(checkAndNotify, 30000);
    return () => clearInterval(interval);
  }, [checkAndNotify]);
}
