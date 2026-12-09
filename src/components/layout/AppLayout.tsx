import { lazy, Suspense } from "react";
import { Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { BottomNav } from "./BottomNav";
import { OfflineBanner } from "./OfflineBanner";
import { PWAInstallBanner } from "./PWAInstallBanner";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { useSettingsStore } from "@/stores/settings.store";
import { usePrayerNotification } from "@/hooks/usePrayerNotification";

const OnboardingPage = lazy(() => import("@/pages/OnboardingPage"));

export function AppLayout() {
  const onboarded = useSettingsStore((s) => s.hasCompletedOnboarding);
  const { pathname } = useLocation();

  // Keep prayer notifications active across all pages, not only on Dashboard
  usePrayerNotification();

  return (
    <div className="min-h-dvh flex flex-col bg-surface-50">
      <ScrollRestoration />
      <OfflineBanner />
      {!onboarded && (
        <Suspense fallback={null}>
          <OnboardingPage />
        </Suspense>
      )}
      {onboarded && <PWAInstallBanner />}
      <main className="flex-1 safe-bottom w-full max-w-2xl mx-auto">
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
      {onboarded && <BottomNav />}
    </div>
  );
}
