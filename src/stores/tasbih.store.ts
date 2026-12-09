import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { TasbihPreset } from "@/types";

interface TasbihState {
  count: number;
  targetCount: number;
  activePreset: TasbihPreset | null;
  presets: TasbihPreset[];
  history: { preset: string; count: number; date: number }[];
  increment: () => void;
  reset: () => void;
  setPreset: (preset: TasbihPreset) => void;
  setTargetCount: (count: number) => void;
  saveToHistory: () => void;
  clearHistory: () => void;
}

const DEFAULT_PRESETS: TasbihPreset[] = [
  {
    id: "subhanallah",
    name: "Subhanallah",
    arabic: "سُبْحَانَ اللَّهِ",
    target: 33,
    description: "Maha Suci Allah",
  },
  {
    id: "alhamdulillah",
    name: "Alhamdulillah",
    arabic: "الْحَمْدُ لِلَّهِ",
    target: 33,
    description: "Segala puji bagi Allah",
  },
  {
    id: "allahuakbar",
    name: "Allahu Akbar",
    arabic: "اللَّهُ أَكْبَرُ",
    target: 33,
    description: "Allah Maha Besar",
  },
  {
    id: "lailahaillallah",
    name: "Laa ilaaha illallah",
    arabic: "لَا إِلَهَ إِلَّا اللَّهُ",
    target: 100,
    description: "Tiada Tuhan selain Allah",
  },
  {
    id: "istighfar",
    name: "Astaghfirullah",
    arabic: "أَسْتَغْفِرُ اللَّهَ",
    target: 100,
    description: "Aku memohon ampun kepada Allah",
  },
  {
    id: "shalawat",
    name: "Shalawat",
    arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ",
    target: 100,
    description: "Shalawat atas Nabi Muhammad ﷺ",
  },
];

export const useTasbihStore = create<TasbihState>()(
  persist(
    (set, get) => ({
      count: 0,
      targetCount: 33,
      activePreset: DEFAULT_PRESETS[0],
      presets: DEFAULT_PRESETS,
      history: [],

      increment: () => set((state) => ({ count: state.count + 1 })),

      reset: () => set({ count: 0 }),

      setPreset: (preset) =>
        set({ activePreset: preset, targetCount: preset.target, count: 0 }),

      setTargetCount: (targetCount) =>
        set({ targetCount: Math.max(1, Math.min(10000, targetCount)) }),

      saveToHistory: () => {
        const { count, activePreset } = get();
        if (count > 0 && activePreset) {
          set((state) => ({
            history: [
              { preset: activePreset.name, count, date: Date.now() },
              ...state.history.slice(0, 99),
            ],
          }));
        }
      },

      clearHistory: () => set({ history: [] }),
    }),
    {
      name: "ibadah-tasbih",
      // Persist live count/target/preset so closing PWA mid-dzikir doesn't lose progress;
      // keep presets sourced from code defaults so future preset updates take effect.
      partialize: (state) => ({
        count: state.count,
        targetCount: state.targetCount,
        activePreset: state.activePreset,
        history: state.history,
      }),
    }
  )
);
