import { useCallback, useEffect, useState } from "react";
import { useSettingsStore } from "@/stores/settings.store";

interface NotificationState {
  isSupported: boolean;
  permission: NotificationPermission | "unsupported";
  requestPermission: () => Promise<void>;
  sendNotification: (title: string, options?: NotificationOptions) => void;
}

/**
 * Checks if the Notification API is available.
 * On iOS 16.4+, notifications are only available when running as installed PWA.
 */
function checkNotificationSupport(): boolean {
  if (typeof window === "undefined") return false;
  if (!("Notification" in window)) return false;
  // Service worker is required for persistent notifications on mobile
  if (!("serviceWorker" in navigator)) return false;
  return true;
}

export function useNotification(): NotificationState {
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const setNotificationsEnabled = useSettingsStore(
    (s) => s.setNotificationsEnabled
  );

  const isSupported = checkNotificationSupport();

  const [permission, setPermission] = useState<
    NotificationPermission | "unsupported"
  >(isSupported ? Notification.permission : "unsupported");

  useEffect(() => {
    if (isSupported) {
      setPermission(Notification.permission);
    }
  }, [isSupported]);

  const requestPermission = useCallback(async () => {
    if (!isSupported) return;

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      setNotificationsEnabled(result === "granted");
    } catch {
      // Some browsers throw on requestPermission
      setPermission("denied");
      setNotificationsEnabled(false);
    }
  }, [isSupported, setNotificationsEnabled]);

  const sendNotification = useCallback(
    (title: string, options?: NotificationOptions) => {
      if (!isSupported || !notificationsEnabled || permission !== "granted") {
        return;
      }

      // Always prefer service worker notifications — required on iOS and
      // more reliable on Android (survives tab close).
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.ready.then((registration) => {
          registration.showNotification(title, {
            icon: "/icons/icon-192.png",
            badge: "/icons/icon-192.png",
            dir: "auto",
            lang: "id",
            vibrate: [200, 100, 200],
            renotify: true,
            ...options,
          });
        }).catch(() => {
          // Fallback to basic Notification if SW fails
          fallbackNotification(title, options);
        });
      } else {
        fallbackNotification(title, options);
      }
    },
    [isSupported, notificationsEnabled, permission]
  );

  return {
    isSupported,
    permission,
    requestPermission,
    sendNotification,
  };
}

function fallbackNotification(title: string, options?: NotificationOptions) {
  try {
    new Notification(title, {
      icon: "/icons/icon-192.png",
      dir: "auto",
      lang: "id",
      ...options,
    });
  } catch {
    // Notification constructor not available (e.g., iOS in-browser)
  }
}
