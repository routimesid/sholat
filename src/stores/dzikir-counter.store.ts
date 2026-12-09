import { create } from "zustand";
import { persist } from "zustand/middleware";

interface DzikirProgress {
  categoryId: string;
  counts: Record<string, number>;      // itemId -> count
  completed: string[];                  // completed itemIds
  lastUpdated: number;
}

interface DzikirCounterState {
  progress: DzikirProgress[];
  getProgress: (categoryId: string) => DzikirProgress | undefined;
  setCount: (categoryId: string, itemId: string, count: number) => void;
  markCompleted: (categoryId: string, itemId: string) => void;
  resetCategory: (categoryId: string) => void;
}

export const useDzikirCounterStore = create<DzikirCounterState>()(
  persist(
    (set, get) => ({
      progress: [],

      getProgress: (categoryId) =>
        get().progress.find((p) => p.categoryId === categoryId),

      setCount: (categoryId, itemId, count) =>
        set((state) => {
          const existing = state.progress.find((p) => p.categoryId === categoryId);
          if (existing) {
            return {
              progress: state.progress.map((p) =>
                p.categoryId === categoryId
                  ? { ...p, counts: { ...p.counts, [itemId]: count }, lastUpdated: Date.now() }
                  : p
              ),
            };
          }
          return {
            progress: [
              ...state.progress,
              { categoryId, counts: { [itemId]: count }, completed: [], lastUpdated: Date.now() },
            ],
          };
        }),

      markCompleted: (categoryId, itemId) =>
        set((state) => {
          const existing = state.progress.find((p) => p.categoryId === categoryId);
          if (existing) {
            return {
              progress: state.progress.map((p) =>
                p.categoryId === categoryId
                  ? {
                      ...p,
                      completed: p.completed.includes(itemId)
                        ? p.completed
                        : [...p.completed, itemId],
                      lastUpdated: Date.now(),
                    }
                  : p
              ),
            };
          }
          return {
            progress: [
              ...state.progress,
              { categoryId, counts: {}, completed: [itemId], lastUpdated: Date.now() },
            ],
          };
        }),

      resetCategory: (categoryId) =>
        set((state) => ({
          progress: state.progress.filter((p) => p.categoryId !== categoryId),
        })),
    }),
    { name: "ibadah-dzikir-counter" }
  )
);
