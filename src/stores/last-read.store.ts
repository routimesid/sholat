import { create } from "zustand";
import { persist } from "zustand/middleware";

interface LastRead {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  timestamp: number;
}

interface LastReadState {
  lastRead: LastRead | null;
  setLastRead: (data: Omit<LastRead, "timestamp">) => void;
  clearLastRead: () => void;
}

export const useLastReadStore = create<LastReadState>()(
  persist(
    (set) => ({
      lastRead: null,

      setLastRead: (data) =>
        set({ lastRead: { ...data, timestamp: Date.now() } }),

      clearLastRead: () => set({ lastRead: null }),
    }),
    { name: "quran-last-read" },
  ),
);
