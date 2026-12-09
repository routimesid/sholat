import { Outlet } from "react-router-dom";
import { BottomNav } from "./BottomNav";
import { OfflineBanner } from "./OfflineBanner";
import { PWAInstallBanner } from "./PWAInstallBanner";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { useSettingsStore } from "@/stores/settings.store";

export function AppLayout() {
  const onboarded = useSettingsStore((s) => s.hasCompletedOnboarding);

  return (
    <div className="min-h-dvh flex flex-col bg-surface-50">
      <OfflineBanner />
      {onboarded && <PWAInstallBanner />}
      <main className="flex-1 safe-bottom">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
      {onboarded && <BottomNav />}
    </div>
  );
}
