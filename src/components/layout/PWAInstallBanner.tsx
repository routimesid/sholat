import { useEffect, useState } from "react";
import { Download, X, Share, Plus } from "lucide-react";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { cn } from "@/lib/utils";

export function PWAInstallBanner() {
  const { canInstall, isInstalled, isIOS, install, dismiss, isDismissed } =
    usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowIOSGuide(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showIOSGuide]);

  if (isInstalled || isDismissed || !canInstall) return null;

  const handleInstall = async () => {
    if (isIOS) {
      setShowIOSGuide(true);
      return;
    }
    await install();
  };

  return (
    <>
      {/* Install Banner */}
      <aside
        aria-label="Instal aplikasi"
        className={cn(
          "w-full max-w-2xl mx-auto px-4 mt-3 mb-1",
          "animate-fade-in"
        )}
      >
        <div
          className={cn(
            "rounded-2xl overflow-hidden",
            "bg-gradient-to-r from-primary-700 to-primary-800",
            "shadow-lg shadow-primary-900/20"
          )}
        >
          <div className="p-4 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Download className="w-5 h-5 text-white" aria-hidden="true" />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white">Instal Aplikasi</p>
              <p className="text-xs text-white/90 mt-0.5">
                {isIOS
                  ? "Tambahkan ke Home Screen untuk akses cepat & offline"
                  : "Akses cepat, pengingat sholat & mode offline"}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleInstall}
                className="px-3.5 py-2 rounded-lg bg-white text-primary-800 text-xs font-semibold hover:bg-white/90 transition-colors active:scale-95"
              >
                {isIOS ? "Cara" : "Instal"}
              </button>
              <button
                type="button"
                onClick={dismiss}
                className="w-10 h-10 rounded-lg flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Tutup banner instalasi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* iOS Installation Guide Modal (dark-mode safe with bg-elevated) */}
      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          className="fixed inset-0 z-(--z-modal) flex items-end justify-center bg-black/50 animate-fade-in"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-lg bg-elevated rounded-t-2xl p-6 pb-8 safe-bottom animate-slide-up border-t border-surface-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2
                id="ios-install-title"
                className="text-lg font-bold text-surface-900"
              >
                Instal di iPhone/iPad
              </h2>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-10 h-10 rounded-full bg-surface-100 flex items-center justify-center hover:bg-surface-200 transition-colors"
                aria-label="Tutup panduan instalasi"
              >
                <X className="w-4 h-4 text-surface-600" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-600/15 flex items-center justify-center shrink-0">
                  <span className="text-sm font-bold text-[var(--color-primary-on-surface)]">
                    1
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-surface-900">
                    Ketuk tombol Share
                  </p>
                  <p className="text-xs text-surface-500 mt-0.5 flex items-center gap-1">
                    Ikon <Share className="w-3.5 h-3.5 inline" /> di bagian
                    bawah Safari
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-600/15 flex items-center justify-center shrink-0">
                  <span className="text-sm font-bold text-[var(--color-primary-on-surface)]">
                    2
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-surface-900">
                    Pilih &ldquo;Add to Home Screen&rdquo;
                  </p>
                  <p className="text-xs text-surface-500 mt-0.5 flex items-center gap-1">
                    Scroll ke bawah, cari ikon{" "}
                    <Plus className="w-3.5 h-3.5 inline" /> Tambahkan ke Layar
                    Utama
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-600/15 flex items-center justify-center shrink-0">
                  <span className="text-sm font-bold text-[var(--color-primary-on-surface)]">
                    3
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-surface-900">
                    Ketuk &ldquo;Tambah&rdquo;
                  </p>
                  <p className="text-xs text-surface-500 mt-0.5">
                    Aplikasi akan muncul di Home Screen
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowIOSGuide(false);
                dismiss();
              }}
              className="w-full mt-6 py-3 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition-colors"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}
