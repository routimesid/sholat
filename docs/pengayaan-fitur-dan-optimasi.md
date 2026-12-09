# Analisa Mendalam, Pengayaan Fitur & Optimasi

## Tuntunan Ibadah Islam — PWA

> Dokumen ini berisi hasil analisa mendalam terhadap arsitektur, fitur, performa, serta rekomendasi pengayaan fitur dan optimasi untuk aplikasi **Tuntunan Ibadah Islam**.

---

## Daftar Isi

1. [Ringkasan Eksekutif](#1-ringkasan-eksekutif)
2. [Analisa Arsitektur Saat Ini](#2-analisa-arsitektur-saat-ini)
3. [Audit Performa & Optimasi](#3-audit-performa--optimasi)
4. [Pengayaan Fitur: Pengaturan Lokasi dengan Leaflet.js](#4-pengayaan-fitur-pengaturan-lokasi-dengan-leafletjs)
5. [Pengayaan Fitur: Al-Quran Navigation & Per-Ayat](#5-pengayaan-fitur-al-quran-navigation--per-ayat)
6. [Audit Kelengkapan Fitur — Menuju Aplikasi Pegangan Muslim](#6-audit-kelengkapan-fitur--menuju-aplikasi-pegangan-muslim)
7. [Pengayaan Fitur Pelengkap](#7-pengayaan-fitur-pelengkap)
8. [Roadmap Implementasi](#8-roadmap-implementasi)

---

## 1. Ringkasan Eksekutif

### Tech Stack

| Layer             | Teknologi                                       |
| ----------------- | ----------------------------------------------- |
| Framework         | React 19.2 + TypeScript 6.0                     |
| Build Tool        | Vite 8.0                                        |
| Styling           | TailwindCSS 4.2                                 |
| State Management  | Zustand 5.0 (persist → localStorage)            |
| Data Fetching     | TanStack React Query 5.96                       |
| Database Lokal    | Dexie.js 4.4 (IndexedDB)                        |
| Kalkulasi Islam   | Adhan 4.4 (waktu sholat, kiblat, hijriah)       |
| PWA               | vite-plugin-pwa 1.2                             |
| Routing           | React Router 7.14 (lazy-loaded routes)          |
| Icons             | Lucide React 1.7                                |

### Fitur Utama (17 halaman)

- Waktu sholat real-time + countdown (6 waktu, 6 metode hitung)
- Panduan sholat (10 jenis: wajib + sunnah) dengan bacaan arab, latin, terjemahan
- Al-Quran reader (114 surah, audio 5 qari, tafsir, bookmark IndexedDB)
- Dzikir & doa (7 kategori, 100+ item, counter progress)
- Kompas kiblat (DeviceOrientation sensor)
- Kalender hijriah (API Aladhan)
- Tasbih digital (6 preset, haptic feedback, riwayat)
- Kalkulator zakat (5 jenis)
- Panduan wudhu (langkah demi langkah)
- PWA installable (offline-capable, standalone)

### Arsitektur Highlights

- Code-splitting: semua halaman lazy-loaded
- Zustand stores terdistribusi per domain (settings, bookmark, tasbih, last-read)
- React Query untuk data fetching dengan 5min stale time, 2 retry
- Tema dark/light/system dengan CSS custom properties
- Mobile-first design, safe-area insets, portrait orientation

---

## 2. Analisa Arsitektur Saat Ini

### 2.1 Kelebihan

| Aspek               | Detail                                                           |
| -------------------- | ---------------------------------------------------------------- |
| Code Splitting       | Semua 17 halaman lazy-loaded, bundle awal minimal                |
| Type Safety          | TypeScript strict mode, typed interfaces untuk seluruh domain    |
| State Persistence    | Zustand + localStorage untuk settings, IndexedDB untuk bookmark  |
| Separation of Concern| Hooks terpisah per domain (geolocation, prayer times, qibla)     |
| Component Library    | UI components modular (Card, Badge, ArabicText, ErrorState)      |
| Offline Data         | Data sholat, dzikir, wudhu di-bundle sebagai JSON lokal          |
| API Caching          | React Query caching untuk Quran API & Aladhan API                |

### 2.2 Area yang Perlu Diperbaiki

#### A. Geolocation & Pengaturan Lokasi

**Masalah utama:**

```
Status Saat Ini:
├── Deteksi lokasi hanya via browser Geolocation API
├── Tidak ada pilihan lokasi manual (search / map picker)
├── Reverse geocoding menggunakan Aladhan API (timezone → city) — tidak akurat
├── Tidak ada UI untuk edit lokasi secara manual
├── Settings page hanya menampilkan lokasi read-only (tidak bisa diubah)
└── Jika user tolak permission, tidak ada fallback sama sekali
```

**Dampak:**
- Pengguna di area tanpa GPS (indoor, emulator) tidak bisa menggunakan waktu sholat
- Nama kota sering salah karena hanya parsing timezone string
- Tidak ada cara memilih lokasi lain (misal: lokasi kantor vs rumah)

#### B. Performa API

| Issue                                    | Detail                                             |
| ---------------------------------------- | -------------------------------------------------- |
| No request deduplication                 | `useGeolocation` bisa trigger multiple fetches      |
| Reverse geocoding per request            | Aladhan timing endpoint hanya untuk deteksi kota    |
| Tidak ada error boundary                 | Crash di satu page bisa merusak seluruh app         |
| No prefetching                           | Navigasi tidak prefetch data halaman tujuan         |

#### C. PWA & Offline

| Issue                                    | Detail                                             |
| ---------------------------------------- | -------------------------------------------------- |
| Service worker basic                     | vite-plugin-pwa tanpa custom caching strategy       |
| API data tidak di-cache offline          | Quran, kalender hijriah butuh internet              |
| No background sync                       | Notifikasi sholat tidak reliable tanpa background   |

#### D. UX Gaps

| Issue                                    | Detail                                             |
| ---------------------------------------- | -------------------------------------------------- |
| Tidak ada onboarding                     | User langsung masuk dashboard tanpa setup lokasi    |
| Tidak ada last-read resume               | Quran last-read tersimpan tapi tidak ada prompt     |
| Header overhead                          | Double header 126px (19% viewport), sudah dianalisa |
| Tidak ada search global                  | Hanya search surah, tidak ada pencarian universal   |

---

## 3. Audit Performa & Optimasi

### 3.1 Bundle Size Optimization

#### Rekomendasi Prioritas Tinggi

```
1. Tree-shake Lucide icons
   Status: ✅ Sudah menggunakan named imports (otomatis tree-shaken)

2. Lazy load Adhan library
   Status: ⚠️ Adhan di-import di usePrayerTimes yang dipanggil di Dashboard
   Rekomendasi: Dynamic import karena hanya dipakai di 2 hook

3. Split vendor chunks
   Rekomendasi: Konfigurasi manualChunks di vite.config.ts
```

**Contoh konfigurasi split chunks:**

```ts
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-query': ['@tanstack/react-query'],
          'vendor-adhan': ['adhan'],
          'vendor-dexie': ['dexie', 'dexie-react-hooks'],
          'vendor-zustand': ['zustand'],
        },
      },
    },
  },
});
```

### 3.2 Rendering Optimization

| Area                     | Masalah                                       | Solusi                                          |
| ------------------------ | --------------------------------------------- | ----------------------------------------------- |
| Prayer countdown         | Re-render setiap detik di Dashboard           | Isolasi countdown ke komponen sendiri            |
| usePrayerTimes           | Buat object `targetDate` baru tiap render     | Stabilkan dengan useMemo / date key             |
| Settings store selectors | Beberapa komponen subscribe ke seluruh store   | Gunakan atomic selectors per property            |
| Quran ayah list          | 286 ayah (Al-Baqarah) di-render sekaligus     | Virtual scrolling (react-window / tanstack-virtual) |

### 3.3 Network Optimization

```
Rekomendasi:
├── React Query prefetching untuk navigasi Quran (surah berikutnya)
├── Stale-while-revalidate untuk Hijri calendar data
├── Cache Quran surah data di IndexedDB via Dexie (offline reading)
├── Batch fetch Quran audio URLs untuk continuous playback
└── Service Worker precache untuk static JSON data (sholat, dzikir, wudhu)
```

### 3.4 PWA Enhancement

```ts
// vite.config.ts - Enhanced PWA config
VitePWA({
  registerType: 'autoUpdate',
  workbox: {
    globPatterns: ['**/*.{js,css,html,ico,png,svg,json,woff2}'],
    runtimeCaching: [
      {
        urlPattern: /^https:\/\/equran\.id\/api/,
        handler: 'StaleWhileRevalidate',
        options: {
          cacheName: 'quran-api-cache',
          expiration: { maxEntries: 200, maxAgeSeconds: 86400 * 7 },
        },
      },
      {
        urlPattern: /^https:\/\/api\.aladhan\.com/,
        handler: 'NetworkFirst',
        options: {
          cacheName: 'aladhan-api-cache',
          expiration: { maxEntries: 50, maxAgeSeconds: 86400 },
        },
      },
    ],
  },
})
```

---

## 4. Pengayaan Fitur: Pengaturan Lokasi dengan Leaflet.js

### 4.1 Overview

Integrasi **Leaflet.js** sebagai map picker interaktif untuk pemilihan lokasi yang lebih akurat dan user-friendly. Ini menggantikan pendekatan saat ini yang hanya mengandalkan browser Geolocation API tanpa fallback manual.

### 4.2 Perbandingan: Sebelum vs Sesudah

| Aspek                    | Sebelum (Saat Ini)                     | Sesudah (Dengan Leaflet)                          |
| ------------------------ | -------------------------------------- | ------------------------------------------------- |
| Deteksi lokasi           | Hanya browser GPS                      | GPS + map picker + search lokasi                  |
| Fallback tanpa GPS       | Error, tidak bisa pakai app            | Pilih manual di peta                              |
| Reverse geocoding        | Parse timezone string (tidak akurat)   | Nominatim API (akurat sampai level kelurahan)     |
| UI pengaturan lokasi     | Read-only display koordinat            | Peta interaktif + marker draggable                |
| Ganti lokasi             | Tidak bisa                             | Tap di peta / search / drag marker                |
| Lokasi tersimpan         | 1 lokasi                               | Bisa extensible ke multi-lokasi (rumah, kantor)   |
| Visual context           | Angka koordinat saja                   | Peta visual dengan marker                         |

### 4.3 Dependensi yang Ditambahkan

```bash
npm install leaflet react-leaflet
npm install -D @types/leaflet
```

**Bundle impact:** ~40KB gzipped (Leaflet core + CSS). Karena hanya digunakan di halaman pengaturan lokasi, dapat di-lazy-load.

### 4.4 Arsitektur Komponen

```
src/
├── components/
│   └── location/
│       ├── LocationPicker.tsx      # Komponen utama map picker
│       ├── LocationSearch.tsx      # Search bar dengan autocomplete Nominatim
│       └── LocationMarker.tsx      # Draggable marker component
├── hooks/
│   └── useReverseGeocode.ts       # Hook untuk reverse geocoding via Nominatim
├── pages/
│   └── LocationSettingsPage.tsx    # Halaman pengaturan lokasi (baru)
```

### 4.5 Spesifikasi Komponen

#### A. `LocationPicker.tsx`

Komponen peta Leaflet interaktif yang memungkinkan user memilih lokasi via:
1. **Auto-detect GPS** — tombol "Deteksi Lokasi Saya" yang trigger browser geolocation
2. **Tap di peta** — klik di mana saja untuk pindahkan marker
3. **Drag marker** — drag & drop marker ke posisi yang diinginkan
4. **Search** — ketik nama kota/alamat, pilih dari hasil autocomplete

```tsx
// Sketch komponen LocationPicker
interface LocationPickerProps {
  initialLocation?: LocationData;
  onLocationSelect: (location: LocationData) => void;
}

// Features:
// - OpenStreetMap tile layer (gratis, tanpa API key)
// - Draggable marker
// - Zoom controls
// - Current location button (GPS)
// - Reverse geocode on marker move
// - Responsive height (60vh mobile, 400px desktop)
```

**Tile Provider:** OpenStreetMap (gratis, tanpa API key, tanpa batas penggunaan untuk non-commercial)

```
https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
```

#### B. `LocationSearch.tsx`

Search bar dengan debounced autocomplete menggunakan Nominatim API (OpenStreetMap):

```
GET https://nominatim.openstreetmap.org/search?q={query}&format=json&limit=5&countrycodes=id
```

**Spesifikasi:**
- Debounce 500ms untuk menghormati rate limit Nominatim (1 req/sec)
- Header `User-Agent` sesuai kebijakan Nominatim
- Filter hasil ke Indonesia (`countrycodes=id`) secara default
- Tampilkan: nama tempat, kota, provinsi
- Klik hasil → peta pan ke lokasi, marker update

#### C. `useReverseGeocode.ts`

Hook untuk reverse geocoding yang lebih akurat dari solusi saat ini:

```ts
// Nominatim reverse geocoding
// GET https://nominatim.openstreetmap.org/reverse?lat={lat}&lon={lon}&format=json

interface ReverseGeocodeResult {
  city: string;
  district?: string;
  province?: string;
  country: string;
  displayName: string;
}
```

**Keunggulan vs saat ini:**
- Saat ini: parse `timezone.split("/").pop()` → `"Jakarta"` (hanya kota besar timezone)
- Dengan Nominatim: `"Kel. Menteng, Jakarta Pusat, DKI Jakarta"` (akurat)

### 4.6 Desain UI/UX Pengaturan Lokasi

#### Halaman `LocationSettingsPage.tsx`

```
┌─────────────────────────────────┐
│ ← Pengaturan Lokasi             │  ← AppBar detail variant
├─────────────────────────────────┤
│ ┌─────────────────────────────┐ │
│ │ 🔍 Cari kota atau alamat...│ │  ← LocationSearch (autocomplete)
│ └─────────────────────────────┘ │
│ ┌─────────────────────────────┐ │
│ │                             │ │
│ │                             │ │
│ │         🗺️ PETA             │ │  ← Leaflet Map (60vh)
│ │        📍 Marker            │ │  ← Draggable marker
│ │                             │ │
│ │                             │ │
│ │               [ 📍 GPS ]    │ │  ← Tombol deteksi lokasi
│ └─────────────────────────────┘ │
│                                 │
│ ┌─────────────────────────────┐ │
│ │ 📍 Lokasi Terpilih          │ │  ← Card info lokasi
│ │ Menteng, Jakarta Pusat      │ │
│ │ DKI Jakarta, Indonesia      │ │
│ │ -6.1944, 106.8229           │ │
│ └─────────────────────────────┘ │
│                                 │
│ ┌─────────────────────────────┐ │
│ │   ✅ Simpan Lokasi          │ │  ← Tombol simpan
│ └─────────────────────────────┘ │
└─────────────────────────────────┘
```

#### Flow Integrasi di Settings Page

Di `SettingsPage.tsx`, section Lokasi diubah dari read-only menjadi clickable:

```
Sebelum:
┌──────────────────────────────┐
│ 📍 Jakarta                   │  ← Read-only, tidak bisa diubah
│    -6.1944, 106.8229        │
└──────────────────────────────┘

Sesudah:
┌──────────────────────────────┐
│ 📍 Menteng, Jakarta Pusat    │
│    -6.1944, 106.8229        │  ← Klik untuk buka LocationSettingsPage
│              Ubah Lokasi →  │
└──────────────────────────────┘
```

### 4.7 Alur Lengkap

```
User buka aplikasi pertama kali
    │
    ├── Browser geolocation permission?
    │   ├── Granted → Auto-detect lokasi, simpan, tampilkan peta konfirmasi
    │   ├── Denied  → Tampilkan peta untuk pilih manual
    │   └── Timeout → Tampilkan peta dengan default center Indonesia
    │
    ├── User buka Pengaturan → Lokasi
    │   ├── Lihat lokasi saat ini di peta
    │   ├── Search kota → Peta pan ke hasil
    │   ├── Tap di peta → Marker pindah, reverse geocode
    │   ├── Drag marker → Reverse geocode
    │   ├── Klik "Deteksi GPS" → Update posisi dari sensor
    │   └── Klik "Simpan" → Update settings store → Recalculate prayer times
    │
    └── Waktu sholat otomatis update sesuai lokasi baru
```

### 4.8 Konfigurasi Route Baru

```tsx
// src/app/router.tsx — tambah route
{
  path: "pengaturan/lokasi",
  lazy: () => import("@/pages/LocationSettingsPage"),
}
```

### 4.9 Leaflet CSS Import Strategy

Karena Leaflet CSS hanya diperlukan di halaman lokasi, gunakan dynamic import:

```tsx
// LocationPicker.tsx
import 'leaflet/dist/leaflet.css';
// CSS akan di-code-split bersama komponen
```

### 4.10 Pertimbangan Teknis

| Aspek                  | Keputusan                                                     |
| ---------------------- | ------------------------------------------------------------- |
| Tile provider          | OpenStreetMap (gratis, reliable, tanpa API key)               |
| Geocoding              | Nominatim API (gratis, rate limit 1/sec, cukup untuk app ini) |
| Bundle strategy        | Lazy-load Leaflet hanya saat LocationSettingsPage dibuka      |
| Default center         | Indonesia center (-2.5, 118.0), zoom 5                       |
| Marker icon            | Custom SVG marker (warna primary-600)                         |
| Map interaction        | Touch-friendly, pinch zoom, single tap select                 |
| Offline                | Tile cache terbatas, map butuh internet                       |
| Accessibility          | ARIA labels pada tombol, keyboard navigation                  |

---

## 5. Pengayaan Fitur: Al-Quran Navigation & Per-Ayat

### 5.1 Audit Navigasi Al-Quran Saat Ini

#### A. Apa yang Sudah Ada (✅)

| Fitur | Status | Lokasi Kode |
|-------|--------|-------------|
| Prev/Next surah di akhir halaman | ✅ Ada | `QuranSurahPage.tsx` (baris ~380-420) |
| Prev/Next tafsir di akhir halaman | ✅ Ada | `QuranTafsirPage.tsx` (baris ~100-140) |
| Data `nextSurah` / `prevSurah` dari API | ✅ Ada | `quran-api.ts` via `suratSelanjutnya` / `suratSebelumnya` |
| Scroll ke ayat via hash `#ayah-N` | ✅ Ada | `QuranSurahPage.tsx` (useEffect hash) |
| Last-read card di QuranListPage | ✅ Ada | `QuranListPage.tsx` → "Lanjutkan →" |
| Audio per ayat + continuous play | ✅ Ada | `QuranSurahPage.tsx` (playAyah + auto) |
| Bookmark per surah | ✅ Ada | `QuranSurahPage.tsx` (toggleBookmark) |

#### B. Apa yang Belum Ada (❌) — Kritis

| Fitur yang Hilang | Dampak | Prioritas |
|-------------------|--------|-----------|
| Navigasi prev/next surah di ATAS halaman | User harus scroll ke bawah dulu untuk pindah surah | Tinggi |
| Floating navigation bar | Tidak ada akses cepat saat di tengah surah panjang | Tinggi |
| Jump-to-ayat (lompat ke ayat tertentu) | Al-Baqarah 286 ayat, harus scroll manual | Tinggi |
| Bookmark per AYAT (bukan hanya per surah) | Tidak bisa tandai ayat favorit spesifik | Tinggi |
| Navigasi per ayat (prev/next ayat) | Tidak bisa navigasi satu-per-satu saat muroja'ah | Sedang |
| Mode per-ayat (focus satu ayat) | Tidak ada mode belajar / hafalan per ayat | Tinggi |
| Swipe gesture prev/next surah | Navigasi tidak natural di mobile | Sedang |
| Deep link ke ayat spesifik | URL hanya `/quran/2`, bukan `/quran/2/ayah/255` | Sedang |
| Ayat share/copy individual | Tidak bisa share ayat spesifik | Sedang |

### 5.2 Rencana: Navigasi Prev-Next Surah (Enhanced)

#### Masalah Saat Ini

Navigasi prev/next surah **hanya ada di bagian paling bawah** halaman. Untuk surah panjang (Al-Baqarah: 286 ayat, Ali Imran: 200 ayat), user harus scroll sangat jauh ke bawah dulu.

#### Solusi: Floating Surah Navigator

```
┌─────────────────────────────────────┐
│ ← Al-Baqarah                  🔖 📖│  ← AppBar (sudah ada)
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │
│ │ ◀ Al-Fatihah │ 2/114 │ Ali Im ▶│ │  ← BARU: Surah Navigation Bar
│ └─────────────────────────────────┘ │
│                                     │
│ ... konten ayat ...                 │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │   ◀ Prev │ Ayat 128/286 │ ▶    │ │  ← BARU: Floating Ayat Nav
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─BottomNav────────────────────── │  
└─────────────────────────────────────┘
```

**Komponen baru: `SurahNavigator.tsx`**

```tsx
interface SurahNavigatorProps {
  currentNumber: number;
  totalSurahs: 114;
  prevSurah?: SurahNavInfo;
  nextSurah?: SurahNavInfo;
  onNavigate: (surahNumber: number) => void;
}

// Fitur:
// - Tombol prev/next surah di kiri/kanan
// - Indikator posisi "2/114" di tengah
// - Klik indikator → buka modal jump-to-surah
// - Sticky di bawah AppBar saat scroll down
// - Compact height (36px) agar tidak memakan ruang
// - Swipe left/right gesture support
```

**Implementasi swipe gesture:**

```tsx
// Touch event handler untuk navigasi surah via swipe
const handleTouchStart = (e: TouchEvent) => { startX = e.touches[0].clientX; };
const handleTouchEnd = (e: TouchEvent) => {
  const diff = startX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 80) {
    diff > 0 ? navigateNext() : navigatePrev();
  }
};
```

### 5.3 Rencana: Mode Per-Ayat (Ayat-by-Ayat Mode)

#### Konsep

Mode khusus yang menampilkan **satu ayat** pada satu waktu, ideal untuk:
- **Muroja'ah** (mengulang hafalan)
- **Tadabbur** (merenungkan ayat)
- **Belajar baca** (fokus satu ayat dengan audio)

#### Desain UI: Ayat Focus Mode

```
┌─────────────────────────────────────┐
│ ← Al-Baqarah · Ayat 255       🔖  │  ← AppBar
├─────────────────────────────────────┤
│                                     │
│   ┌───────────────────────────────┐ │
│   │                               │ │
│   │  اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ  │ │  ← Arabic text besar
│   │  الْحَيُّ الْقَيُّومُ              │ │
│   │                               │ │
│   └───────────────────────────────┘ │
│                                     │
│   Allāhu lā ilāha illā huw,        │  ← Latin (toggle)
│   al-ḥayyul-qayyūm...              │
│                                     │
│   "Allah, tidak ada tuhan selain    │  ← Terjemahan (toggle)
│    Dia. Yang Mahahidup..."          │
│                                     │
│   ┌──────────────────────────────┐  │
│   │  ◀◀  │  ▶ Play  │  ▶▶      │  │  ← Audio controls
│   └──────────────────────────────┘  │
│                                     │
│   ┌──────────────────────────────┐  │
│   │    🔁 Ulangi: 3x             │  │  ← Repeat counter
│   └──────────────────────────────┘  │
│                                     │
│  [◀ Ayat 254]  255/286  [Ayat 256 ▶]│ ← Navigasi ayat
│                                     │
│   📖 Tafsir  │  🔖 Bookmark  │ 📋  │  ← Action bar
│                                     │
└─────────────────────────────────────┘
```

#### Fitur Mode Per-Ayat

| Fitur | Detail |
|-------|--------|
| **Navigasi ayat** | Tombol prev/next + swipe gesture + keyboard ←→ |
| **Jump-to-ayat** | Klik nomor ayat → input/slider untuk lompat langsung |
| **Audio per ayat** | Play/pause dengan tombol besar di tengah |
| **Repeat audio** | Setting ulang 1x, 2x, 3x, 5x, 10x, ∞ (loop) |
| **Auto-advance** | Setelah repeat selesai, otomatis lanjut ke ayat berikutnya |
| **Bookmark per ayat** | Simpan ayat spesifik (bukan hanya surah) |
| **Tafsir inline** | Tampilkan tafsir ayat saat ini (expandable) |
| **Copy ayat** | Copy arab / latin / terjemahan ke clipboard |
| **Share ayat** | Share via Web Share API (gambar atau teks) |
| **Font size slider** | Perbesar/kecilkan teks arab khusus mode ini |
| **Night mode** | Background gelap otomatis untuk baca malam |
| **Progress bar** | Visualisasi posisi dalam surah |

#### Routing Baru

```tsx
// Route: /quran/:surahNumber/ayah/:ayahNumber
{
  path: "quran/:surahNumber/ayah/:ayahNumber",
  lazy: () => import("@/pages/QuranAyahPage"),
}
```

#### Komponen & Hook Baru

```
src/
├── pages/
│   └── QuranAyahPage.tsx          # Halaman mode per-ayat
├── components/
│   └── quran/
│       ├── SurahNavigator.tsx     # Bar navigasi prev/next surah
│       ├── AyahNavigator.tsx      # Bar navigasi prev/next ayat
│       ├── AyahCard.tsx           # Card ayat (reusable)
│       ├── AyahActions.tsx        # Tombol aksi (bookmark, copy, share)
│       ├── AudioPlayer.tsx        # Player audio dengan repeat
│       ├── JumpToAyahModal.tsx    # Modal/sheet jump ke ayat tertentu
│       └── JumpToSurahModal.tsx   # Modal/sheet jump ke surah tertentu
├── hooks/
│   └── useAyahAudio.ts           # Audio player hook dengan repeat logic
```

### 5.4 Rencana: Bookmark Per Ayat

#### Perubahan Type

```ts
// types/index.ts — extend Bookmark
export interface Bookmark {
  id: string;
  type: BookmarkType;
  referenceId: string;       // "quran-2" (surah) atau "quran-2-255" (ayat)
  title: string;
  subtitle?: string;
  ayahNumber?: number;       // BARU: nomor ayat (opsional)
  ayahText?: string;         // BARU: potongan teks arab (untuk preview)
  createdAt: number;
}
```

#### UI Bookmark Ayat

Di mode per-ayat DAN di daftar ayat (QuranSurahPage), tambahkan tombol bookmark per ayat:
- Tap → toggle bookmark
- Long press → buka modal "Tambah catatan" (opsional untuk fase lanjut)

#### Halaman Bookmark Collection

Buat halaman `/bookmark` yang menampilkan semua bookmark terorganisir:

```
┌──────────────────────────────────┐
│  📑 Bookmarks                    │
├──────────────────────────────────┤
│  📖 Surah                        │
│  ├── Al-Fatihah                   │
│  └── Yasin                        │
│                                   │
│  📝 Ayat                          │
│  ├── Al-Baqarah: 255 (Ayat Kursi)│
│  ├── Al-Ikhlas: 1-4               │
│  └── Ar-Rahman: 13                │
│                                   │
│  🤲 Dzikir & Doa                  │
│  └── Doa Setelah Sholat           │
└──────────────────────────────────┘
```

### 5.5 Rencana: Jump-to-Ayat (Lompat ke Ayat)

Di `QuranSurahPage.tsx`, tambahkan tombol di header atau surah info card:

```
┌──────────────────────────────┐
│ Lompat ke ayat...        🔢 │  ← Tap untuk buka
├──────────────────────────────┤
│ ┌──────────────────────────┐│
│ │  [  128  ]  / 286       ││  ← Input nomor ayat
│ └──────────────────────────┘│
│                              │
│ ┌──────────────────────────┐│
│ │ ─────●─────────────────  ││  ← Slider alternatif
│ └──────────────────────────┘│
│                              │
│ Ayat populer:                │
│ 📌 Ayat Kursi (255)          │  ← Shortcut ayat terkenal
│ 📌 Ayat terakhir dibaca (128)│
│         [ Lompat ]           │
└──────────────────────────────┘
```

**Implementasi:** Smooth scroll ke element `#ayah-N` + highlight flash animation.

### 5.6 Rencana: Integrasi Navigasi di QuranSurahPage (Existing)

Perubahan pada halaman yang sudah ada (non-breaking):

```diff
 // QuranSurahPage.tsx — Enhancement

 // 1. Tambah SurahNavigator di bawah AppBar (sticky)
+<SurahNavigator
+  currentNumber={surah.number}
+  prevSurah={surah.prevSurah}
+  nextSurah={surah.nextSurah}
+  onNavigate={(n) => navigate(`/quran/${n}`)}
+/>

 // 2. Tambah jump-to-ayat button di controls bar
+<button onClick={() => setShowJumpModal(true)}>
+  Ayat {scrolledAyah}/{surah.numberOfAyahs}
+</button>

 // 3. Tambah bookmark per ayat di setiap ayah card
+<button onClick={() => toggleAyahBookmark(ayah.numberInSurah)}>
+  {isAyahBookmarked ? <BookmarkCheck /> : <Bookmark />}
+</button>

 // 4. Tambah tombol "Mode Per-Ayat" di controls bar
+<button onClick={() => navigate(`/quran/${surah.number}/ayah/1`)}>
+  Mode Ayat
+</button>

 // 5. Tambah copy/share per ayat di setiap ayah card
+<button onClick={() => copyAyah(ayah)}>Copy</button>
+<button onClick={() => shareAyah(ayah)}>Share</button>
```

---

## 6. Audit Kelengkapan Fitur — Menuju Aplikasi Pegangan Muslim

### 6.1 Penilaian Status Fitur Saat Ini

| Komponen | Kelengkapan | Masalah Utama |
|----------|-------------|---------------|
| **Dashboard** | 75% | Tidak ada resume last-read prompt, tidak ada daily tracker |
| **Waktu Sholat** | 80% | Tidak ada jadwal mingguan, tidak ada label iqamah |
| **Panduan Sholat** | 85% | Tidak ada audio pronunciation, tidak ada video gerakan |
| **Al-Quran Reader** | 70% | Navigasi per-ayat belum ada, bookmark hanya per surah |
| **Dzikir & Doa** | 60% | Counter tidak persisten, tidak ada audio, tidak ada favorites |
| **Tasbih** | 80% | Session tidak persisten antar reload, tidak ada statistik |
| **Qibla Kompas** | 80% | Tidak ada magnetic declination correction, tidak ada smoothing |
| **Kalender Hijriah** | 65% | Tidak ada year selector, tidak ada event Islam lengkap |
| **Zakat Calculator** | 70% | Harga emas hardcoded, tidak ada riwayat zakat |
| **Wudhu** | 65% | Tidak ada video, audio doa, atau checklist progress |
| **Bookmark System** | 30% | Store ada, tapi **tidak terintegrasi di halaman manapun** |
| **Notifikasi** | 40% | Hook ada, tapi **tidak ada scheduling / alarm sholat nyata** |
| **More Page** | 50% | Link minimal, tidak ada about/feedback/share app |

### 6.2 Gap Kritis: Fitur yang Harus Ada di Aplikasi Pegangan Muslim

#### ❌ Belum Ada Sama Sekali

| Fitur | Kenapa Penting | Prioritas |
|-------|---------------|-----------|
| **Checklist Sholat Harian** | Muslim ingin tracking apakah sudah sholat 5 waktu hari ini | 🔴 Kritis |
| **Alarm/Adzan Sholat** | Pengingat otomatis adalah fitur #1 yang dicari | 🔴 Kritis |
| **Doa Harian (Rotating)** | Dashboard perlu konten yang berubah tiap hari | 🟠 Tinggi |
| **Asmaul Husna** | 99 nama Allah — konten fundamental Islam | 🟠 Tinggi |
| **Kumpulan Hadits** | Hadits shahih populer untuk referensi harian | 🟠 Tinggi |
| **Panduan Tayammum** | Pelengkap wudhu saat tanpa air | 🟠 Tinggi |
| **Panduan Sholat Jenazah** | Sering diperlukan mendadak, wajib ada | 🟠 Tinggi |
| **Panduan Sholat Jumat** | Sholat mingguan, butuh panduan khusus | 🟠 Tinggi |
| **Arah Kiblat di Peta** | Visualisasi kiblat pada peta (integrasi Leaflet) | 🟡 Sedang |
| **Kalkulator Warisan (Faroidh)** | Fitur niche tapi sangat bernilai | 🟡 Sedang |
| **Jadwal Puasa Sunnah** | Senin-Kamis, Ayyamul Bidh, Dawud, Arafah, dll | 🟡 Sedang |
| **Halaman Bookmark** | Semua bookmark terkumpul, bisa dikelola | 🟠 Tinggi |
| **Statistik Ibadah** | Motivasi melalui visualisasi progress | 🟡 Sedang |
| **Ramadan Mode** | Mode khusus saat bulan Ramadan (imsak, buka, tarawih) | 🟡 Sedang |

#### ⚠️ Ada Tapi Tidak Optimal

| Fitur | Masalah | Solusi |
|-------|---------|--------|
| **Dzikir counter** | Reset saat reload halaman | Persist counter progress ke localStorage |
| **Bookmark store** | Store sudah dibuat tapi UI tidak terintegrasi | Tambahkan tombol bookmark di Dzikir, Quran per-ayat |
| **Last-read store** | Data tersimpan, tapi tidak ada prompt resume | Floating "Lanjutkan membaca" card di Dashboard |
| **Notifikasi hook** | Hook ada, tapi tidak terhubung ke prayer times | Schedule notification per waktu sholat |
| **Harga emas Zakat** | Hardcoded Rp 1.050.000/gram | Fetch dari API atau biarkan user input manual |
| **Kalender tahun** | Hanya navigasi bulan, tidak bisa jump ke tahun | Tambah year picker dropdown |

### 6.3 Perbandingan dengan Aplikasi Muslim Populer

| Fitur | Muslim Pro | Athan | Quran.com | **App Ini** | Target |
|-------|-----------|-------|-----------|-------------|--------|
| Waktu sholat | ✅ | ✅ | ❌ | ✅ | ✅ |
| Alarm adzan | ✅ | ✅ | ❌ | ❌ | ✅ |
| Al-Quran + audio | ✅ | ✅ | ✅ | ✅ | ✅ |
| Navigasi per-ayat | ✅ | ❌ | ✅ | ❌ | ✅ |
| Bookmark ayat | ✅ | ❌ | ✅ | ❌ | ✅ |
| Tafsir | ✅ | ❌ | ✅ | ✅ | ✅ |
| Kiblat kompas | ✅ | ✅ | ❌ | ✅ | ✅ |
| Dzikir counter | ✅ | ✅ | ❌ | ✅ | ✅ |
| Tasbih digital | ✅ | ❌ | ❌ | ✅ | ✅ |
| Kalender hijriah | ✅ | ✅ | ❌ | ✅ | ✅ |
| Doa harian | ✅ | ✅ | ❌ | ✅ | ✅ |
| Asmaul Husna | ✅ | ✅ | ❌ | ❌ | ✅ |
| Hadits | ✅ | ❌ | ❌ | ❌ | ✅ |
| Zakat calculator | ❌ | ❌ | ❌ | ✅ | ✅ |
| Panduan sholat | ❌ | ❌ | ❌ | ✅ | ✅ |
| Panduan wudhu | ❌ | ❌ | ❌ | ✅ | ✅ |
| Sholat tracker | ✅ | ✅ | ❌ | ❌ | ✅ |
| Statistik ibadah | ✅ | ❌ | ❌ | ❌ | ✅ |
| Puasa sunnah | ✅ | ❌ | ❌ | ❌ | ✅ |
| Peta lokasi | ✅ | ✅ | ❌ | ❌ | ✅ |
| **Score** | **16/18** | **9/18** | **4/18** | **10/18** | **18/18** |

**Target: App ini bisa menjadi aplikasi Muslim paling lengkap berbasis web — menggabungkan kelebihan Muslim Pro (konten ibadah) + Quran.com (Al-Quran reader) + keunikan panduan sholat & wudhu.**

---

## 7. Pengayaan Fitur Pelengkap

### 7.1 Prioritas Kritis (Wajib Ada — Core Muslim Experience)

#### A. Checklist Sholat Harian

```
Komponen : SholatTrackerWidget (di Dashboard) + SholatTrackerPage
Store    : sholat-tracker.store.ts (Zustand + persist)
Data     : { date: 'YYYY-MM-DD', prayers: { fajr, dhuhr, asr, maghrib, isha } }
```

**UI di Dashboard:**

```
┌───────────────────────────────────┐
│ ✅ Sholat Hari Ini                │
│                                   │
│ ● Subuh  ● Dzuhur  ○ Ashar      │
│ ○ Maghrib  ○ Isya                │
│                                   │
│ Progress: 2/5 ████░░░░░░ 40%    │
└───────────────────────────────────┘
```

**Fitur:**
- Tap untuk toggle sudah/belum sholat
- Otomatis reset setiap hari baru (setelah Isya > 00:00)  
- Streak counter (berapa hari berturut-turut sholat 5 waktu lengkap)
- Riwayat mingguan (7 hari terakhir)
- Badge motivasi (7 hari berturut → "Istiqomah! 🌟")

#### B. Alarm & Notifikasi Waktu Sholat

```
Hook    : useScheduledNotification.ts
Service : notification-scheduler.ts (Service Worker)
Config  : Pengaturan per waktu sholat (aktif/nonaktif, offset menit)
```

**Spesifikasi:**
- Jadwalkan notification 5-10 menit sebelum waktu sholat
- Opsional: putar audio adzan pendek (3 detik cuplikan)
- Per-sholat toggle (misal: matikan alarm Subuh di weekend)
- Offset configurable (notif 5/10/15/30 menit sebelum)
- Fallback: Service Worker periodic sync jika app tertutup
- Integrasi dengan `usePrayerTimes` untuk waktu akurat

#### C. Asmaul Husna (99 Nama Allah)

```
Data   : asmaul-husna.json (nama arab, latin, arti, penjelasan singkat)
Page   : AsmaulHusnaPage.tsx
Route  : /asmaul-husna
```

**Fitur:**
- Grid view 99 nama Allah
- Detail per nama: arab, transliterasi, arti, dalil
- Audio pronunciation per nama
- Mode dzikir: putar satu persatu dengan audio
- Search/filter berdasarkan arti

#### D. Panduan Sholat Tambahan

| Sholat | Data | Deskripsi |
|--------|------|-----------|
| Sholat Jumat | `jumat.json` | Panduan khusus termasuk khutbah |
| Sholat Jenazah | `jenazah.json` | 4 takbir, doa per takbir |
| Sholat Tarawih | `tarawih.json` | Panduan + doa kamilin |
| Sholat Eid | `eid.json` | Idul Fitri + Idul Adha |
| Tayammum | `tayammum.json` | Panduan bersuci tanpa air |

#### E. Integrasi Bookmark yang Sebenarnya

Saat ini `bookmark.store.ts` sudah ada tapi **tidak terhubung ke UI manapun kecuali QuranSurahPage (per surah saja)**. Perlu integrasi:

```
Tambahkan tombol bookmark di:
├── QuranSurahPage → per AYAT (bukan hanya surah)
├── DzikirDetailPage → per dzikir item
├── SholatDetailPage → per panduan sholat
└── QuranAyahPage (baru) → per ayat dalam mode focus

Tambahkan halaman bookmark:
├── Route: /bookmark
├── Filter: semua | quran | ayat | dzikir | sholat
├── Sort: terbaru | nama
└── Aksi: hapus, buka, share
```

#### F. Doa Harian Rotating di Dashboard

```
Sumber : rotating-doa.json (pool 365+ doa untuk setiap hari)
Logika : hash(tanggal) % jumlah_doa → konsisten per hari
Lokasi : DashboardPage.tsx → ganti card "Pengingat Harian" (statis)
```

**Saat ini** card pengingat di Dashboard selalu menampilkan QS. An-Nisa: 103. **Seharusnya** berubah setiap hari dengan konten yang bervariasi:
- Hari ini: Ayat Al-Quran
- Besok: Hadits shahih
- Lusa: Doa harian
- dst. (rotasi)

### 7.2 Prioritas Tinggi (Pengayaan Signifikan)

#### G. Kumpulan Hadits Populer

```
Data   : hadits.json (40 hadits Nawawi + hadits pilihan)
API    : Opsional — https://api.hadith.gading.dev
Page   : HaditsListPage.tsx, HaditsDetailPage.tsx
Route  : /hadits, /hadits/:id
```

**Fitur:**
- Kategorisasi: akhlak, ibadah, muamalah, aqidah
- Teks arab + sanad ringkas + terjemahan
- Status: shahih/hasan/dhaif (dengan badge visual)
- Bookmark & share
- Hadits harian (rotating)

#### H. Jadwal Puasa Sunnah

```
Logic  : Hitung otomatis dari tanggal hijriah
Data   : Senin-Kamis (per minggu), Ayyamul Bidh (13-14-15 per bulan hijriah),
         Syawal (6 hari), Arafah (9 Dzulhijjah), Asyura (10 Muharram),
         Dawud (selang-seling), Sya'ban (pertengahan)
Page   : PuasaSunnahPage.tsx
Route  : /puasa-sunnah
```

**UI:**

```
┌───────────────────────────────────┐
│ 🌙 Jadwal Puasa Sunnah            │
├───────────────────────────────────┤
│ Bulan ini (Ramadan 1448H)         │
│                                   │
│ 📅 Senin, 7 Apr — Senin-Kamis    │
│ 📅 Kamis, 10 Apr — Senin-Kamis   │
│ 📅 Sabtu, 12 Apr — Ayyamul Bidh  │
│ 📅 Ahad, 13 Apr — Ayyamul Bidh   │
│ 📅 Senin, 14 Apr — Ayyamul Bidh  │
│                                   │
│ Mendatang:                        │
│ 📌 Puasa Arafah — 6 Jun 2026    │
│ 📌 Puasa Asyura — 27 Jul 2026   │
└───────────────────────────────────┘
```

#### I. Ramadan Mode

```
Trigger  : Otomatis saat bulan Ramadan (deteksi dari Hijri API)
Override : Toggle manual di settings
Efek     :
  - Dashboard tampilkan Imsak + waktu buka puasa
  - Countdown ke buka puasa (bukan hanya sholat berikutnya)
  - Doa buka puasa + doa sahur di card
  - Niat puasa harian
  - Jadwal tarawih di malam hari
  - Progress puasa (hari ke-X dari 30)
  - Tema visual khusus (opsional)
```

#### J. Arah Kiblat di Peta (Integrasi Leaflet)

Extend fitur Qibla yang sudah ada dengan visualisasi peta:

```
Komponen : QiblaMap.tsx (di QiblaPage, lazy-loaded)
Fitur    :
  - Peta dengan marker posisi user
  - Garis geodesik dari posisi user ke Ka'bah (Makkah)
  - Marker Ka'bah di Makkah
  - Label jarak ke Ka'bah (km)
  - Visual angle arah kiblat pada peta
  - Toggle: kompas view ↔ peta view
```

#### K. Statistik Ibadah

```
Store   : ibadah-stats.store.ts
Page    : StatistikPage.tsx
Route   : /statistik
Data    :
  ├── Sholat: checklist harian, streak, persentase mingguan
  ├── Quran: halaman/ayat dibaca per hari, surah selesai
  ├── Dzikir: total dzikir per hari, kategori terbanyak
  ├── Tasbih: total hitungan, durasi rata-rata sesi
  └── Puasa: tracking puasa sunnah
```

**Visualisasi:**
- Calendar heatmap (kontribusi harian ala GitHub)
- Bar chart mingguan (sholat lengkap vs tidak)
- Streak counter + rekor terlama
- Badge pencapaian (milestone)

### 7.3 Prioritas Sedang (Polish & Extra)

#### L. Kalkulator Warisan (Faroidh)

```
Input  : Harta total, ahli waris (suami/istri, anak L/P, orangtua, saudara)
Output : Pembagian sesuai hukum waris Islam
Ref    : QS. An-Nisa: 11-12
Page   : WarisanPage.tsx
Route  : /warisan
```

#### M. Audio Adzan & Murottal

```
Fitur:
  - 3-5 pilihan muadzin untuk adzan
  - Full murottal per surah (sudah ada audio per ayat)
  - Background audio player (tidak berhenti saat pindah halaman)
  - Mini player floating di bottom
```

#### N. Panduan Manasik Haji & Umrah

```
Data   : haji-umrah.json
Page   : ManasikPage.tsx
Konten :
  - Tahapan haji: ihram, tawaf, sa'i, wukuf, melontar jumrah
  - Tahapan umrah: ihram, tawaf, sa'i, tahallul
  - Doa per tahapan
  - Checklist perlengkapan
  - Tips praktis
```

#### O. Pencarian Global

```
Komponen : GlobalSearch.tsx (modal overlay)
Trigger  : Tombol search di AppBar Dashboard
Scope    :
  ├── Surah Al-Quran (nama + nomor)
  ├── Ayat Al-Quran (terjemahan — butuh index offline)
  ├── Dzikir & Doa (judul + terjemahan)
  ├── Panduan Sholat (nama)
  ├── Fitur/Halaman app
  └── Hadits (terjemahan)
```

#### P. Share & Export

```
Fitur:
  - Share ayat → gambar cantik (Canvas API / html2canvas)
  - Share jadwal sholat → gambar atau teks
  - Share dzikir → teks arab + latin + arti
  - Export jadwal mingguan → gambar / PDF
  - Share app link
```

#### Q. Onboarding Flow

```
Trigger : Pertama kali buka app (flag di settings store)
Step 1  : Selamat datang + pengenalan fitur (carousel)
Step 2  : Setup lokasi (GPS / pilih di peta Leaflet)
Step 3  : Pilih metode hitung waktu sholat
Step 4  : Ukuran font arab + preferensi tampilan
Step 5  : Aktifkan notifikasi (opsional)

Simpan  : hasCompletedOnboarding: true di settings store
```

#### R. Multi-Bahasa

```
Saat ini: Hanya Bahasa Indonesia
Target  : Indonesia + English + Melayu (Malaysia)
Library : i18next + react-i18next (lazy-loaded per bahasa)
Scope   : UI text saja (konten arab/terjemahan tetap dari API)
```

### 7.4 Ringkasan Route Baru

```
Route Baru (total +10):
├── /pengaturan/lokasi        → LocationSettingsPage (Leaflet map)
├── /quran/:num/ayah/:ayah    → QuranAyahPage (mode per-ayat)
├── /bookmark                 → BookmarkPage (koleksi bookmark)
├── /asmaul-husna             → AsmaulHusnaPage
├── /hadits                   → HaditsListPage
├── /hadits/:id               → HaditsDetailPage
├── /puasa-sunnah             → PuasaSunnahPage
├── /statistik                → StatistikPage
├── /warisan                  → WarisanPage
└── /manasik                  → ManasikPage

Route Sholat Tambahan (data JSON baru):
├── /sholat/jumat
├── /sholat/jenazah
├── /sholat/tarawih
└── /sholat/eid
```

### 7.5 Ringkasan Data/JSON Baru

```
src/data/
├── asmaul-husna.json           # 99 nama Allah
├── hadits/
│   ├── nawawi-40.json          # 40 Hadits Imam Nawawi
│   └── pilihan.json            # Hadits shahih populer
├── rotating-doa.json           # 365+ doa/ayat harian
├── sholat/
│   ├── jumat.json              # BARU
│   ├── jenazah.json            # BARU
│   ├── tarawih.json            # BARU
│   ├── eid.json                # BARU
│   └── tayammum.json           # BARU (di luar sholat tapi terkait)
└── manasik/
    ├── haji.json               # Panduan haji
    └── umrah.json              # Panduan umrah
```

### 7.6 Ringkasan Store Baru

```
src/stores/
├── sholat-tracker.store.ts     # Checklist sholat harian + streak
├── ibadah-stats.store.ts       # Agregasi statistik semua ibadah
└── puasa.store.ts              # Tracking puasa sunnah
```

---

## 8. Roadmap Implementasi

### Fase 1 — Fondasi & Lokasi (Minggu 1-2)

| #   | Task                                       | Prioritas | Effort  | Status |
| --- | ------------------------------------------ | --------- | ------- | ------ |
| 1.1 | Install Leaflet + react-leaflet            | Tinggi    | 30 min  | ✅ Done |
| 1.2 | Buat `LocationPicker` component            | Tinggi    | 2-3 jam | ✅ Done |
| 1.3 | Buat `LocationSearch` + Nominatim API      | Tinggi    | 1-2 jam | ✅ Done |
| 1.4 | Buat `useReverseGeocode` hook              | Tinggi    | 1 jam   | ✅ Done |
| 1.5 | Buat `LocationSettingsPage`                | Tinggi    | 2-3 jam | ✅ Done |
| 1.6 | Update `SettingsPage` link ke lokasi       | Tinggi    | 30 min  | ✅ Done |
| 1.7 | Update router + lazy loading               | Tinggi    | 15 min  | ✅ Done |
| 1.8 | Tambahkan Error Boundary                   | Tinggi    | 1 jam   | ✅ Done |
| 1.9 | Optimasi bundle (manual chunks)            | Sedang    | 30 min  | ✅ Done |

### Fase 2 — Al-Quran Enhanced (Minggu 3-4)

| #   | Task                                       | Prioritas | Effort  | Status |
| --- | ------------------------------------------ | --------- | ------- | ------ |
| 2.1 | `SurahNavigator` (sticky bar prev/next)    | Tinggi    | 2 jam   | ✅ Done |
| 2.2 | `JumpToAyahModal` (lompat ke ayat)         | Tinggi    | 2 jam   | ✅ Done |
| 2.3 | `QuranAyahPage` (mode per-ayat penuh)      | Tinggi    | 4-5 jam | ✅ Done |
| 2.4 | `AyahActions` (bookmark, copy, share ayat) | Tinggi    | 2-3 jam | ✅ Done |
| 2.5 | `useAyahAudio` (repeat + auto-advance)     | Sedang    | 2 jam   | ✅ Done (inline in QuranAyahPage) |
| 2.6 | Bookmark per ayat (extend bookmark store)  | Tinggi    | 1-2 jam | ✅ Done |
| 2.7 | `BookmarkPage` (koleksi semua bookmark)    | Tinggi    | 3 jam   | ✅ Done |
| 2.8 | Virtual scrolling surah panjang            | Tinggi    | 2-3 jam | ⏳ Backlog |
| 2.9 | Offline Quran cache via Dexie              | Sedang    | 3-4 jam | ⏳ Backlog |
| 2.10| Swipe gesture navigasi surah               | Sedang    | 1-2 jam | ⏳ Backlog |

### Fase 3 — Konten Islami Esensial (Minggu 5-6)

| #   | Task                                       | Prioritas | Effort  | Status |
| --- | ------------------------------------------ | --------- | ------- | ------ |
| 3.1 | Checklist sholat harian + store            | Kritis    | 3-4 jam | ✅ Done |
| 3.2 | Alarm/notifikasi waktu sholat (scheduling) | Kritis    | 4-5 jam | ✅ Done |
| 3.3 | Asmaul Husna (data + page)                 | Tinggi    | 3-4 jam | ✅ Done |
| 3.4 | Panduan sholat tambahan (data JSON)        | Tinggi    | 3-4 jam | ✅ Done |
| 3.5 | Doa harian rotating di Dashboard           | Tinggi    | 2 jam   | ✅ Done |
| 3.6 | Persist dzikir counter progress            | Tinggi    | 1-2 jam | ✅ Done |
| 3.7 | Integrasi bookmark di semua halaman        | Tinggi    | 2-3 jam | ✅ Done |

### Fase 4 — Pengayaan Lanjut (Minggu 7-8)

| #   | Task                                       | Prioritas | Effort  | Status |
| --- | ------------------------------------------ | --------- | ------- | ------ |
| 4.1 | Kumpulan Hadits (data + 2 page)            | Tinggi    | 4-5 jam | ✅ Done |
| 4.2 | Jadwal Puasa Sunnah + kalkulasi otomatis   | Tinggi    | 3-4 jam | ✅ Done |
| 4.3 | Ramadan Mode (deteksi + UI khusus)         | Sedang    | 4-5 jam | ✅ Done |
| 4.4 | Arah kiblat di peta (Leaflet integration)  | Sedang    | 2-3 jam | ✅ Done |
| 4.5 | Statistik ibadah + visualisasi             | Sedang    | 4-5 jam | ✅ Done |
| 4.6 | Onboarding flow (first-time setup)         | Sedang    | 3-4 jam | ✅ Done |
| 4.7 | Enhanced PWA caching strategy              | Sedang    | 1-2 jam | ✅ Done |

### Fase 5 — Polish & Premium (Minggu 9-10)

| #   | Task                                       | Prioritas | Effort  |
| --- | ------------------------------------------ | --------- | ------- |
| 5.1 | Pencarian global                           | Sedang    | 3-4 jam |
| 5.2 | Share ayat/dzikir (gambar cantik)          | Sedang    | 3-4 jam |
| 5.3 | Audio adzan per waktu sholat               | Sedang    | 2-3 jam |
| 5.4 | Kalkulator warisan (faroidh)               | Rendah    | 4-5 jam |
| 5.5 | Panduan manasik haji & umrah               | Rendah    | 3-4 jam |
| 5.6 | Multi-bahasa (i18n)                        | Rendah    | 5-6 jam |
| 5.7 | Tema kustom                                | Rendah    | 2-3 jam |

---

## Appendix A: Struktur Type LocationData (Extended)

```ts
// types/index.ts — perluasan tipe lokasi
export interface LocationData {
  latitude: number;
  longitude: number;
  city?: string;
  district?: string;      // BARU: kecamatan / kelurahan
  province?: string;       // BARU: provinsi
  country?: string;
  displayName?: string;    // BARU: alamat lengkap dari Nominatim
}
```

## Appendix B: Nominatim API Reference

```
Forward Geocoding (search):
GET https://nominatim.openstreetmap.org/search
  ?q=menteng+jakarta
  &format=json
  &limit=5
  &countrycodes=id
  &accept-language=id

Response: [
  {
    "lat": "-6.1944",
    "lon": "106.8229",
    "display_name": "Menteng, Jakarta Pusat, DKI Jakarta, Indonesia",
    "address": {
      "suburb": "Menteng",
      "city": "Jakarta Pusat",
      "state": "DKI Jakarta",
      "country": "Indonesia"
    }
  }
]

Reverse Geocoding:
GET https://nominatim.openstreetmap.org/reverse
  ?lat=-6.1944
  &lon=106.8229
  &format=json
  &accept-language=id

Response: {
  "display_name": "Jl. Menteng Raya, Menteng, Jakarta Pusat, DKI Jakarta, Indonesia",
  "address": {
    "road": "Jl. Menteng Raya",
    "suburb": "Menteng",
    "city": "Jakarta Pusat",
    "state": "DKI Jakarta",
    "country": "Indonesia"
  }
}

Rate Limit: Max 1 request per detik
User-Agent: Wajib menyertakan nama aplikasi
```

## Appendix C: Leaflet Tile Layer

```ts
// OpenStreetMap (gratis, default)
const OSM_TILE = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

// Alternative: CartoDB Positron (clean, minimal)
const CARTO_TILE = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
const CARTO_ATTR = '&copy; OpenStreetMap &copy; CARTO';

// Dark mode tile
const CARTO_DARK = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
```

## Appendix D: Perbandingan Solusi Map

| Library         | Size (gzip) | API Key | Offline | Touch | Kustomisasi | Pilihan  |
| --------------- | ----------- | ------- | ------- | ----- | ----------- | -------- |
| **Leaflet.js**  | ~40KB       | Tidak   | Partial | Ya    | Tinggi      | ✅ Dipilih |
| Google Maps     | ~100KB+     | Ya ($)  | Tidak   | Ya    | Sedang      | ❌        |
| Mapbox GL       | ~200KB      | Ya      | Ya      | Ya    | Tinggi      | ❌        |
| OpenLayers      | ~150KB      | Tidak   | Partial | Ya    | Tinggi      | ❌        |

**Alasan memilih Leaflet.js:**
- Bundle size paling kecil (~40KB gzip)
- Tidak butuh API key (OpenStreetMap tiles gratis)
- Ekosistem plugin besar (marker cluster, geosearch, dll)
- react-leaflet wrapper mature & well-maintained
- Mobile-first touch interaction out of the box
- Cocok untuk use case sederhana (pin lokasi)

## Appendix E: equran.id API — Struktur Data Navigasi

```
GET /api/v2/surat/{number}

Response.data:
{
  suratSelanjutnya: { nomor, nama, namaLatin, jumlahAyat } | false,
  suratSebelumnya:  { nomor, nama, namaLatin, jumlahAyat } | false,
  ayat: [
    { nomorAyat, teksArab, teksLatin, teksIndonesia, audio: { "01": url, ... } }
  ]
}

// API sudah menyediakan data prev/next surah & array ayat lengkap
// Tidak ada endpoint per-ayat individual — data ayat sudah included dalam surah
// Mode per-ayat dapat diimplementasi client-side dari data surah yang sudah di-load
```

## Appendix F: Ringkasan Seluruh Halaman App (Existing + Planned)

```
Existing (17 halaman):
├── /                           Dashboard
├── /sholat                     Daftar panduan sholat
├── /sholat/:id                 Detail panduan sholat
├── /wudhu                      Panduan wudhu
├── /quran                      Daftar 114 surah
├── /quran/:num                 Baca surah
├── /quran/:num/tafsir          Tafsir surah
├── /dzikir                     Daftar kategori dzikir
├── /dzikir/:categoryId         Detail dzikir + counter
├── /tasbih                     Tasbih digital
├── /qibla                      Kompas kiblat
├── /kalender                   Kalender hijriah
├── /zakat                      Kalkulator zakat
├── /pengaturan                 Pengaturan
├── /lainnya                    Menu lainnya
├── /quran/:num/tafsir          Tafsir per surah
└── (QuranTafsirPage)

Planned (+12 halaman):
├── /pengaturan/lokasi          Atur lokasi (Leaflet map)
├── /quran/:num/ayah/:ayah      Mode per-ayat
├── /bookmark                   Koleksi bookmark
├── /asmaul-husna               99 Nama Allah
├── /hadits                     Daftar hadits
├── /hadits/:id                 Detail hadits
├── /puasa-sunnah               Jadwal puasa sunnah
├── /statistik                  Statistik ibadah
├── /warisan                    Kalkulator warisan
├── /manasik                    Panduan haji & umrah
├── /sholat/jumat               (data baru, route existing)
└── /sholat/jenazah             (data baru, route existing)

Total target: 29 halaman
```
