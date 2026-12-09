# Tuntunan Ibadah Islam

Aplikasi pendamping ibadah harian untuk umat Islam, berjalan sebagai PWA dari peramban: bisa dipasang di layar utama ponsel dan tetap bekerja luring setelah dibuka pertama kali.

Dibangun pada Ramadhan 2026 dan dibagikan gratis sebagai karya amal. Silakan dipakai, dipelajari, dan dikembangkan.

## Isi aplikasi

- **Jadwal sholat** — dihitung dengan pustaka Adhan dan API Aladhan, mengikuti lokasi pengguna, lengkap dengan hitung mundur ke waktu berikutnya.
- **Tuntunan sholat dan wudhu** — bacaan dan gerakan per ibadah, termasuk sholat sunnah dan sholat Id.
- **Arah kiblat** — peta dan penunjuk arah berbasis lokasi (Leaflet / OpenStreetMap).
- **Al-Qur'an** — daftar surah, bacaan per ayat, tafsir, dan audio (API equran.id).
- **Hadits** — kumpulan hadits, termasuk Arbain Nawawi.
- **Dzikir, doa, dan tahlil** — dzikir pagi dan petang, doa-doa harian, dan bacaan tahlil.
- **Asmaul Husna** — 99 nama Allah beserta artinya.
- **Kalender Hijriah dan puasa sunnah** — penanda hari-hari puasa sunnah sepanjang tahun.
- **Statistik dan penanda** — catatan ibadah dan bookmark ayat/hadits, tersimpan lokal di perangkat (Dexie/IndexedDB), bukan di server.

## Teknologi

React 19, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Zustand, Dexie, Leaflet, Adhan, dan vite-plugin-pwa (Workbox) untuk cache luring: API Al-Qur'an, jadwal sholat, audio, dan petak peta disimpan secukupnya agar aplikasi tetap ringan dibuka ulang.

## Menjalankan

```bash
npm install
npm run dev
```

Bangun produksi:

```bash
npm run build
```

## Lisensi

MIT. Lihat berkas [LICENSE](LICENSE).

Dibagikan gratis. Bila aplikasi ini bermanfaat, doakan pembuatnya.
