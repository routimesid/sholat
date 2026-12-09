import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";

// Lazy-loaded pages
const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
const SholatListPage = lazy(() => import("@/pages/SholatListPage"));
const SholatDetailPage = lazy(() => import("@/pages/SholatDetailPage"));
const WudhuPage = lazy(() => import("@/pages/WudhuPage"));
const QuranListPage = lazy(() => import("@/pages/QuranListPage"));
const QuranSurahPage = lazy(() => import("@/pages/QuranSurahPage"));
const QuranTafsirPage = lazy(() => import("@/pages/QuranTafsirPage"));
const QuranAyahPage = lazy(() => import("@/pages/QuranAyahPage"));
const DzikirListPage = lazy(() => import("@/pages/DzikirListPage"));
const DzikirDetailPage = lazy(() => import("@/pages/DzikirDetailPage"));
const TasbihPage = lazy(() => import("@/pages/TasbihPage"));
const QiblaPage = lazy(() => import("@/pages/QiblaPage"));
const HijriCalendarPage = lazy(() => import("@/pages/HijriCalendarPage"));
const ZakatPage = lazy(() => import("@/pages/ZakatPage"));
const SettingsPage = lazy(() => import("@/pages/SettingsPage"));
const LocationSettingsPage = lazy(() => import("@/pages/LocationSettingsPage"));
const BookmarkPage = lazy(() => import("@/pages/BookmarkPage"));
const AsmaulHusnaPage = lazy(() => import("@/pages/AsmaulHusnaPage"));
const HaditsListPage = lazy(() => import("@/pages/HaditsListPage"));
const HaditsDetailPage = lazy(() => import("@/pages/HaditsDetailPage"));
const PuasaSunnahPage = lazy(() => import("@/pages/PuasaSunnahPage"));
const StatistikPage = lazy(() => import("@/pages/StatistikPage"));
const TahlilPage = lazy(() => import("@/pages/TahlilPage"));
const MorePage = lazy(() => import("@/pages/MorePage"));

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-3 border-primary-300 border-t-primary-700 rounded-full animate-spin" />
        <p className="text-sm text-surface-500">Memuat...</p>
      </div>
    </div>
  );
}

function withSuspense(Component: React.LazyExoticComponent<React.ComponentType>) {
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
    children: [
      { index: true, element: withSuspense(DashboardPage) },
      { path: "sholat", element: withSuspense(SholatListPage) },
      { path: "sholat/:id", element: withSuspense(SholatDetailPage) },
      { path: "wudhu", element: withSuspense(WudhuPage) },
      { path: "quran", element: withSuspense(QuranListPage) },
      { path: "quran/:surahNumber", element: withSuspense(QuranSurahPage) },
      { path: "quran/:surahNumber/tafsir", element: withSuspense(QuranTafsirPage) },
      { path: "quran/:surahNumber/ayah/:ayahNumber", element: withSuspense(QuranAyahPage) },
      { path: "dzikir", element: withSuspense(DzikirListPage) },
      { path: "dzikir/:categoryId", element: withSuspense(DzikirDetailPage) },
      { path: "tasbih", element: withSuspense(TasbihPage) },
      { path: "qibla", element: withSuspense(QiblaPage) },
      { path: "kalender", element: withSuspense(HijriCalendarPage) },
      { path: "zakat", element: withSuspense(ZakatPage) },
      { path: "pengaturan", element: withSuspense(SettingsPage) },
      { path: "pengaturan/lokasi", element: withSuspense(LocationSettingsPage) },
      { path: "bookmark", element: withSuspense(BookmarkPage) },
      { path: "asmaul-husna", element: withSuspense(AsmaulHusnaPage) },
      { path: "hadits", element: withSuspense(HaditsListPage) },
      { path: "hadits/:id", element: withSuspense(HaditsDetailPage) },
      { path: "puasa-sunnah", element: withSuspense(PuasaSunnahPage) },
      { path: "statistik", element: withSuspense(StatistikPage) },
      { path: "tahlil", element: withSuspense(TahlilPage) },
      { path: "lainnya", element: withSuspense(MorePage) },
    ],
  },
]);
