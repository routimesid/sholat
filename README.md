# Tuntunan Ibadah Islam — PWA

Aplikasi Progressive Web App (PWA) pendamping ibadah harian Muslim berbasis React 19, TypeScript, Vite 8, Tailwind CSS v4, dan Workbox.

## Fitur Utama
- **Jadwal Sholat & Countdown Real-Time** — Kalkulasi lokal offline (`adhan.js`), 6 metode hitung (default Kemenag RI), mode Ramadan otomatis (Umm al-Qura), dan pengingat sholat per waktu.
- **Pelacak & Statistik Ibadah** — Tracker sholat 5 waktu berbasis tanggal lokal, streak otomatis, heatmap 7 minggu, dan grafik mingguan.
- **Panduan Sholat & Wudhu** — 14 panduan sholat (wajib, fardhu kifayah, & sunnah) yang dimuat *on-demand* per halaman, serta panduan wudhu lengkap.
- **Al-Quran Digital** — 114 surah (`equran.id`), tafsir Kemenag RI, mode per-ayat, lompat ayat, 6 qari murottal dengan fallback CDN, dan penanda terakhir dibaca.
- **Dzikir, Doa, Tahlil & Tasbih Digital** — Counter persisten dengan haptic feedback & riwayat.
- **Arah Kiblat** — Kompas sensor `deviceorientationabsolute` (Android) / `webkitCompassHeading` (iOS) + peta jalur *great-circle geodesic* menuju Ka'bah.
- **Kalender Hijriah & Puasa Sunnah** — Kalender Hijriah dengan fallback offline Umm al-Qura serta kalkulasi puasa sunnah yang mengecualikan hari haram berpuasa.
- **Kalkulator Zakat, Asmaul Husna, 42 Hadits Imam Nawawi & Bookmark**.

## Perintah Pengembangan

```bash
npm install         # Instal dependensi
npm run dev         # Jalankan server pengembangan
npm run typecheck   # Cek tipe TypeScript
npm run lint        # Jalankan ESLint
npm run test        # Jalankan unit test (Vitest)
npm run build       # Build produksi + Service Worker
npm run check       # Quality gate lengkap (typecheck + lint + test + build)
```

## Deploy

Konfigurasikan `DEPLOY_HOST` (dan opsional `DEPLOY_USER`, `DEPLOY_PATH`, `DEPLOY_DOMAIN`) di environment atau file `.env.deploy`, lalu jalankan:

```bash
./deploy/deploy.sh
```
