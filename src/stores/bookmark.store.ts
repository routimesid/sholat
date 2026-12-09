import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Bookmark, BookmarkType } from "@/types";

interface BookmarkState {
  bookmarks: Bookmark[];
  addBookmark: (bookmark: Omit<Bookmark, "id" | "createdAt">) => void;
  removeBookmark: (id: string) => void;
  isBookmarked: (referenceId: string, type?: BookmarkType) => boolean;
  getByType: (type: BookmarkType) => Bookmark[];
  clearAll: () => void;
}

export const useBookmarkStore = create<BookmarkState>()(
  persist(
    (set, get) => ({
      bookmarks: [],

      addBookmark: (bookmark) =>
        set((state) => {
          // Prevent duplicate bookmarks for the same type + referenceId
          const exists = state.bookmarks.some(
            (b) =>
              b.type === bookmark.type &&
              b.referenceId === bookmark.referenceId
          );
          if (exists) return state;

          return {
            bookmarks: [
              ...state.bookmarks,
              {
                ...bookmark,
                id: `${bookmark.type}-${bookmark.referenceId}-${Date.now()}`,
                createdAt: Date.now(),
              },
            ],
          };
        }),

      removeBookmark: (id) =>
        set((state) => ({
          bookmarks: state.bookmarks.filter((b) => b.id !== id),
        })),

      isBookmarked: (referenceId, type) =>
        get().bookmarks.some(
          (b) =>
            b.referenceId === referenceId && (type ? b.type === type : true)
        ),

      getByType: (type) => get().bookmarks.filter((b) => b.type === type),

      clearAll: () => set({ bookmarks: [] }),
    }),
    {
      name: "ibadah-bookmarks",
      version: 2,
      migrate: (persisted: unknown) => {
        const state = persisted as { bookmarks?: Bookmark[] } | undefined;
        if (!state?.bookmarks) return { bookmarks: [] };
        // Migrate legacy hadits bookmarks saved under type "doa" → "hadits"
        return {
          bookmarks: state.bookmarks.map((b) =>
            b.type === "doa" && b.referenceId.startsWith("hadits-")
              ? { ...b, type: "hadits" as const }
              : b
          ),
        };
      },
    }
  )
);
