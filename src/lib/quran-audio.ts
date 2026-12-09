/**
 * Quran Audio CDN — uses cdn.islamic.network (reliable global CDN)
 * with verified per-qari bitrates and fallback to equran.id CDN URLs.
 *
 * The islamic.network CDN uses absolute ayah numbers (1-6236).
 */

// Cumulative ayah count before each surah (index 0 = before surah 1 = 0)
// SURAH_OFFSETS[n - 1] = total ayahs in surahs 1..(n - 1)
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
] as const;

const TOTAL_AYAHS = 6236;

/**
 * Convert surah number (1-114) + ayah-in-surah to absolute ayah number (1-6236).
 * Returns null if inputs are out of valid bounds.
 */
export function getAbsoluteAyahNumber(
  surahNumber: number,
  ayahInSurah: number
): number | null {
  if (
    !Number.isInteger(surahNumber) ||
    !Number.isInteger(ayahInSurah) ||
    surahNumber < 1 ||
    surahNumber > 114 ||
    ayahInSurah < 1
  ) {
    return null;
  }
  const start = SURAH_OFFSETS[surahNumber - 1];
  const nextStart =
    surahNumber < 114 ? SURAH_OFFSETS[surahNumber] : TOTAL_AYAHS;
  const maxAyah = nextStart - start;
  if (ayahInSurah > maxAyah) return null;
  return start + ayahInSurah;
}

/** Available reciters on cdn.islamic.network with verified available bitrates */
export interface QariInfo {
  id: string;
  name: string;
  edition: string;
  bitrate: 64 | 128 | 192;
}

export const QARI_LIST: QariInfo[] = [
  { id: "alafasy", name: "Misyari Rasyid Al-Afasy", edition: "ar.alafasy", bitrate: 128 },
  { id: "sudais", name: "Abdurrahman As-Sudais", edition: "ar.abdurrahmaansudais", bitrate: 192 },
  { id: "husary", name: "Mahmoud Khalil Al-Husary", edition: "ar.husary", bitrate: 128 },
  { id: "minshawi", name: "Muhammad Siddiq Al-Minshawi", edition: "ar.minshawi", bitrate: 128 },
  { id: "maher", name: "Maher Al-Muaiqly", edition: "ar.mahermuaiqly", bitrate: 128 },
  { id: "abdulbasit", name: "Abdul Basit Abdul Samad", edition: "ar.abdulbasitmurattal", bitrate: 192 },
];

export const DEFAULT_QARI_ID = "alafasy";

const CDN_BASE = "https://cdn.islamic.network/quran/audio";

/**
 * Get primary audio URL for a specific ayah from cdn.islamic.network.
 */
export function getAyahAudioUrl(
  surahNumber: number,
  ayahInSurah: number,
  qariId: string
): string | null {
  const absoluteNum = getAbsoluteAyahNumber(surahNumber, ayahInSurah);
  if (absoluteNum === null) return null;
  const qari = QARI_LIST.find((q) => q.id === qariId) ?? QARI_LIST[0];
  return `${CDN_BASE}/${qari.bitrate}/${qari.edition}/${absoluteNum}.mp3`;
}

/**
 * Build ordered candidate audio URLs (primary CDN + fallback equran.id audio).
 */
export function getAyahAudioCandidates(
  surahNumber: number,
  ayahInSurah: number,
  qariId: string,
  equranAudio?: Record<string, string>
): string[] {
  const urls: string[] = [];
  const primary = getAyahAudioUrl(surahNumber, ayahInSurah, qariId);
  if (primary) urls.push(primary);

  if (equranAudio) {
    // Prefer Misyari ("05") on equran.id fallback, then any valid URL
    const preferred = equranAudio["05"];
    if (preferred && !urls.includes(preferred)) urls.push(preferred);
    for (const url of Object.values(equranAudio)) {
      if (url && !urls.includes(url)) {
        urls.push(url);
        break;
      }
    }
  }
  return urls;
}
