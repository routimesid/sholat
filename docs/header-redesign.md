# Kajian & Redesign: Header Layout

## Daftar Isi

1. [Ringkasan Masalah](#1-ringkasan-masalah)
2. [Analisis Mendalam Layout Saat Ini](#2-analisis-mendalam-layout-saat-ini)
3. [Audit Penggunaan Ruang Layar](#3-audit-penggunaan-ruang-layar)
4. [Pola Penggunaan PageHeader per Halaman](#4-pola-penggunaan-pageheader-per-halaman)
5. [Identifikasi Masalah UX](#5-identifikasi-masalah-ux)
6. [Studi Referensi Aplikasi Serupa](#6-studi-referensi-aplikasi-serupa)
7. [Proposal Redesign](#7-proposal-redesign)
8. [Spesifikasi Teknis Implementasi](#8-spesifikasi-teknis-implementasi)
9. [Migration Plan](#9-migration-plan)
10. [Tracking Implementasi](#10-tracking-implementasi)

---

## 1. Ringkasan Masalah

Aplikasi saat ini memiliki **double header stacking** — `Header` (app-level, sticky) dan `PageHeader` (page-level, static) yang ditampilkan bersamaan di hampir semua halaman. Ini menciptakan:

- **~126px ruang layar dikonsumsi header** sebelum konten muncul (~19% viewport pada perangkat 667px)
- **~64px+ dikonsumsi BottomNav** (fixed di bawah)
- Hanya **~72% viewport** tersedia untuk konten aktual
- Informasi redundan antar kedua header
- Pengalaman pengguna sub-optimal pada perangkat kecil

---

## 2. Analisis Mendalam Layout Saat Ini

### 2.1. Struktur Tiga Lapis

```
┌─────────────────────────────────────┐
│  HEADER (AppLayout)                 │  sticky top-0, z-40
│  "Tuntunan Ibadah"                  │  gradient-header + pattern-islamic
│  📍 Jakarta · 15 Safar 1447 H      │  ~70px tinggi
├─────────────────────────────────────┤
│  PAGE HEADER                        │  static, bg-elevated
│  "Al-Quran" · 114 Surah            │  ~56px tinggi
│  [← Back]           [⚙️ Actions]   │  border-bottom
├─────────────────────────────────────┤
│                                     │
│  KONTEN HALAMAN                     │  flex-1, scrollable
│  (cards, lists, forms, dll)         │
│                                     │  safe-bottom: 4.5rem
│                                     │
├─────────────────────────────────────┤
│  BOTTOM NAV (fixed)                 │  fixed bottom-0, z-50
│  🏠 📖 📗 🤲 ⋯                     │  h-16 (64px) + safe area
└─────────────────────────────────────┘
```

### 2.2. Komponen: Header (AppLayout)

**File:** `src/components/layout/Header.tsx`

```
Konten yang ditampilkan:
├── Logo ikon (Landmark) + "Tuntunan Ibadah"
├── Tombol toggle tema (🌙/☀️)
├── Lokasi kota (📍 Jakarta)
└── Tanggal Hijriyah (15 Safar 1447 H)
```

**Properti CSS:**
- `sticky top-0 z-(--z-header)` → selalu terlihat saat scroll
- `gradient-header` → linear-gradient primary-900 → primary-800
- `pattern-islamic` → SVG pattern overlay (salib dekoratif)
- `safe-top` → respects notch/status bar
- `px-4 pt-3 pb-4` → padding ekstra bawah ~16px

**Estimasi tinggi:** `safe-area-top + 12px + 32px(row1) + 8px(gap) + 20px(row2) + 16px = ~88px` (tanpa safe area ~70px)

### 2.3. Komponen: PageHeader

**File:** `src/components/ui/PageHeader.tsx`

```
Konten yang ditampilkan:
├── [← Tombol Back] (opsional)
├── Title halaman (teks utama)
├── Subtitle (teks sekunder, opsional)
└── [Right Action] (opsional: bookmark, dll)
```

**Properti CSS:**
- `px-4 py-3` → padding 12px vertikal
- `bg-elevated border-b border-surface-200` → background solid + border
- **TIDAK sticky** → hilang saat scroll

**Estimasi tinggi:** `12px + 24px(title) + 16px(subtitle) + 12px = ~56px` (tanpa subtitle ~44px)

### 2.4. Komponen: BottomNav

**File:** `src/components/layout/BottomNav.tsx`

- `fixed bottom-0` → selalu terlihat
- `h-16` = 64px + `safe-area-inset-bottom`
- 5 item navigasi: Beranda, Sholat, Al-Quran, Dzikir, Lainnya

---

## 3. Audit Penggunaan Ruang Layar

### 3.1. Distribusi Viewport (perangkat 667px — iPhone SE/8)

| Elemen | Tinggi | % Viewport |
|--------|--------|------------|
| Status bar (safe area) | ~20px | 3.0% |
| **Header** (sticky) | **~70px** | **10.5%** |
| **PageHeader** (static) | **~56px** | **8.4%** |
| **BottomNav** (fixed) | **~64px** | **9.6%** |
| Safe area bawah | ~34px | 5.1% |
| **Konten tersedia** | **~423px** | **63.4%** |

### 3.2. Distribusi pada Halaman Berbeda

**Dashboard (TANPA PageHeader):**
```
Header:     70px  (10.5%)
Konten:    499px  (74.8%)  ← paling banyak ruang
BottomNav:  64px  (9.6%)
Safe areas: 34px  (5.1%)
```

**Halaman Detail (DENGAN PageHeader + Back):**
```
Header:     70px  (10.5%)
PageHeader: 56px  (8.4%)   ← tambahan overhead
Konten:    443px  (66.4%)
BottomNav:  64px  (9.6%)
Safe areas: 34px  (5.1%)
```

**Al-Quran List (PageHeader + sticky search):**
```
Header:     70px  (10.5%)
PageHeader: 56px  (8.4%)
Search bar: 48px  (7.2%)   ← triple header effect!
Konten:    395px  (59.2%)
BottomNav:  64px  (9.6%)
Safe areas: 34px  (5.1%)
```

> ⚠️ **Pada QuranListPage, hanya 59% viewport untuk konten aktual.**

---

## 4. Pola Penggunaan PageHeader per Halaman

### 4.1. Halaman TANPA PageHeader

| Halaman | Alasan |
|---------|--------|
| DashboardPage | Konten hero card langsung di bawah Header |

### 4.2. Halaman dengan PageHeader TANPA Back Button (Tab Utama)

| Halaman | Title | Subtitle |
|---------|-------|----------|
| SholatListPage | "Panduan Sholat" | "Tata cara sholat lengkap" |
| QuranListPage | "Al-Quran" | "114 Surah" |
| DzikirListPage | "Dzikir & Doa" | "Kumpulan dzikir dan doa harian" |
| MorePage | "Lainnya" | "Menu tambahan" |

> **Insight:** Halaman-halaman ini sudah bisa diidentifikasi dari BottomNav label.
> Title "Al-Quran" redundan karena BottomNav sudah highlight icon "Al-Quran".

### 4.3. Halaman dengan PageHeader + Back Button (Sub-halaman)

| Halaman | Title | Right Action |
|---------|-------|-------------|
| SholatDetailPage | Nama sholat | — |
| QuranSurahPage | Nama surah | Tafsir + Bookmark |
| QuranTafsirPage | "Tafsir [nama]" | — |
| DzikirDetailPage | Nama kategori | — |
| WudhuPage | "Panduan Wudhu" | — |
| TasbihPage | "Tasbih Digital" | — |
| QiblaPage | "Arah Kiblat" | — |
| HijriCalendarPage | Bulan/tahun | — |
| ZakatPage | "Kalkulator Zakat" | — |
| SettingsPage | "Pengaturan" | — |

> **Insight:** Sub-halaman ini membutuhkan Back button dan konteks judul.
> Tapi informasi lokasi/tanggal Hijriyah di Header App tidak relevan di sini.

---

## 5. Identifikasi Masalah UX

### 5.1. 🔴 Double Header Redundansi (Kritis)

**Masalah:** Pengguna melihat DUA bar horizontal sebelum konten:

```
┌─────────────────────┐
│ Tuntunan Ibadah  🌙 │  ← "Apa ini?"
│ 📍 Jakarta · Safar  │
├─────────────────────┤
│ Al-Quran · 114 surah│  ← "Oh, ini halaman Al-Quran"
├─────────────────────┤
│ [Konten mulai sini] │  ← Baru di sini konten dimulai
```

- Header App menampilkan branding + info yang **tidak berubah antar halaman**
- PageHeader menampilkan konteks halaman yang **sebenarnya dibutuhkan pengguna**
- Pengguna harus "melewati" 126px area non-konten setiap pindah halaman

### 5.2. 🔴 PageHeader Tidak Sticky — Kehilangan Konteks (Kritis)

**Masalah:** Saat scroll ke bawah di QuranSurahPage, PageHeader hilang tapi Header App tetap terlihat.

```
Setelah scroll:
┌─────────────────────┐
│ Tuntunan Ibadah  🌙 │  ← Tetap terlihat (TIDAK berguna saat baca Quran)
│ 📍 Jakarta · Safar  │
├─────────────────────┤
│  ... ayat-ayat ...  │  ← Tidak ada indikasi surah apa yang sedang dibaca
│  ... ayat-ayat ...  │  ← Tombol back juga hilang
```

- Pengguna kehilangan konteks surah yang sedang dibaca
- Tidak bisa langsung tekan back tanpa scroll ke atas
- Header App yang sticky malah menampilkan info yang tidak relevan

### 5.3. 🟡 Informasi Tidak Kontekstual (Sedang)

- **Lokasi kota** berguna hanya di Dashboard (waktu sholat) dan Qibla
- **Tanggal Hijriyah** berguna hanya di Dashboard dan Kalender
- Di halaman Quran, Dzikir, Sholat Detail — info ini hanya menghabiskan ruang

### 5.4. 🟡 Search Box Triple Layer (Sedang)

- QuranListPage: Header (70px) + PageHeader (56px) + Sticky Search (48px) = **174px** sebelum konten
- Daftar surah pertama baru muncul setelah 26% viewport terpakai

### 5.5. 🟡 Branding Berlebihan (Sedang)

- "Tuntunan Ibadah" + ikon Landmark terlihat di SETIAP halaman
- Pada penggunaan aktual, pengguna sudah tahu aplikasi apa yang mereka buka
- Branding sebaiknya hanya di splash screen/Dashboard

### 5.6. 🟢 BottomNav Tidak Dapat Digeser (Minor)

- BottomNav menggunakan 64px permanent di semua halaman
- Saat membaca Quran/konten panjang, ini memakan ruang bawah
- Banyak app modern menyembunyikan nav saat scroll ke bawah

---

## 6. Studi Referensi Aplikasi Serupa

### 6.1. Muslim Pro

```
Pola: Single header yang kontekstual
┌───────────────────────┐
│ ← Al-Quran    🔍 ⚙️  │  ← Satu bar: back + title + actions
├───────────────────────┤
│ [Konten langsung]     │
├───────────────────────┤
│ 🕌 📖 🧭 🤲 ⋯       │  ← Bottom nav
└───────────────────────┘
- Header app TIDAK terpisah dari page header
- Dashboard: header = branding + lokasi
- Sub-halaman: header = back + title + actions
- Header berubah per halaman (kontekstual)
```

### 6.2. Quran.com (Web)

```
Pola: Collapsible top bar
┌───────────────────────┐
│ ← Al-Fatihah  🔊 ⚙️  │  ← Sticky bar (back + surah nav + settings)
├───────────────────────┤
│ [Ayat langsung]       │  ← Konten dimulai segera
└───────────────────────┘
- Satu header yang berubah konteks
- Scroll down → header bisa menyusut
- Tidak ada app-level branding bar
```

### 6.3. quran.nu.or.id

```
Pola: Minimal navigation bar
┌───────────────────────┐
│ NU Online  🔍  ≡      │  ← Brand bar (bisa hilang saat scroll)
├───────────────────────┤
│ Al-Fatihah            │  ← In-page navigation
│ Makkiyah · 7 Ayat     │
├───────────────────────┤
│ [Ayat langsung]       │
└───────────────────────┘
- Brand bar auto-hide saat scroll ke bawah
- Konteks surah ada di dalam konten, bukan di header terpisah
```

### 6.4. Pola Umum yang Diadopsi

| Fitur | Muslim Pro | Quran.com | quran.nu.or.id | **App Saat Ini** |
|-------|:----------:|:---------:|:--------------:|:----------------:|
| Single header | ✅ | ✅ | ✅ | ❌ (double) |
| Header kontekstual | ✅ | ✅ | ✅ | ❌ (statis) |
| Sticky page context | ✅ | ✅ | ⚠️ | ❌ |
| Auto-hide saat scroll | ⚠️ | ✅ | ✅ | ❌ |
| Branding minimal | ✅ | ✅ | ⚠️ | ❌ |

---

## 7. Proposal Redesign

### 7.1. Prinsip Desain

1. **Content-first** — Maksimalkan ruang untuk konten yang pengguna butuhkan
2. **Context-aware** — Header menampilkan info relevan per halaman
3. **Single chrome** — Satu bar navigasi atas, bukan dua
4. **Progressive disclosure** — Info sekunder muncul saat dibutuhkan

### 7.2. Arsitektur Baru: Unified Header

```
SEBELUM (double header):                SESUDAH (unified header):
┌──────────────────────┐               ┌──────────────────────┐
│ Tuntunan Ibadah   🌙 │               │ 🕌 Tuntunan Ibadah🌙 │  ← Dashboard only
│ 📍 Jakarta · Safar   │               │ 📍 Jakarta · Safar   │
├──────────────────────┤               ├──────────────────────┤
│ Al-Quran · 114 Surah │               │ [Konten langsung]    │  
├──────────────────────┤               
│ [Konten]             │               
                                       ┌──────────────────────┐
                                       │ ← Al-Quran      🔍   │  ← Sub-halaman
                                       ├──────────────────────┤
                                       │ [Konten langsung]    │
```

### 7.3. Desain per Konteks Halaman

#### A. Dashboard (Beranda)

```
┌──────────────────────────────┐
│ 🕌 Tuntunan Ibadah       🌙 │  ← Compact header: branding + tema
│ 📍 Jakarta · 15 Safar 1447  │  ← Lokasi + Hijriyah di baris dua
├──────────────────────────────┤
│ [Prayer time hero card]     │  ← Konten langsung dimulai
│ [Quick actions grid]        │
│ ...                         │
├──────────────────────────────┤
│ 🏠  📖  📗  🤲  ⋯          │  ← Bottom nav
└──────────────────────────────┘
```

- Header menampilkan branding + info kontekstual
- Tidak ada PageHeader terpisah
- Tinggi header: ~56px (vs 70px sebelumnya)

#### B. Tab Utama (Sholat, Al-Quran, Dzikir, Lainnya)

```
┌──────────────────────────────┐
│ Al-Quran                 🌙  │  ← Title halaman LANGSUNG di header
│ 114 Surah · Makkiyah        │  ← Subtitle opsional
├──────────────────────────────┤
│ 🔍 Cari surah...            │  ← Search terintegrasi
├──────────────────────────────┤
│ [Daftar surah]              │  ← Konten dimulai lebih cepat!
├──────────────────────────────┤
│ 🏠  📖  📗  🤲  ⋯          │
└──────────────────────────────┘
```

- Header berubah: **title halaman menggantikan branding**
- Tidak ada PageHeader terpisah
- BottomNav sudah menunjukkan halaman aktif
- Hemat ~56px tinggi

#### C. Sub-halaman (Detail Surah, Sholat, Dzikir, dll)

```
┌──────────────────────────────┐
│ ←  Al-Fatihah     📖  🔖    │  ← Back + title + actions
│    Pembukaan · 7 Ayat        │  ← Subtitle
├──────────────────────────────┤
│ [Konten langsung]            │
├──────────────────────────────┤
│ 🏠  📖  📗  🤲  ⋯          │
└──────────────────────────────┘
```

- Satu bar: back button + konteks halaman + actions
- **Sticky** — tetap terlihat saat scroll
- Hemat ~70px (Header App dihilangkan)

#### D. Mode Immersive (Baca Quran, Tasbih)

```
┌──────────────────────────────┐
│ ←  Al-Fatihah     📖  🔖    │  ← Sticky, menyusut saat scroll
├──────────────────────────────┤
│ بِسْمِ اللَّهِ              │
│ Bismillāhir-raḥmānir-raḥīm  │  ← Maksimal ruang untuk konten
│                               │
│ (tanpa bottom nav visible     │  ← Bottom nav auto-hide
│  saat scroll aktif)           │
│                               │
│ [tap layar → nav muncul]     │
└──────────────────────────────┘
```

### 7.4. Perbandingan Ruang Konten

| Konteks | Sebelum | Sesudah | Perbaikan |
|---------|---------|---------|-----------|
| Dashboard | 499px (74.8%) | 513px (76.9%) | +14px (+2.1%) |
| Tab Utama | 443px (66.4%) | 513px (76.9%) | +70px (+10.5%) |
| Sub-halaman | 443px (66.4%) | 499px (74.8%) | +56px (+8.4%) |
| Quran List (dgn search) | 395px (59.2%) | 465px (69.7%) | +70px (+10.5%) |
| Quran Read (immersive) | 443px (66.4%) | ~559px (83.8%) | +116px (+17.4%) |

---

## 8. Spesifikasi Teknis Implementasi

### 8.1. Perubahan Arsitektur Komponen

#### Hapus: `Header.tsx` sebagai komponen always-visible

#### Buat: `AppBar.tsx` — Unified Adaptive Header

```tsx
// src/components/layout/AppBar.tsx
interface AppBarProps {
  variant: "dashboard" | "tab" | "detail";
  title: string;
  subtitle?: string;
  showBack?: boolean;
  rightActions?: React.ReactNode;
  className?: string;
}
```

**Logika variant:**
- `dashboard` → Logo + branding + lokasi + hijriyah + theme toggle
- `tab` → Title halaman + subtitle + theme toggle (tanpa branding)
- `detail` → Back button + title + subtitle + right actions

**CSS:**
```css
.app-bar {
  position: sticky;
  top: 0;
  z-index: var(--z-header);
  /* Variant: dashboard → gradient-header */
  /* Variant: tab → bg-elevated border-b */
  /* Variant: detail → bg-elevated border-b */
}
```

#### Ubah: `AppLayout.tsx`

```tsx
// SEBELUM:
<Header />           // ← Selalu tampil
<main><Outlet /></main>

// SESUDAH:
<main><Outlet /></main>  // ← Halaman mengatur header sendiri
```

Header dipindahkan **ke dalam masing-masing halaman**, bukan di layout. Ini memungkinkan setiap halaman menentukan variant header yang tepat.

Atau alternatif: gunakan **context/route metadata** untuk mengontrol header dari layout:

```tsx
// ALTERNATIF SESUDAH (lebih clean):
<AppBar {...routeHeaderConfig} />   // ← Diatur per route
<main><Outlet /></main>
```

#### Hapus: `PageHeader.tsx`

Digantikan oleh `AppBar` yang sudah menghandle semua variant.

### 8.2. Perubahan per Halaman

| Halaman | Sebelum | Sesudah |
|---------|---------|---------|
| DashboardPage | Tidak ada PageHeader | AppBar variant="dashboard" |
| SholatListPage | PageHeader (no back) | AppBar variant="tab" title="Panduan Sholat" |
| QuranListPage | PageHeader (no back) | AppBar variant="tab" title="Al-Quran" |
| DzikirListPage | PageHeader (no back) | AppBar variant="tab" title="Dzikir & Doa" |
| MorePage | PageHeader (no back) | AppBar variant="tab" title="Lainnya" |
| SholatDetailPage | PageHeader (back) | AppBar variant="detail" showBack title={name} |
| QuranSurahPage | PageHeader (back + actions) | AppBar variant="detail" showBack rightActions={...} |
| QuranTafsirPage | PageHeader (back) | AppBar variant="detail" showBack |
| DzikirDetailPage | PageHeader (back) | AppBar variant="detail" showBack |
| WudhuPage | PageHeader (back) | AppBar variant="detail" showBack |
| TasbihPage | PageHeader (back) | AppBar variant="detail" showBack |
| QiblaPage | PageHeader (back) | AppBar variant="detail" showBack |
| HijriCalendarPage | PageHeader (back) | AppBar variant="detail" showBack |
| ZakatPage | PageHeader (back) | AppBar variant="detail" showBack |
| SettingsPage | PageHeader (back) | AppBar variant="detail" showBack |

### 8.3. Sticky AppBar dengan Scroll Integration

```tsx
// Hook untuk scroll direction
function useScrollDirection() {
  const [direction, setDirection] = useState<"up" | "down">("up");
  const [atTop, setAtTop] = useState(true);
  // ... scroll listener logic
  return { direction, atTop };
}
```

**AppBar scroll behavior:**
- `variant="dashboard"` → Selalu terlihat (halaman pendek)
- `variant="tab"` → Sticky, compact saat scroll down (menyusut subtitle)
- `variant="detail"` → Sticky selalu (pengguna perlu back button)

### 8.4. BottomNav Auto-hide (Opsional/Fase 2)

```tsx
// BottomNav dengan auto-hide
function BottomNav() {
  const { direction } = useScrollDirection();
  
  return (
    <nav className={cn(
      "fixed bottom-0 transition-transform duration-200",
      direction === "down" && "translate-y-full" // Sembunyikan
    )}>
```

### 8.5. Perubahan CSS yang Diperlukan

```css
/* Hapus safe-bottom hardcoded 4.5rem, gunakan CSS variable */
.safe-bottom {
  padding-bottom: calc(var(--spacing-safe-bottom) + var(--nav-height, 4.5rem));
}

/* AppBar base */
.app-bar {
  position: sticky;
  top: 0;
  z-index: var(--z-header);
  transition: all var(--transition-fast);
}

/* AppBar compact mode (saat scroll) */
.app-bar--compact {
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}
.app-bar--compact .app-bar__subtitle {
  display: none;
}
```

### 8.6. File yang Terdampak

| File | Aksi | Tingkat Perubahan |
|------|------|-------------------|
| `src/components/layout/AppLayout.tsx` | Hapus `<Header />` | Kecil |
| `src/components/layout/Header.tsx` | **Hapus / rename** | Besar |
| `src/components/ui/PageHeader.tsx` | **Hapus** | Besar |
| `src/components/layout/AppBar.tsx` | **Buat baru** | Baru |
| `src/hooks/useScrollDirection.ts` | **Buat baru** | Baru |
| `src/styles/globals.css` | Update layout tokens | Sedang |
| `src/pages/DashboardPage.tsx` | Tambah AppBar dashboard | Kecil |
| `src/pages/SholatListPage.tsx` | Ganti PageHeader → AppBar | Kecil |
| `src/pages/QuranListPage.tsx` | Ganti PageHeader → AppBar | Kecil |
| `src/pages/QuranSurahPage.tsx` | Ganti PageHeader → AppBar | Kecil |
| `src/pages/QuranTafsirPage.tsx` | Ganti PageHeader → AppBar | Kecil |
| `src/pages/DzikirListPage.tsx` | Ganti PageHeader → AppBar | Kecil |
| `src/pages/DzikirDetailPage.tsx` | Ganti PageHeader → AppBar | Kecil |
| `src/pages/WudhuPage.tsx` | Ganti PageHeader → AppBar | Kecil |
| `src/pages/TasbihPage.tsx` | Ganti PageHeader → AppBar | Kecil |
| `src/pages/QiblaPage.tsx` | Ganti PageHeader → AppBar | Kecil |
| `src/pages/HijriCalendarPage.tsx` | Ganti PageHeader → AppBar | Kecil |
| `src/pages/ZakatPage.tsx` | Ganti PageHeader → AppBar | Kecil |
| `src/pages/SettingsPage.tsx` | Ganti PageHeader → AppBar | Kecil |
| `src/pages/MorePage.tsx` | Ganti PageHeader → AppBar | Kecil |

---

## 9. Migration Plan

### Fase 1: Unified AppBar (Dampak Tertinggi)

1. Buat `AppBar.tsx` dengan 3 variant
2. Buat `useScrollDirection` hook
3. Update `AppLayout.tsx` — hapus `<Header />`
4. Migrasi semua halaman dari `PageHeader` → `AppBar`
5. Update `globals.css` — hapus style Header lama, tambah AppBar styles
6. Hapus `Header.tsx` dan `PageHeader.tsx`

**Estimasi perubahan:** 20 file, ~300 baris berubah

### Fase 2: BottomNav Auto-hide (Opsional)

1. Integrate `useScrollDirection` ke `BottomNav`
2. Update `safe-bottom` menjadi responsive
3. Tambah transisi smooth hide/show

### Fase 3: Polish (Opsional)

1. AppBar compact mode saat scroll
2. Backdrop blur pada AppBar untuk estetika
3. Gesture swipe-back support
4. Animasi transisi antar halaman

---

### Ringkasan Dampak

| Metrik | Sebelum | Sesudah | Perubahan |
|--------|---------|---------|-----------|
| Header height (tab) | 126px | 56px | **-70px (-56%)** |
| Header height (detail) | 126px | 56px | **-70px (-56%)** |
| Konten viewport (tab) | 66.4% | 76.9% | **+10.5%** |
| Konten viewport (Quran list) | 59.2% | 69.7% | **+10.5%** |
| Komponen header | 2 | 1 | **-1 komponen** |
| Sticky konteks saat scroll | ❌ | ✅ | **Perbaikan UX** |
| Info kontekstual per halaman | ❌ | ✅ | **Perbaikan UX** |

---

## 10. Tracking Implementasi

### Status: ✅ SELESAI

| # | Langkah | Status | File |
|---|---------|--------|------|
| 1 | Buat komponen `AppBar` unified | ✅ | `src/components/layout/AppBar.tsx` (baru) |
| 2 | Hapus `<Header />` dari AppLayout | ✅ | `src/components/layout/AppLayout.tsx` |
| 3 | Migrasi DashboardPage → `variant="dashboard"` | ✅ | `src/pages/DashboardPage.tsx` |
| 4 | Migrasi SholatListPage → `variant="tab"` | ✅ | `src/pages/SholatListPage.tsx` |
| 5 | Migrasi QuranListPage → `variant="tab"` | ✅ | `src/pages/QuranListPage.tsx` |
| 6 | Migrasi DzikirListPage → `variant="tab"` | ✅ | `src/pages/DzikirListPage.tsx` |
| 7 | Migrasi MorePage → `variant="tab"` | ✅ | `src/pages/MorePage.tsx` |
| 8 | Migrasi SholatDetailPage → `variant="detail"` | ✅ | `src/pages/SholatDetailPage.tsx` |
| 9 | Migrasi QuranSurahPage → `variant="detail"` | ✅ | `src/pages/QuranSurahPage.tsx` |
| 10 | Migrasi QuranTafsirPage → `variant="detail"` | ✅ | `src/pages/QuranTafsirPage.tsx` |
| 11 | Migrasi DzikirDetailPage → `variant="detail"` | ✅ | `src/pages/DzikirDetailPage.tsx` |
| 12 | Migrasi WudhuPage → `variant="detail"` | ✅ | `src/pages/WudhuPage.tsx` |
| 13 | Migrasi TasbihPage → `variant="detail"` | ✅ | `src/pages/TasbihPage.tsx` |
| 14 | Migrasi QiblaPage → `variant="detail"` | ✅ | `src/pages/QiblaPage.tsx` |
| 15 | Migrasi HijriCalendarPage → `variant="detail"` | ✅ | `src/pages/HijriCalendarPage.tsx` |
| 16 | Migrasi ZakatPage → `variant="detail"` | ✅ | `src/pages/ZakatPage.tsx` |
| 17 | Migrasi SettingsPage → `variant="detail"` | ✅ | `src/pages/SettingsPage.tsx` |
| 18 | Hapus `Header.tsx` dan `PageHeader.tsx` | ✅ | `src/components/layout/Header.tsx`, `src/components/ui/PageHeader.tsx` (dihapus) |
| 19 | TypeScript check (`tsc --noEmit`) | ✅ | 0 errors |
| 20 | Production build (`vite build`) | ✅ | Build sukses 1.34s |

### Komponen Baru: `AppBar.tsx`

3 variant via sub-components:
- **`DashboardBar`** — gradient + branding + lokasi + tanggal hijriah + theme toggle
- **`TabBar`** — judul besar + subtitle + theme toggle (untuk halaman tab utama)
- **`DetailBar`** — back button + judul + subtitle + rightAction (untuk sub-halaman)

### File Dihapus
- `src/components/layout/Header.tsx` — digantikan oleh AppBar
- `src/components/ui/PageHeader.tsx` — digantikan oleh AppBar
