import { create } from "zustand";
import { persist } from "zustand/middleware";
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
  hasCompletedOnboarding: false,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },

      setCalculationMethod: (calculationMethod) =>
        set({ calculationMethod }),

      setArabicFontSize: (arabicFontSize) => set({ arabicFontSize }),

      setShowLatin: (showLatin) => set({ showLatin }),

      setShowTranslation: (showTranslation) => set({ showTranslation }),

      setNotificationsEnabled: (notificationsEnabled) =>
        set({ notificationsEnabled }),

      setLocation: (location) => set({ location }),

      setRamadanMode: (ramadanMode) => set({ ramadanMode }),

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

function applyTheme(theme: ThemeMode) {
  const root = document.documentElement;
  if (theme === "system") {
    root.removeAttribute("data-theme");
  } else {
    root.setAttribute("data-theme", theme);
  }
}
