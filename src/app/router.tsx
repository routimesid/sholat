import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from "react";
import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  PageLoader,
  NotFoundPage,
  RouteErrorFallback,
} from "./RouteFallbacks";

const pages = {
  dashboard: lazy(() => import("@/pages/DashboardPage")),
  sholatList: lazy(() => import("@/pages/SholatListPage")),
  sholatDetail: lazy(() => import("@/pages/SholatDetailPage")),
  wudhu: lazy(() => import("@/pages/WudhuPage")),
  quranList: lazy(() => import("@/pages/QuranListPage")),
  quranSurah: lazy(() => import("@/pages/QuranSurahPage")),
  quranTafsir: lazy(() => import("@/pages/QuranTafsirPage")),
  quranAyah: lazy(() => import("@/pages/QuranAyahPage")),
  dzikirList: lazy(() => import("@/pages/DzikirListPage")),
  dzikirDetail: lazy(() => import("@/pages/DzikirDetailPage")),
  tasbih: lazy(() => import("@/pages/TasbihPage")),
  qibla: lazy(() => import("@/pages/QiblaPage")),
  hijriCalendar: lazy(() => import("@/pages/HijriCalendarPage")),
  zakat: lazy(() => import("@/pages/ZakatPage")),
  settings: lazy(() => import("@/pages/SettingsPage")),
  locationSettings: lazy(() => import("@/pages/LocationSettingsPage")),
  bookmark: lazy(() => import("@/pages/BookmarkPage")),
  asmaulHusna: lazy(() => import("@/pages/AsmaulHusnaPage")),
  haditsList: lazy(() => import("@/pages/HaditsListPage")),
  haditsDetail: lazy(() => import("@/pages/HaditsDetailPage")),
  puasaSunnah: lazy(() => import("@/pages/PuasaSunnahPage")),
  statistik: lazy(() => import("@/pages/StatistikPage")),
  tahlil: lazy(() => import("@/pages/TahlilPage")),
  more: lazy(() => import("@/pages/MorePage")),
};

function withSuspense(Component: LazyExoticComponent<ComponentType>) {
  return (
    <Suspense fallback={<PageLoader />}>
      <Component />
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    errorElement: <RouteErrorFallback />,
    children: [
      { index: true, element: withSuspense(pages.dashboard) },
      { path: "sholat", element: withSuspense(pages.sholatList) },
      { path: "sholat/:id", element: withSuspense(pages.sholatDetail) },
      { path: "wudhu", element: withSuspense(pages.wudhu) },
      { path: "quran", element: withSuspense(pages.quranList) },
      { path: "quran/:surahNumber", element: withSuspense(pages.quranSurah) },
      {
        path: "quran/:surahNumber/tafsir",
        element: withSuspense(pages.quranTafsir),
      },
      {
        path: "quran/:surahNumber/ayah/:ayahNumber",
        element: withSuspense(pages.quranAyah),
      },
      { path: "dzikir", element: withSuspense(pages.dzikirList) },
      { path: "dzikir/:categoryId", element: withSuspense(pages.dzikirDetail) },
      { path: "tasbih", element: withSuspense(pages.tasbih) },
      { path: "qibla", element: withSuspense(pages.qibla) },
      { path: "kalender", element: withSuspense(pages.hijriCalendar) },
      { path: "zakat", element: withSuspense(pages.zakat) },
      { path: "pengaturan", element: withSuspense(pages.settings) },
      {
        path: "pengaturan/lokasi",
        element: withSuspense(pages.locationSettings),
      },
      { path: "bookmark", element: withSuspense(pages.bookmark) },
      { path: "asmaul-husna", element: withSuspense(pages.asmaulHusna) },
      { path: "hadits", element: withSuspense(pages.haditsList) },
      { path: "hadits/:id", element: withSuspense(pages.haditsDetail) },
      { path: "puasa-sunnah", element: withSuspense(pages.puasaSunnah) },
      { path: "statistik", element: withSuspense(pages.statistik) },
      { path: "tahlil", element: withSuspense(pages.tahlil) },
      { path: "lainnya", element: withSuspense(pages.more) },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
