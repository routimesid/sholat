import { useState } from "react";
import { Download, X, Share, Plus } from "lucide-react";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { cn } from "@/lib/utils";

export function PWAInstallBanner() {
  const { canInstall, isInstalled, isIOS, install, dismiss, isDismissed } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Don't show if already installed, dismissed, or can't install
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
      <div
        role="banner"
        className={cn(
          "mx-4 mt-3 mb-1 rounded-2xl overflow-hidden",
          "bg-gradient-to-r from-primary-600 to-primary-700",
          "shadow-lg shadow-primary-600/20",
          "animate-fade-in"
        )}
      >
        <div className="p-4 flex items-center gap-3">
          {/* Icon */}
          <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
            <Download className="w-5 h-5 text-white" />
          </div>

          {/* Text */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white">
              Instal Aplikasi
            </p>
            <p className="text-xs text-white/75 mt-0.5">
              {isIOS
                ? "Tambahkan ke Home Screen untuk akses cepat & offline"
                : "Akses cepat, notifikasi sholat & mode offline"}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={handleInstall}
              className="px-3 py-1.5 rounded-lg bg-white text-primary-700 text-xs font-semibold hover:bg-white/90 transition-colors active:scale-95"
            >
              {isIOS ? "Cara" : "Instal"}
            </button>
            <button
              onClick={dismiss}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* iOS Installation Guide Modal */}
      {showIOSGuide && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 animate-fade-in"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-t-2xl p-6 pb-8 safe-bottom animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-surface-900">
                Instal di iPhone/iPad
              </h3>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-8 h-8 rounded-full bg-surface-100 flex items-center justify-center"
                aria-label="Tutup"
              >
                <X className="w-4 h-4 text-surface-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-primary-700">1</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-surface-900">
                    Ketuk tombol Share
                  </p>
                  <p className="text-xs text-surface-500 mt-0.5 flex items-center gap-1">
                    Ikon <Share className="w-3.5 h-3.5 inline" /> di bagian bawah Safari
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-primary-700">2</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-surface-900">
                    Pilih "Add to Home Screen"
                  </p>
                  <p className="text-xs text-surface-500 mt-0.5 flex items-center gap-1">
                    Scroll ke bawah, cari ikon <Plus className="w-3.5 h-3.5 inline" /> Tambahkan ke Layar Utama
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-primary-700">3</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-surface-900">
                    Ketuk "Tambah"
                  </p>
                  <p className="text-xs text-surface-500 mt-0.5">
                    Aplikasi akan muncul di Home Screen
                  </p>
                </div>
              </div>
            </div>

            <button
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
