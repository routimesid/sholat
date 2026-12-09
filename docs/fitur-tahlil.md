# Plan: Fitur Tahlil

## Ringkasan

Menambahkan fitur **Tahlil** — panduan bacaan tahlil lengkap dengan teks Arab, Latin, terjemahan, jumlah pengulangan, dan **link langsung ke surat-surat Al-Quran terkait** yang sudah tersedia di aplikasi.

Tahlil adalah rangkaian doa dan bacaan Al-Quran yang biasa dibaca untuk mendoakan orang yang telah meninggal dunia, sering dilakukan dalam tradisi umat Islam Indonesia.

---

## Daftar Isi

1. [Susunan Bacaan Tahlil](#1-susunan-bacaan-tahlil)
2. [Struktur Data](#2-struktur-data)
3. [Halaman & Routing](#3-halaman--routing)
4. [Komponen & UI](#4-komponen--ui)
5. [Integrasi Link Al-Quran](#5-integrasi-link-al-quran)
6. [Integrasi Navigasi](#6-integrasi-navigasi)
7. [Daftar File yang Dibuat/Diubah](#7-daftar-file-yang-dibuatdiubah)
8. [Tahapan Implementasi](#8-tahapan-implementasi)

---

## 1. Susunan Bacaan Tahlil

Urutan bacaan tahlil standar yang akan diimplementasikan:

| # | Bacaan | Surat/Ayat | Pengulangan | Link Quran |
|---|--------|------------|-------------|------------|
| 1 | Hadhrah / Al-Fatihah | QS 1:1-7 | 1× | `/quran/1` |
| 2 | Surat Al-Ikhlas | QS 112:1-4 | 3× | `/quran/112` |
| 3 | Surat Al-Falaq | QS 113:1-5 | 1× | `/quran/113` |
| 4 | Surat An-Nas | QS 114:1-6 | 1× | `/quran/114` |
| 5 | Al-Fatihah (kedua) | QS 1:1-7 | 1× | `/quran/1` |
| 6 | Awal Surat Al-Baqarah | QS 2:1-5 | 1× | `/quran/2#ayah-1` |
| 7 | Ayat Kursi | QS 2:255 | 1× | `/quran/2/ayah/255` |
| 8 | Akhir Surat Al-Baqarah | QS 2:284-286 | 1× | `/quran/2#ayah-284` |
| 9 | Surat Hud ayat 73 | QS 11:73 | 1× | `/quran/11/ayah/73` |
| 10 | Surat Al-Ahzab ayat 33 | QS 33:33 | 1× | `/quran/33/ayah/33` |
| 11 | Surat Al-Ahzab ayat 56 | QS 33:56 | 1× | `/quran/33/ayah/56` |
| 12 | Shalawat Nabi | — | 3× | — |
| 13 | Tahlil (Laa ilaaha illallah) | — | 100× / 33× | — |
| 14 | Dzikir & Tasbih | — | 33× | — |
| 15 | Doa Tahlil | — | 1× | — |

---

## 2. Struktur Data

### File: `src/data/tahlil.json`

Mengikuti pola hybrid antara **sholat guide** (step-based, sequential) dan **dzikir** (dengan counter). Ditambahkan field `quranLink` untuk deep-link ke halaman Al-Quran.

```jsonc
{
  "id": "tahlil",
  "name": "Tahlil",
  "description": "Rangkaian bacaan doa untuk mendoakan orang yang telah meninggal dunia",
  "icon": "heart-handshake",
  "sections": [
    {
      "id": "hadhrah",
      "order": 1,
      "name": "Hadhrah / Pembuka",
      "description": "Membaca Al-Fatihah sebagai pembuka",
      "items": [
        {
          "id": "hadhrah-fatihah",
          "name": "Surat Al-Fatihah",
          "arabic": "بِسْمِ اللَّهِ الرَّحْمَـٰنِ الرَّحِيمِ ...",
          "latin": "Bismillāhir-raḥmānir-raḥīm ...",
          "translation": "Dengan nama Allah Yang Maha Pengasih ...",
          "count": 1,
          "source": "QS. Al-Fatihah [1]: 1-7",
          "quranLink": {
            "surah": 1,
            "ayah": null,
            "label": "Baca di Al-Quran"
          }
        }
      ]
    },
    {
      "id": "surat-pendek",
      "order": 2,
      "name": "Surat-surat Pendek",
      "description": "Membaca Al-Ikhlas 3×, Al-Falaq 1×, An-Nas 1×",
      "items": [
        {
          "id": "al-ikhlas",
          "name": "Surat Al-Ikhlas",
          "arabic": "...",
          "latin": "...",
          "translation": "...",
          "count": 3,
          "source": "QS. Al-Ikhlas [112]: 1-4",
          "quranLink": { "surah": 112, "ayah": null, "label": "Baca di Al-Quran" }
        },
        {
          "id": "al-falaq",
          "name": "Surat Al-Falaq",
          "arabic": "...",
          "latin": "...",
          "translation": "...",
          "count": 1,
          "source": "QS. Al-Falaq [113]: 1-5",
          "quranLink": { "surah": 113, "ayah": null, "label": "Baca di Al-Quran" }
        },
        {
          "id": "an-nas",
          "name": "Surat An-Nas",
          "arabic": "...",
          "latin": "...",
          "translation": "...",
          "count": 1,
          "source": "QS. An-Nas [114]: 1-6",
          "quranLink": { "surah": 114, "ayah": null, "label": "Baca di Al-Quran" }
        }
      ]
    },
    {
      "id": "ayat-pilihan",
      "order": 3,
      "name": "Ayat-ayat Pilihan",
      "description": "Awal Al-Baqarah, Ayat Kursi, Akhir Al-Baqarah, dll.",
      "items": [
        {
          "id": "awal-baqarah",
          "name": "Awal Surat Al-Baqarah",
          "arabic": "...",
          "latin": "...",
          "translation": "...",
          "count": 1,
          "source": "QS. Al-Baqarah [2]: 1-5",
          "quranLink": { "surah": 2, "ayah": 1, "label": "Baca ayat 1-5" }
        },
        {
          "id": "ayat-kursi",
          "name": "Ayat Kursi",
          "arabic": "...",
          "latin": "...",
          "translation": "...",
          "count": 1,
          "source": "QS. Al-Baqarah [2]: 255",
          "quranLink": { "surah": 2, "ayah": 255, "label": "Baca Ayat Kursi" }
        },
        {
          "id": "akhir-baqarah",
          "name": "Akhir Surat Al-Baqarah",
          "arabic": "...",
          "latin": "...",
          "translation": "...",
          "count": 1,
          "source": "QS. Al-Baqarah [2]: 284-286",
          "quranLink": { "surah": 2, "ayah": 284, "label": "Baca ayat 284-286" }
        },
        {
          "id": "hud-73",
          "name": "Surat Hud ayat 73",
          "arabic": "...",
          "latin": "...",
          "translation": "...",
          "count": 1,
          "source": "QS. Hud [11]: 73",
          "quranLink": { "surah": 11, "ayah": 73, "label": "Baca di Al-Quran" }
        },
        {
          "id": "ahzab-33",
          "name": "Surat Al-Ahzab ayat 33",
          "arabic": "...",
          "latin": "...",
          "translation": "...",
          "count": 1,
          "source": "QS. Al-Ahzab [33]: 33",
          "quranLink": { "surah": 33, "ayah": 33, "label": "Baca di Al-Quran" }
        },
        {
          "id": "ahzab-56",
          "name": "Surat Al-Ahzab ayat 56",
          "arabic": "...",
          "latin": "...",
          "translation": "...",
          "count": 1,
          "source": "QS. Al-Ahzab [33]: 56",
          "quranLink": { "surah": 33, "ayah": 56, "label": "Baca di Al-Quran" }
        }
      ]
    },
    {
      "id": "shalawat",
      "order": 4,
      "name": "Shalawat Nabi",
      "description": "Membaca shalawat atas Nabi Muhammad SAW",
      "items": [
        {
          "id": "shalawat-nabi",
          "name": "Shalawat Ibrahimiyyah",
          "arabic": "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ ...",
          "latin": "Allāhumma ṣalli 'alā Muḥammad ...",
          "translation": "Ya Allah, limpahkanlah rahmat atas Nabi Muhammad ...",
          "count": 3,
          "source": "HR. Bukhari & Muslim",
          "quranLink": null
        }
      ]
    },
    {
      "id": "tahlil-dzikir",
      "order": 5,
      "name": "Tahlil & Dzikir",
      "description": "Membaca tahlil dan dzikir",
      "items": [
        {
          "id": "tahlil-100",
          "name": "Tahlil",
          "arabic": "لَا إِلَـٰهَ إِلَّا اللَّهُ",
          "latin": "Lā ilāha illallāh",
          "translation": "Tiada tuhan selain Allah",
          "count": 100,
          "source": "HR. Bukhari & Muslim",
          "quranLink": null
        },
        {
          "id": "tasbih-tahmid-takbir",
          "name": "Tasbih, Tahmid, Takbir",
          "arabic": "سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَاللَّهُ أَكْبَرُ",
          "latin": "Subḥānallāh wal-ḥamdu lillāh wallāhu akbar",
          "translation": "Maha Suci Allah, segala puji bagi Allah, Allah Maha Besar",
          "count": 33,
          "source": "HR. Muslim",
          "quranLink": null
        }
      ]
    },
    {
      "id": "doa-tahlil",
      "order": 6,
      "name": "Doa Tahlil",
      "description": "Doa penutup tahlil",
      "items": [
        {
          "id": "doa-penutup",
          "name": "Doa Tahlil (Penutup)",
          "arabic": "...",
          "latin": "...",
          "translation": "...",
          "count": 1,
          "source": "Doa Ma'tsur",
          "quranLink": null
        }
      ]
    }
  ]
}
```

### Type Definition

Tambahkan di `src/data/tahlil.json` lalu buat interface jika perlu, atau cukup infer dari JSON. Jika ingin type-safe:

```typescript
// src/types/index.ts (tambahan)
interface TahlilQuranLink {
  surah: number;
  ayah: number | null;
  label: string;
}

interface TahlilItem {
  id: string;
  name: string;
  arabic: string;
  latin: string;
  translation: string;
  count: number;
  source: string;
  quranLink: TahlilQuranLink | null;
}

interface TahlilSection {
  id: string;
  order: number;
  name: string;
  description: string;
  items: TahlilItem[];
}

interface TahlilData {
  id: string;
  name: string;
  description: string;
  icon: string;
  sections: TahlilSection[];
}
```

---

## 3. Halaman & Routing

### Route Baru

| Route | Page | Deskripsi |
|-------|------|-----------|
| `/tahlil` | `TahlilPage.tsx` | Halaman panduan tahlil (single page, bukan list/detail) |

Tahlil hanya satu panduan (tidak seperti sholat yang punya banyak jenis), maka cukup **satu halaman** langsung menampilkan seluruh bacaan per section.

### Registrasi Route

```typescript
// src/app/router.tsx (tambahan)
{
  path: "tahlil",
  lazy: () => import("@/pages/TahlilPage"),
},
```

---

## 4. Komponen & UI

### `TahlilPage.tsx` — Layout

Mengadopsi pola **DzikirDetailPage** (counter per item + progress) dikombinasikan dengan grouping **section** seperti SholatDetailPage (steps).

```
TahlilPage
├── AppBar (variant="detail", title="Tahlil", showBack, bookmark action)
├── Header Card
│   ├── Deskripsi singkat tahlil
│   └── Progress bar (X/Y item selesai)
├── Section Loop (sections[])
│   ├── Section Header (order badge + name + description)
│   └── Item Cards (items[])
│       ├── Item name + count badge
│       ├── ArabicText (arabic)
│       ├── Latin (toggle via settings)
│       ├── Translation (toggle via settings)
│       ├── Source label
│       ├── 🔗 Link Al-Quran (jika quranLink !== null)  ← FITUR BARU
│       └── Counter button (jika count > 1)
└── Tombol Reset (jika ada progress)
```

### Komponen yang Direuse

| Komponen | Dari | Fungsi |
|----------|------|--------|
| `AppBar` | `@/components/layout/AppBar` | Header halaman |
| `ArabicText` | `@/components/ui/ArabicText` | Render teks Arab RTL |
| `Badge` | `@/components/ui/Badge` | Badge section order & counter |
| `Card` | `@/components/ui/Card` | Container item |
| `useDzikirCounterStore` | `@/stores/dzikir-counter.store` | Reuse counter logic (category = "tahlil") |
| `useBookmarkStore` | `@/stores/bookmark.store` | Bookmark tahlil |
| `useSettingsStore` | `@/stores/settings.store` | showLatin, showTranslation toggle |

### Komponen Baru: Tombol Link Al-Quran

Inline di TahlilPage atau extract jika berguna di tempat lain:

```tsx
// Inline di TahlilPage
function QuranLinkButton({ quranLink }: { quranLink: TahlilQuranLink }) {
  const navigate = useNavigate();
  
  const handleClick = () => {
    if (quranLink.ayah) {
      navigate(`/quran/${quranLink.surah}/ayah/${quranLink.ayah}`);
    } else {
      navigate(`/quran/${quranLink.surah}`);
    }
  };

  return (
    <button
      onClick={handleClick}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium 
                 bg-emerald-600/10 text-emerald-700 rounded-lg 
                 hover:bg-emerald-600/15 transition-colors active:scale-95"
    >
      <BookOpenText className="w-3.5 h-3.5" />
      {quranLink.label}
    </button>
  );
}
```

---

## 5. Integrasi Link Al-Quran

### Mapping Surat Terkait

Semua surat yang direferensikan dalam tahlil dan link dalam aplikasi:

| Surat/Ayat | Route Tujuan | Navigasi |
|-------------|-------------|----------|
| Al-Fatihah (1) | `/quran/1` | Buka full surah |
| Al-Baqarah 1-5 | `/quran/2/ayah/1` | Buka ayat 1, scroll manual |
| Al-Baqarah 255 (Ayat Kursi) | `/quran/2/ayah/255` | Buka per-ayat view |
| Al-Baqarah 284-286 | `/quran/2#ayah-284` | Buka surah, scroll ke ayat 284 |
| Hud 73 | `/quran/11/ayah/73` | Buka per-ayat view |
| Al-Ahzab 33 | `/quran/33/ayah/33` | Buka per-ayat view |
| Al-Ahzab 56 | `/quran/33/ayah/56` | Buka per-ayat view |
| Al-Ikhlas (112) | `/quran/112` | Buka full surah |
| Al-Falaq (113) | `/quran/113` | Buka full surah |
| An-Nas (114) | `/quran/114` | Buka full surah |

**Strategi navigasi:**
- **Surat pendek** (Al-Fatihah, Al-Ikhlas, Al-Falaq, An-Nas) → buka full surah (`/quran/:surah`)
- **Ayat spesifik** (Ayat Kursi, Hud 73, Al-Ahzab 33/56) → buka per-ayat view (`/quran/:surah/ayah/:ayah`)
- **Range ayat** (Al-Baqarah 1-5, 284-286) → buka surah dengan hash scroll (`/quran/:surah#ayah-:startAyah`)

---

## 6. Integrasi Navigasi

### MorePage — Tambah Menu Item

```typescript
// Di MENU_ITEMS array di MorePage.tsx
{
  to: "/tahlil",
  icon: HeartHandshake,  // lucide icon
  label: "Tahlil",
  description: "Panduan bacaan tahlil lengkap",
  color: "bg-pink-600/15 text-pink-600",
},
```

Posisi: di bawah "Panduan Wudhu" dan di atas "Pengaturan" (karena sama-sama panduan ibadah).

### Bookmark Support

Reuse `useBookmarkStore` dengan type baru:

```typescript
addBookmark({
  type: "tahlil",   // tambah type baru di BookmarkType
  referenceId: "tahlil",
  title: "Tahlil",
  subtitle: "Panduan bacaan tahlil",
});
```

---

## 7. Daftar File yang Dibuat/Diubah

### File Baru

| File | Deskripsi |
|------|-----------|
| `src/data/tahlil.json` | Data bacaan tahlil lengkap (arab, latin, terjemahan, quranLink) |
| `src/pages/TahlilPage.tsx` | Halaman panduan tahlil |

### File Diubah

| File | Perubahan |
|------|-----------|
| `src/app/router.tsx` | Tambah route `/tahlil` → lazy `TahlilPage` |
| `src/pages/MorePage.tsx` | Tambah menu item Tahlil di `MENU_ITEMS` |
| `src/types/index.ts` | Tambah type `TahlilQuranLink`, `TahlilItem`, `TahlilSection` (opsional) |
| `src/stores/bookmark.store.ts` | Tambah `"tahlil"` ke union type BookmarkType (jika belum generic) |

---

## 8. Tahapan Implementasi

### Tahap 1: Data ✅
1. ✅ Buat `src/data/tahlil.json` — 14 section, 20 item, bacaan Arab/Latin/terjemahan lengkap
2. ✅ `quranLink` terisi untuk semua 11 item yang merujuk Al-Quran (7 surat/ayat unik)
3. ✅ Teks Arab lengkap untuk seluruh bacaan

### Tahap 2: Page & Route ✅
4. ✅ `src/pages/TahlilPage.tsx` — hybrid DzikirDetailPage + section grouping
5. ✅ Section grouping (numbered badge), counter per item, progress bar global
6. ✅ Tombol link Al-Quran (emerald green, `BookOpenText` icon, navigate ke surah/ayat)
7. ✅ Route `/tahlil` di `src/app/router.tsx` dengan lazy loading

### Tahap 3: Integrasi ✅
8. ✅ Menu item Tahlil (icon `HeartHandshake`, pink) di `MorePage.tsx` — setelah Panduan Wudhu
9. ✅ `BookmarkType` di `src/types/index.ts` — ditambahkan `"tahlil"`
10. ✅ TypeScript type check: zero errors
11. ✅ Vite production build: success, `TahlilPage` chunk 29.39 kB (9.49 kB gzip)

---

## Hasil Implementasi

### File Baru (2)
| File | Ukuran | Isi |
|------|--------|-----|
| `src/data/tahlil.json` | ~17 KB | 14 section, 20 bacaan lengkap (Arab, Latin, terjemahan), 11 quranLink |
| `src/pages/TahlilPage.tsx` | ~6 KB | Halaman tahlil dengan section grouping, counter, progress, quranLink |

### File Diubah (3)
| File | Perubahan |
|------|-----------|
| `src/app/router.tsx` | +lazy import TahlilPage, +route `/tahlil` |
| `src/pages/MorePage.tsx` | +import HeartHandshake, +menu item Tahlil |
| `src/types/index.ts` | +`"tahlil"` di BookmarkType union |

### Konten Tahlil (14 Section, 20 Item)
| # | Section | Item | Count | Quran Link |
|---|---------|------|-------|------------|
| 1 | Hadhrah / Tawassul | Al-Fatihah | 1× | ✅ `/quran/1` |
| 2 | Surat Al-Ikhlas | Al-Ikhlas | 3× | ✅ `/quran/112` |
| 3 | Surat Al-Falaq | Al-Falaq | 1× | ✅ `/quran/113` |
| 4 | Surat An-Nas | An-Nas | 1× | ✅ `/quran/114` |
| 5 | Al-Fatihah (Kedua) | Al-Fatihah | 1× | ✅ `/quran/1` |
| 6 | Awal Al-Baqarah | Ayat 1-5 | 1× | ✅ `/quran/2/ayah/1` |
| 7 | Ayat Kursi | Al-Baqarah 255 | 1× | ✅ `/quran/2/ayah/255` |
| 8 | Akhir Al-Baqarah | Ayat 284, 285, 286 | 1× each | ✅ `/quran/2/ayah/284..286` |
| 9 | Hud ayat 73 | QS 11:73 | 1× | ✅ `/quran/11/ayah/73` |
| 10 | Al-Ahzab ayat 33 | QS 33:33 | 1× | ✅ `/quran/33/ayah/33` |
| 11 | Al-Ahzab ayat 56 | QS 33:56 | 1× | ✅ `/quran/33/ayah/56` |
| 12 | Shalawat Nabi | Shalawat Ibrahimiyyah | 3× | — |
| 13 | Tahlil & Dzikir | Tahlil 100×, Istighfar 33×, Tasbih/Tahmid/Takbir 33× | varies | — |
| 14 | Doa Tahlil | Doa penutup + doa rabbana | 1× each | — |

---

## Catatan

- **Tidak perlu API call** — semua data tahlil statis di JSON
- **Counter reuse** — `useDzikirCounterStore` dipakai langsung dengan `categoryId = "tahlil"`
- **Tidak perlu list page** — tahlil hanya satu panduan, langsung masuk ke detail
- **quranLink** adalah pembeda utama dari fitur dzikir biasa — memberi navigasi langsung ke ayat terkait di reader Al-Quran
- **Akhir Al-Baqarah** dipecah per ayat (284, 285, 286) agar setiap ayat punya quranLink dan progress counter terpisah
