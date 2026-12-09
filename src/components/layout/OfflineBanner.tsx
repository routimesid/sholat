import { useEffect, useRef, useState } from "react";
import { WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";

export function OfflineBanner() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [showOnlineFlash, setShowOnlineFlash] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const goOnline = () => {
      setIsOnline(true);
      setShowOnlineFlash(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setShowOnlineFlash(false), 2000);
    };
    const goOffline = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setIsOnline(false);
      setShowOnlineFlash(false);
    };

    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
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
            : "bg-neutral-900 text-white border border-white/15"
        )}
      >
        {isOnline ? (
          <>
            <span className="w-1.5 h-1.5 rounded-full bg-primary-200" />
            Kembali online
          </>
        ) : (
          <>
            <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
            Mode offline · data tersimpan
          </>
        )}
      </div>
    </div>
  );
}
