import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_QARI_ID } from "@/lib/quran-audio";
import type {
  AppSettings,
  ThemeMode,
  CalculationMethod,
  ArabicFontSize,
  LocationData,
} from "@/types";

interface SettingsState extends AppSettings {
  setTheme: (theme: ThemeMode) => void;
  setCalculationMethod: (method: CalculationMethod) => void;
  setArabicFontSize: (size: ArabicFontSize) => void;
  setShowLatin: (show: boolean) => void;
  setShowTranslation: (show: boolean) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setLocation: (location: LocationData | null) => void;
  setRamadanMode: (mode: "auto" | "on" | "off") => void;
  setSelectedQari: (qariId: string) => void;
  setHasCompletedOnboarding: (done: boolean) => void;
  reset: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: "system",
  calculationMethod: "kemenag",
  arabicFontSize: "lg",
  showLatin: true,
  showTranslation: true,
  notificationsEnabled: false,
  location: null,
  ramadanMode: "auto",
  selectedQari: DEFAULT_QARI_ID,
  hasCompletedOnboarding: false,
};

let systemMediaQuery: MediaQueryList | null = null;
let systemMediaListener: ((e: MediaQueryListEvent) => void) | null = null;

export function applyTheme(theme: ThemeMode) {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const root = document.documentElement;

  if (systemMediaQuery && systemMediaListener) {
    systemMediaQuery.removeEventListener("change", systemMediaListener);
    systemMediaListener = null;
  }

  if (theme === "system") {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    systemMediaQuery = mq;
    const sync = (isDark: boolean) => {
      root.setAttribute("data-theme", isDark ? "dark" : "light");
    };
    sync(mq.matches);
    systemMediaListener = (e: MediaQueryListEvent) => sync(e.matches);
    mq.addEventListener("change", systemMediaListener);
  } else {
    root.setAttribute("data-theme", theme);
  }
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },

      setCalculationMethod: (calculationMethod) => set({ calculationMethod }),

      setArabicFontSize: (arabicFontSize) => set({ arabicFontSize }),

      setShowLatin: (showLatin) => set({ showLatin }),

      setShowTranslation: (showTranslation) => set({ showTranslation }),

      setNotificationsEnabled: (notificationsEnabled) =>
        set({ notificationsEnabled }),

      setLocation: (location) => set({ location }),

      setRamadanMode: (ramadanMode) => set({ ramadanMode }),

      setSelectedQari: (selectedQari) => set({ selectedQari }),

      setHasCompletedOnboarding: (hasCompletedOnboarding) =>
        set({ hasCompletedOnboarding }),

      reset: () => {
        applyTheme(DEFAULT_SETTINGS.theme);
        set(DEFAULT_SETTINGS);
      },
    }),
    {
      name: "ibadah-settings",
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyTheme(state.theme);
        }
      },
    }
  )
);
