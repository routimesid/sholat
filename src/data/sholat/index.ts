import type { SholatGuide, SholatGuideMeta } from "./types";

export type { Reading, Step, SholatGuide, SholatGuideMeta } from "./types";

export const SHOLAT_META: SholatGuideMeta[] = [
  {
    id: "subuh",
    name: "Sholat Subuh",
    type: "wajib",
    description:
      "Sholat wajib 2 rakaat yang dikerjakan saat fajar terbit hingga sebelum matahari terbit. Disunnahkan membaca surat-surat panjang dan terdapat doa qunut pada rakaat kedua (menurut madzhab Syafi'i).",
    rakaat: 2,
    icon: "sunrise",
  },
  {
    id: "dzuhur",
    name: "Sholat Dzuhur",
    type: "wajib",
    description:
      "Sholat wajib 4 rakaat yang dikerjakan setelah matahari tergelincir dari tengah langit. Bacaan Al-Fatihah dan surat dibaca dengan suara pelan (sirr).",
    rakaat: 4,
    icon: "sun",
  },
  {
    id: "ashar",
    name: "Sholat Ashar",
    type: "wajib",
    description:
      "Sholat wajib 4 rakaat yang dikerjakan saat bayangan benda sama panjang dengan bendanya hingga sebelum matahari terbenam. Bacaan dibaca dengan suara pelan (sirr). Tata caranya sama dengan sholat Dzuhur.",
    rakaat: 4,
    icon: "cloud-sun",
  },
  {
    id: "maghrib",
    name: "Sholat Maghrib",
    type: "wajib",
    description:
      "Sholat wajib 3 rakaat yang dikerjakan setelah matahari terbenam hingga hilangnya mega merah. Rakaat pertama dan kedua bacaan dikeraskan (jahar), rakaat ketiga dibaca pelan (sirr).",
    rakaat: 3,
    icon: "sunset",
  },
  {
    id: "isya",
    name: "Sholat Isya",
    type: "wajib",
    description:
      "Sholat wajib 4 rakaat yang dikerjakan setelah hilangnya mega merah hingga terbitnya fajar. Rakaat pertama dan kedua bacaan dikeraskan (jahar), rakaat ketiga dan keempat dibaca pelan (sirr).",
    rakaat: 4,
    icon: "moon",
  },
  {
    id: "jumat",
    name: "Sholat Jumat",
    type: "wajib",
    description:
      "Sholat wajib 2 rakaat yang dikerjakan pada hari Jumat setelah khutbah Jumat. Hukumnya fardhu 'ain bagi laki-laki muslim yang baligh, merdeka, dan mukim. Menggantikan sholat Dzuhur pada hari Jumat.",
    rakaat: 2,
    icon: "landmark",
  },
  {
    id: "jenazah",
    name: "Sholat Jenazah",
    type: "sunnah",
    description:
      "Sholat jenazah adalah sholat yang dilakukan untuk mendoakan orang muslim yang telah meninggal dunia. Hukumnya fardhu kifayah — jika sudah ada yang melaksanakan maka gugurlah kewajiban yang lain. Sholat ini dilakukan dengan berdiri tanpa ruku dan sujud, terdiri dari 4 takbir.",
    rakaat: 0,
    rakaatLabel: "4 Takbir · Fardhu Kifayah",
    icon: "list-checks",
  },
  {
    id: "tahajjud",
    name: "Sholat Tahajjud",
    type: "sunnah",
    description:
      "Sholat sunnah malam minimal 2 rakaat yang dikerjakan setelah tidur malam, paling utama di sepertiga malam terakhir. Bacaan dikeraskan (jahar). Disunnahkan memperbanyak bacaan surat yang panjang.",
    rakaat: 2,
    icon: "moon-star",
  },
  {
    id: "dhuha",
    name: "Sholat Dhuha",
    type: "sunnah",
    description:
      "Sholat sunnah minimal 2 rakaat (maksimal 12 rakaat) yang dikerjakan saat matahari sudah naik sekitar satu tombak (sekitar jam 7-8 pagi) hingga sebelum waktu Dzuhur. Dikerjakan per 2 rakaat salam.",
    rakaat: 2,
    icon: "sun-medium",
  },
  {
    id: "rawatib",
    name: "Sholat Rawatib",
    type: "sunnah",
    description:
      "Sholat sunnah yang mengiringi sholat wajib. Rawatib muakkad (12 rakaat): 2 rakaat sebelum Subuh, 4 rakaat sebelum & 2 sesudah Dzuhur, 2 sesudah Maghrib, dan 2 sesudah Isya.",
    rakaat: 12,
    icon: "list-checks",
  },
  {
    id: "witir",
    name: "Sholat Witir",
    type: "sunnah",
    description:
      "Sholat sunnah muakkad dengan jumlah rakaat ganjil (1, 3, 5, 7, 9, atau 11 rakaat), dikerjakan setelah sholat Isya hingga sebelum fajar. Jika 3 rakaat, bisa dikerjakan langsung 3 rakaat satu salam atau 2 rakaat salam lalu 1 rakaat salam.",
    rakaat: 3,
    icon: "star",
  },
  {
    id: "tarawih",
    name: "Sholat Tarawih",
    type: "sunnah",
    description:
      "Sholat sunnah muakkad yang dikerjakan pada malam bulan Ramadan setelah sholat Isya hingga sebelum Subuh. Dilaksanakan sebanyak 8 atau 20 rakaat (per 2 rakaat salam) ditambah witir 3 rakaat. Disunnahkan berjamaah di masjid.",
    rakaat: 8,
    icon: "moon-star",
  },
  {
    id: "eid",
    name: "Sholat Idul Fitri & Idul Adha",
    type: "sunnah",
    description:
      "Sholat sunnah muakkad 2 rakaat yang dikerjakan pada pagi hari raya Idul Fitri (1 Syawal) dan Idul Adha (10 Dzulhijjah). Dilaksanakan setelah matahari terbit setinggi satu tombak hingga sebelum waktu Dzuhur. Terdapat takbir tambahan: 7 kali di rakaat pertama dan 5 kali di rakaat kedua.",
    rakaat: 2,
    icon: "star",
  },
  {
    id: "istikharah",
    name: "Sholat Istikharah",
    type: "sunnah",
    description:
      "Sholat sunnah 2 rakaat untuk memohon petunjuk Allah dalam mengambil keputusan penting. Dikerjakan di luar waktu-waktu terlarang. Setelah salam, baca doa istikharah dengan menyebutkan hajat/keperluannya.",
    rakaat: 2,
    icon: "compass",
  },
];

const SHOLAT_LOADERS: Record<string, () => Promise<{ default: SholatGuide }>> = {
  subuh: () => import("./subuh.json") as Promise<{ default: SholatGuide }>,
  dzuhur: () => import("./dzuhur.json") as Promise<{ default: SholatGuide }>,
  ashar: () => import("./ashar.json") as Promise<{ default: SholatGuide }>,
  maghrib: () => import("./maghrib.json") as Promise<{ default: SholatGuide }>,
  isya: () => import("./isya.json") as Promise<{ default: SholatGuide }>,
  jumat: () => import("./jumat.json") as Promise<{ default: SholatGuide }>,
  jenazah: () => import("./jenazah.json") as Promise<{ default: SholatGuide }>,
  tahajjud: () => import("./tahajjud.json") as Promise<{ default: SholatGuide }>,
  dhuha: () => import("./dhuha.json") as Promise<{ default: SholatGuide }>,
  rawatib: () => import("./rawatib.json") as Promise<{ default: SholatGuide }>,
  witir: () => import("./witir.json") as Promise<{ default: SholatGuide }>,
  tarawih: () => import("./tarawih.json") as Promise<{ default: SholatGuide }>,
  eid: () => import("./eid.json") as Promise<{ default: SholatGuide }>,
  istikharah: () =>
    import("./istikharah.json") as Promise<{ default: SholatGuide }>,
};

export function getSholatMeta(id: string): SholatGuideMeta | undefined {
  return SHOLAT_META.find((g) => g.id === id);
}

export async function loadSholatGuide(id: string): Promise<SholatGuide | null> {
  const loader = SHOLAT_LOADERS[id];
  if (!loader) return null;
  const mod = await loader();
  const meta = getSholatMeta(id);
  return {
    ...mod.default,
    rakaatLabel: mod.default.rakaatLabel ?? meta?.rakaatLabel,
  };
}
