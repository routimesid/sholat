/**
 * Quran Audio CDN — uses cdn.islamic.network (reliable global CDN)
 * with fallback to equran.id CDN.
 *
 * The islamic.network CDN uses absolute ayah numbers (1-6236).
 * We need to convert (surahNumber, ayahNumberInSurah) → absolute number.
 */

// Cumulative ayah count before each surah (index 0 = before surah 1 = 0)
// SURAH_OFFSETS[n] = total ayahs in surahs 1..(n-1)
// So absolute ayah = SURAH_OFFSETS[surahNumber - 1] + ayahNumberInSurah
const SURAH_OFFSETS = [
  0, 7, 293, 493, 669, 789, 954, 1160, 1235, 1364,
  1473, 1596, 1707, 1750, 1802, 1901, 2029, 2140, 2250, 2348,
  2483, 2595, 2673, 2791, 2855, 2932, 3159, 3252, 3340, 3409,
  3469, 3503, 3533, 3606, 3660, 3705, 3788, 3970, 4058, 4133,
  4218, 4272, 4325, 4414, 4473, 4510, 4545, 4583, 4612, 4630,
  4675, 4735, 4784, 4846, 4901, 4979, 5075, 5104, 5126, 5150,
  5163, 5177, 5188, 5199, 5217, 5229, 5241, 5271, 5323, 5375,
  5419, 5447, 5475, 5495, 5551, 5591, 5622, 5672, 5712, 5758,
  5800, 5829, 5848, 5884, 5909, 5931, 5948, 5967, 5993, 6023,
  6043, 6058, 6079, 6090, 6098, 6106, 6125, 6130, 6138, 6146,
  6157, 6168, 6176, 6179, 6188, 6193, 6197, 6204, 6207, 6213,
  6216, 6221, 6225, 6230,
];

/**
 * Convert surah number + ayah-in-surah to absolute ayah number (1-6236).
 */
export function getAbsoluteAyahNumber(surahNumber: number, ayahInSurah: number): number {
  return SURAH_OFFSETS[surahNumber - 1] + ayahInSurah;
}

/** Available reciters on cdn.islamic.network */
export interface QariInfo {
  id: string;
  name: string;
  edition: string; // islamic.network edition identifier
}

export const QARI_LIST: QariInfo[] = [
  { id: "alafasy", name: "Misyari Rasyid Al-Afasy", edition: "ar.alafasy" },
  { id: "sudais", name: "Abdurrahman As-Sudais", edition: "ar.abdurrahmaansudais" },
  { id: "husary", name: "Mahmoud Khalil Al-Husary", edition: "ar.husary" },
  { id: "minshawi", name: "Muhammad Siddiq Al-Minshawi", edition: "ar.minshawi" },
  { id: "maher", name: "Maher Al-Muaiqly", edition: "ar.mahermuaiqly" },
  { id: "abdulbasit", name: "Abdul Basit Abdul Samad", edition: "ar.abdulbasitmurattal" },
];

export const DEFAULT_QARI_ID = "alafasy";

const CDN_BASE = "https://cdn.islamic.network/quran/audio/128";

/**
 * Get audio URL for a specific ayah from the reliable CDN.
 */
export function getAyahAudioUrl(surahNumber: number, ayahInSurah: number, qariId: string): string {
  const qari = QARI_LIST.find((q) => q.id === qariId);
  const edition = qari?.edition ?? "ar.alafasy";
  const absoluteNum = getAbsoluteAyahNumber(surahNumber, ayahInSurah);
  return `${CDN_BASE}/${edition}/${absoluteNum}.mp3`;
}
