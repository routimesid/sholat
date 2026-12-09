import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";

export function OfflineBanner() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [showOnlineFlash, setShowOnlineFlash] = useState(false);

  useEffect(() => {
    const goOnline = () => {
      setIsOnline(true);
      setShowOnlineFlash(true);
      setTimeout(() => setShowOnlineFlash(false), 2000);
    };
    const goOffline = () => {
      setIsOnline(false);
      setShowOnlineFlash(false);
    };

    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  if (isOnline && !showOnlineFlash) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed left-0 right-0 z-(--z-toast) flex justify-center px-4 pointer-events-none",
        "top-0 safe-top"
      )}
    >
      <div
        className={cn(
          "pointer-events-none mt-2 px-3 py-1.5 rounded-full text-xs font-medium shadow-lg flex items-center gap-1.5 animate-fade-in",
          isOnline
            ? "bg-primary-700 text-white"
            : "bg-surface-800 text-white"
        )}
      >
        {isOnline ? (
          <>
            <span className="w-1.5 h-1.5 rounded-full bg-primary-200" />
            Kembali online
          </>
        ) : (
          <>
            <WifiOff className="w-3 h-3" />
            Mode offline · data tersimpan
          </>
        )}
      </div>
    </div>
  );
}
