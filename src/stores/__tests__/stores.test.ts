import { describe, it, expect, beforeEach } from "vitest";
import {
  calculateCurrentStreak,
  type DailyRecord,
} from "../sholat-tracker.store";
import { useBookmarkStore } from "../bookmark.store";
import { useTasbihStore } from "../tasbih.store";

const ALL_DONE = {
  fajr: true,
  dhuhr: true,
  asr: true,
  maghrib: true,
  isha: true,
};

describe("calculateCurrentStreak", () => {
  it("returns consecutive count when today is complete", () => {
    const ref = new Date(2026, 11, 9, 10, 0, 0); // 2026-12-09
    const records: DailyRecord[] = [
      { date: "2026-12-07", prayers: ALL_DONE },
      { date: "2026-12-08", prayers: ALL_DONE },
      { date: "2026-12-09", prayers: ALL_DONE },
    ];
    expect(calculateCurrentStreak(records, ref)).toBe(3);
  });

  it("drops stale streak to 0 when user missed 2+ days", () => {
    const ref = new Date(2026, 11, 9, 10, 0, 0);
    const records: DailyRecord[] = [
      { date: "2026-12-05", prayers: ALL_DONE },
      { date: "2026-12-06", prayers: ALL_DONE },
      { date: "2026-12-07", prayers: ALL_DONE },
    ];
    expect(calculateCurrentStreak(records, ref)).toBe(0);
  });
});

describe("useBookmarkStore", () => {
  beforeEach(() => {
    useBookmarkStore.getState().clearAll();
  });

  it("deduplicates bookmarks with the same type and referenceId", () => {
    const store = useBookmarkStore.getState();
    store.addBookmark({
      type: "hadits",
      referenceId: "hadits-1",
      title: "Hadits 1",
    });
    store.addBookmark({
      type: "hadits",
      referenceId: "hadits-1",
      title: "Hadits 1",
    });
    expect(useBookmarkStore.getState().bookmarks).toHaveLength(1);
    expect(useBookmarkStore.getState().isBookmarked("hadits-1", "hadits")).toBe(
      true
    );
    expect(useBookmarkStore.getState().isBookmarked("hadits-1", "quran")).toBe(
      false
    );
  });
});

describe("useTasbihStore", () => {
  beforeEach(() => {
    useTasbihStore.getState().reset();
    useTasbihStore.getState().clearHistory();
  });

  it("increments, saves to history, and clamps targetCount", () => {
    useTasbihStore.getState().setTargetCount(99);
    expect(useTasbihStore.getState().targetCount).toBe(99);
    useTasbihStore.getState().setTargetCount(0);
    expect(useTasbihStore.getState().targetCount).toBe(1);

    useTasbihStore.getState().increment();
    useTasbihStore.getState().increment();
    expect(useTasbihStore.getState().count).toBe(2);

    useTasbihStore.getState().saveToHistory();
    expect(useTasbihStore.getState().history).toHaveLength(1);
    expect(useTasbihStore.getState().history[0].count).toBe(2);
  });
});
