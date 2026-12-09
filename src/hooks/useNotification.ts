import { useCallback, useState } from "react";
import { useSettingsStore } from "@/stores/settings.store";

interface ExtendedNotificationOptions extends NotificationOptions {
  vibrate?: number[];
  renotify?: boolean;
}

interface NotificationState {
  isSupported: boolean;
  permission: NotificationPermission | "unsupported";
  requestPermission: () => Promise<NotificationPermission | "unsupported">;
  sendNotification: (title: string, options?: ExtendedNotificationOptions) => void;
}

/**
 * Checks if the Notification API is available.
 * On iOS 16.4+, notifications are only available when running as installed PWA.
 */
function checkNotificationSupport(): boolean {
  if (typeof window === "undefined") return false;
  if (!("Notification" in window)) return false;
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
  >(() => (isSupported ? Notification.permission : "unsupported"));

  const requestPermission = useCallback(async (): Promise<
    NotificationPermission | "unsupported"
  > => {
    if (!isSupported) return "unsupported";

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      setNotificationsEnabled(result === "granted");
      return result;
    } catch {
      setPermission("denied");
      setNotificationsEnabled(false);
      return "denied";
    }
  }, [isSupported, setNotificationsEnabled]);

  const sendNotification = useCallback(
    (title: string, options?: ExtendedNotificationOptions) => {
      if (!isSupported || !notificationsEnabled || permission !== "granted") {
        return;
      }

      // Prefer Service Worker notifications when an active SW controls this page
      // (required on iOS/Android PWAs). If no SW is active (e.g. dev mode),
      // avoid hanging indefinitely on navigator.serviceWorker.ready.
      if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
        const swOptions: ExtendedNotificationOptions = {
          icon: "/icons/icon-192.png",
          badge: "/icons/icon-192.png",
          dir: "auto",
          lang: "id",
          vibrate: [200, 100, 200],
          renotify: true,
          ...options,
        };
        navigator.serviceWorker.ready
          .then((registration) =>
            registration.showNotification(title, swOptions)
          )
          .catch(() => {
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

function fallbackNotification(
  title: string,
  options?: ExtendedNotificationOptions
) {
  try {
    // Strip SW-only fields before passing to Window Notification constructor
    const { vibrate: _v, renotify: _r, ...standardOptions } = options ?? {};
    void _v;
    void _r;
    new Notification(title, {
      icon: "/icons/icon-192.png",
      dir: "auto",
      lang: "id",
      ...standardOptions,
    });
  } catch {
    // Notification constructor not available (e.g., iOS Safari in-browser)
  }
}
