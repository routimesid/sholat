import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Bookmark, BookmarkType } from "@/types";

interface BookmarkState {
  bookmarks: Bookmark[];
  addBookmark: (bookmark: Omit<Bookmark, "id" | "createdAt">) => void;
  removeBookmark: (id: string) => void;
  isBookmarked: (referenceId: string) => boolean;
  getByType: (type: BookmarkType) => Bookmark[];
  clearAll: () => void;
}

export const useBookmarkStore = create<BookmarkState>()(
  persist(
    (set, get) => ({
      bookmarks: [],

      addBookmark: (bookmark) =>
        set((state) => ({
          bookmarks: [
            ...state.bookmarks,
            {
              ...bookmark,
              id: `${bookmark.type}-${bookmark.referenceId}-${Date.now()}`,
              createdAt: Date.now(),
            },
          ],
        })),

      removeBookmark: (id) =>
        set((state) => ({
          bookmarks: state.bookmarks.filter((b) => b.id !== id),
        })),

      isBookmarked: (referenceId) =>
        get().bookmarks.some((b) => b.referenceId === referenceId),

      getByType: (type) =>
        get().bookmarks.filter((b) => b.type === type),

      clearAll: () => set({ bookmarks: [] }),
    }),
    { name: "ibadah-bookmarks" }
  )
);
