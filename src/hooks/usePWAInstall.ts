import { useCallback, useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface PWAInstallState {
  /** Whether the install banner should be shown */
  canInstall: boolean;
  /** Whether a native install prompt or iOS manual install is available (ignoring banner dismiss) */
  canTriggerInstall: boolean;
  /** Whether the app is already running as installed PWA */
  isInstalled: boolean;
  /** Whether the device is iOS (needs manual install instructions) */
  isIOS: boolean;
  /** Trigger the native install prompt (Android/desktop) */
  install: () => Promise<boolean>;
  /** Dismiss the banner (persisted in localStorage for 7 days) */
  dismiss: () => void;
  /** Whether the user has dismissed the banner */
  isDismissed: boolean;
}

const DISMISS_KEY = "pwa-install-dismissed";
const DISMISS_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// Capture early beforeinstallprompt events even before React mounts PWAInstallBanner
let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;
let globalInstalled = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e: Event) => {
    e.preventDefault();
    globalDeferredPrompt = e as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener("appinstalled", () => {
    globalInstalled = true;
    globalDeferredPrompt = null;
    notifyListeners();
  });
}

function getIsInstalled(): boolean {
  if (globalInstalled) return true;
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(display-mode: standalone)").matches) return true;
  if ((navigator as unknown as { standalone?: boolean }).standalone) return true;
  return false;
}

function getIsIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

function getIsDismissed(): boolean {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const ts = parseInt(raw, 10);
    if (Date.now() - ts < DISMISS_DURATION_MS) return true;
    localStorage.removeItem(DISMISS_KEY);
    return false;
  } catch {
    return false;
  }
}

export function usePWAInstall(): PWAInstallState {
  const [, forceUpdate] = useState(0);
  const [isDismissed, setIsDismissed] = useState(getIsDismissed);
  const isIOS = getIsIOS();
  const isInstalled = getIsInstalled();

  useEffect(() => {
    const cb = () => forceUpdate((n) => n + 1);
    listeners.add(cb);
    return () => {
      listeners.delete(cb);
    };
  }, []);

  const install = useCallback(async (): Promise<boolean> => {
    if (!globalDeferredPrompt) return false;
    await globalDeferredPrompt.prompt();
    const { outcome } = await globalDeferredPrompt.userChoice;
    globalDeferredPrompt = null;
    if (outcome === "accepted") {
      globalInstalled = true;
      notifyListeners();
      return true;
    }
    notifyListeners();
    return false;
  }, []);

  const dismiss = useCallback(() => {
    setIsDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, Date.now().toString());
    } catch {
      // ignore
    }
  }, []);

  const canTriggerInstall = !isInstalled && (!!globalDeferredPrompt || isIOS);
  const canInstall = canTriggerInstall && !isDismissed;

  return {
    canInstall,
    canTriggerInstall,
    isInstalled,
    isIOS,
    install,
    dismiss,
    isDismissed,
  };
}
