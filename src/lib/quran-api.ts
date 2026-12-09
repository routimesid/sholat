import type { QuranSurah, QuranSurahDetail, QuranTafsir } from "@/types";

const BASE_URL = "https://equran.id/api/v2";
const FETCH_TIMEOUT_MS = 12000;

interface EQuranResponse<T> {
  code: number;
  message: string;
  data: T;
}

interface RawSurah {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tempatTurun: string;
  arti: string;
  deskripsi: string;
  audioFull: Record<string, string>;
}

interface RawAyat {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
  audio: Record<string, string>;
}

interface RawSurahDetail extends RawSurah {
  ayat: RawAyat[];
  suratSelanjutnya:
    | { nomor: number; nama: string; namaLatin: string; jumlahAyat: number }
    | false;
  suratSebelumnya:
    | { nomor: number; nama: string; namaLatin: string; jumlahAyat: number }
    | false;
}

interface RawTafsir {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tempatTurun: string;
  arti: string;
  deskripsi: string;
  audioFull: Record<string, string>;
  tafsir: { ayat: number; teks: string }[];
}

async function fetchAPI<T>(
  endpoint: string,
  externalSignal?: AbortSignal
): Promise<T> {
  const controller = new AbortController();
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${endpoint}`, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
  if (!res.ok) {
    throw new Error(`Quran API error: ${res.status} ${res.statusText}`);
  }
  const json: EQuranResponse<T> = await res.json();
  if (json.code !== 200) {
    throw new Error(`Quran API returned code ${json.code}`);
  }
  return json.data;
}

function mapRevelationType(tempatTurun: string): "mekah" | "madinah" {
  const lower = tempatTurun.toLowerCase();
  return lower === "mekah" || lower === "makkah" ? "mekah" : "madinah";
}

function assertValidSurahNumber(surahNumber: number): void {
  if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) {
    throw new Error("Nomor surah tidak valid (harus 1–114).");
  }
}

export async function getSurahList(signal?: AbortSignal): Promise<QuranSurah[]> {
  const data = await fetchAPI<RawSurah[]>("/surat", signal);
  return data.map((s) => ({
    number: s.nomor,
    name: s.namaLatin,
    nameArabic: s.nama,
    nameTranslation: s.arti,
    numberOfAyahs: s.jumlahAyat,
    revelationType: mapRevelationType(s.tempatTurun),
    description: s.deskripsi,
    audioFull: s.audioFull,
  }));
}

export async function getSurahDetail(
  surahNumber: number,
  signal?: AbortSignal
): Promise<QuranSurahDetail> {
  assertValidSurahNumber(surahNumber);
  const data = await fetchAPI<RawSurahDetail>(`/surat/${surahNumber}`, signal);

  return {
    number: data.nomor,
    name: data.namaLatin,
    nameArabic: data.nama,
    nameTranslation: data.arti,
    numberOfAyahs: data.jumlahAyat,
    revelationType: mapRevelationType(data.tempatTurun),
    description: data.deskripsi,
    audioFull: data.audioFull,
    ayahs: data.ayat.map((a) => ({
      numberInSurah: a.nomorAyat,
      text: a.teksArab,
      latin: a.teksLatin,
      translation: a.teksIndonesia,
      audio: a.audio,
    })),
    nextSurah: data.suratSelanjutnya
      ? {
          number: data.suratSelanjutnya.nomor,
          name: data.suratSelanjutnya.namaLatin,
          nameArabic: data.suratSelanjutnya.nama,
          numberOfAyahs: data.suratSelanjutnya.jumlahAyat,
        }
      : undefined,
    prevSurah: data.suratSebelumnya
      ? {
          number: data.suratSebelumnya.nomor,
          name: data.suratSebelumnya.namaLatin,
          nameArabic: data.suratSebelumnya.nama,
          numberOfAyahs: data.suratSebelumnya.jumlahAyat,
        }
      : undefined,
  };
}

export async function getSurahTafsir(
  surahNumber: number,
  signal?: AbortSignal
): Promise<QuranTafsir> {
  assertValidSurahNumber(surahNumber);
  const data = await fetchAPI<RawTafsir>(`/tafsir/${surahNumber}`, signal);
  return {
    number: data.nomor,
    name: data.namaLatin,
    nameArabic: data.nama,
    nameTranslation: data.arti,
    numberOfAyahs: data.jumlahAyat,
    tafsir: data.tafsir,
  };
}
