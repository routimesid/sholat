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
  suratSelanjutnya: { nomor: number; nama: string; namaLatin: string; jumlahAyat: number } | false;
  suratSebelumnya: { nomor: number; nama: string; namaLatin: string; jumlahAyat: number } | false;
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

async function fetchAPI<T>(endpoint: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${endpoint}`, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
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
  return tempatTurun.toLowerCase() === "mekah" ? "mekah" : "madinah";
}

export async function getSurahList(): Promise<QuranSurah[]> {
  const data = await fetchAPI<RawSurah[]>("/surat");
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
): Promise<QuranSurahDetail> {
  const data = await fetchAPI<RawSurahDetail>(`/surat/${surahNumber}`);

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
): Promise<QuranTafsir> {
  const data = await fetchAPI<RawTafsir>(`/tafsir/${surahNumber}`);
  return {
    number: data.nomor,
    name: data.namaLatin,
    nameArabic: data.nama,
    nameTranslation: data.arti,
    numberOfAyahs: data.jumlahAyat,
    tafsir: data.tafsir,
  };
}
