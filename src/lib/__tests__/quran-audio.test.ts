import { describe, it, expect } from "vitest";
import {
  getAbsoluteAyahNumber,
  getAyahAudioUrl,
  getAyahAudioCandidates,
  QARI_LIST,
} from "../quran-audio";

describe("quran-audio offsets and CDN URLs", () => {
  it("maps valid surah/ayah coordinates to exact absolute ayah numbers (1–6236)", () => {
    expect(getAbsoluteAyahNumber(1, 1)).toBe(1);
    expect(getAbsoluteAyahNumber(1, 7)).toBe(7);
    expect(getAbsoluteAyahNumber(2, 1)).toBe(8);
    expect(getAbsoluteAyahNumber(2, 255)).toBe(262); // Ayat Kursi
    expect(getAbsoluteAyahNumber(114, 1)).toBe(6231);
    expect(getAbsoluteAyahNumber(114, 6)).toBe(6236);
  });

  it("rejects invalid surah or ayah numbers safely with null", () => {
    expect(getAbsoluteAyahNumber(0, 1)).toBeNull();
    expect(getAbsoluteAyahNumber(115, 1)).toBeNull();
    expect(getAbsoluteAyahNumber(1, 8)).toBeNull(); // Al-Fatihah only has 7 ayahs
    expect(getAbsoluteAyahNumber(114, 7)).toBeNull();
    expect(getAbsoluteAyahNumber(Number.NaN, 1)).toBeNull();
  });

  it("uses verified non-403 bitrates for Sudais and Abdul Basit (192kbps)", () => {
    const sudaisUrl = getAyahAudioUrl(1, 1, "sudais");
    const abdulbasitUrl = getAyahAudioUrl(1, 1, "abdulbasit");
    const alafasyUrl = getAyahAudioUrl(1, 1, "alafasy");

    expect(sudaisUrl).toBe(
      "https://cdn.islamic.network/quran/audio/192/ar.abdurrahmaansudais/1.mp3"
    );
    expect(abdulbasitUrl).toBe(
      "https://cdn.islamic.network/quran/audio/192/ar.abdulbasitmurattal/1.mp3"
    );
    expect(alafasyUrl).toBe(
      "https://cdn.islamic.network/quran/audio/128/ar.alafasy/1.mp3"
    );
    expect(QARI_LIST).toHaveLength(6);
  });

  it("appends equran.id audio fallback candidates after primary CDN", () => {
    const urls = getAyahAudioCandidates(1, 1, "alafasy", {
      "01": "https://cdn.equran.id/audio-partial/Abdullah-Al-Juhany/001001.mp3",
      "05": "https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/001001.mp3",
    });
    expect(urls[0]).toContain("cdn.islamic.network");
    expect(urls[1]).toContain("Misyari-Rasyid-Al-Afasi");
    expect(urls.length).toBeGreaterThanOrEqual(2);
  });
});
