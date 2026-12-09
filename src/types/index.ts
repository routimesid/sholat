/* ============================================================
   TYPE DEFINITIONS — Tuntunan Ibadah Islam
   ============================================================ */

// ---- Prayer Times ----

export interface PrayerTimeData {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
}

export type PrayerName =
  | "fajr"
  | "sunrise"
  | "dhuhr"
  | "asr"
  | "maghrib"
  | "isha";

export const PRAYER_NAMES_ID: Record<PrayerName, string> = {
  fajr: "Subuh",
  sunrise: "Terbit",
  dhuhr: "Dzuhur",
  asr: "Ashar",
  maghrib: "Maghrib",
  isha: "Isya",
};

export interface LocationData {
  latitude: number;
  longitude: number;
  city?: string;
  district?: string;
  province?: string;
  country?: string;
  displayName?: string;
}

// ---- Sholat Guide ----

export type SholatType = "wajib" | "sunnah";

export interface SholatGuideMeta {
  id: string;
  name: string;
  type: SholatType;
  description: string;
  rakaat: number;
  rakaatLabel?: string;
  icon: string;
}

export interface SholatGuide extends SholatGuideMeta {
  steps: SholatStep[];
}

export interface SholatStep {
  order: number;
  name: string;
  description: string;
  image?: string;
  audio?: string;
  readings: SholatReading[];
}

export interface SholatReading {
  id: string;
  name: string;
  arabic: string;
  latin: string;
  translation: string;
  note?: string;
}

// ---- Wudhu ----

export interface WudhuStep {
  order: number;
  name: string;
  description: string;
  image?: string;
  doa?: {
    arabic: string;
    latin: string;
    translation: string;
  };
}

// ---- Dzikir & Doa ----

export type DzikirCategory =
  | "setelah-sholat"
  | "pagi"
  | "petang"
  | "harian"
  | "tidur"
  | "makan"
  | "bepergian"
  | "lainnya";

export interface Dzikir {
  id: string;
  category: DzikirCategory;
  title: string;
  arabic: string;
  latin: string;
  translation: string;
  count: number;
  source: string;
  note?: string;
}

export interface DoaCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
  items: Dzikir[];
}

// ---- Al-Quran ----

export interface QuranSurah {
  number: number;
  name: string;
  nameArabic: string;
  nameTranslation: string;
  numberOfAyahs: number;
  revelationType: "mekah" | "madinah";
  description?: string;
  audioFull?: Record<string, string>;
}

export interface QuranAyah {
  numberInSurah: number;
  text: string;
  latin: string;
  translation: string;
  audio: Record<string, string>;
}

export interface SurahNavInfo {
  number: number;
  name: string;
  nameArabic: string;
  numberOfAyahs: number;
}

export interface QuranSurahDetail extends QuranSurah {
  ayahs: QuranAyah[];
  nextSurah?: SurahNavInfo;
  prevSurah?: SurahNavInfo;
}

export interface QuranTafsir {
  number: number;
  name: string;
  nameArabic: string;
  nameTranslation: string;
  numberOfAyahs: number;
  tafsir: { ayat: number; teks: string }[];
}

// ---- Tasbih ----

export interface TasbihPreset {
  id: string;
  name: string;
  arabic: string;
  target: number;
  description?: string;
}

// ---- Bookmark ----

export type BookmarkType =
  | "quran"
  | "dzikir"
  | "doa"
  | "sholat"
  | "tahlil"
  | "hadits";

export interface Bookmark {
  id: string;
  type: BookmarkType;
  referenceId: string;
  title: string;
  subtitle?: string;
  ayahNumber?: number;
  ayahText?: string;
  createdAt: number;
}

// ---- Hijri Calendar ----

export interface HijriDate {
  day: number;
  month: number;
  monthName: string;
  monthNameAr: string;
  year: number;
  weekday: string;
  weekdayAr: string;
  holidays: string[];
  gregorianDate?: string;
  gregorianWeekdayIndex?: number; // 0 = Sunday .. 6 = Saturday
}

// ---- Zakat ----

export type ZakatType = "maal" | "fitrah" | "emas" | "perak" | "perdagangan";

export interface ZakatCalculation {
  type: ZakatType;
  total: number;
  nisab: number;
  isWajib: boolean;
  zakatAmount: number;
}

// ---- Settings ----

export type ThemeMode = "light" | "dark" | "system";
export type CalculationMethod =
  | "kemenag"
  | "mwl"
  | "isna"
  | "egypt"
  | "makkah"
  | "karachi";
export type ArabicFontSize = "sm" | "base" | "lg" | "xl" | "2xl";

export interface AppSettings {
  theme: ThemeMode;
  calculationMethod: CalculationMethod;
  arabicFontSize: ArabicFontSize;
  showLatin: boolean;
  showTranslation: boolean;
  notificationsEnabled: boolean;
  location: LocationData | null;
  ramadanMode: "auto" | "on" | "off";
  selectedQari: string;
  hasCompletedOnboarding: boolean;
}

// ---- API Response ----

export interface ApiResponse<T> {
  data: T;
  isLoading: boolean;
  error: string | null;
}
