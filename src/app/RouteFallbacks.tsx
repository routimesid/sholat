import { useNavigate, useRouteError } from "react-router-dom";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

export function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-3 border-primary-300 border-t-primary-700 rounded-full animate-spin" />
        <p className="text-sm text-surface-500">Memuat...</p>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center animate-fade-in">
      <p className="text-5xl font-bold text-[var(--color-primary-on-surface)] mb-2">
        404
      </p>
      <h1 className="text-lg font-semibold text-surface-900 mb-1">
        Halaman Tidak Ditemukan
      </h1>
      <p className="text-sm text-surface-500 max-w-xs mb-6">
        Maaf, halaman yang Anda cari tidak tersedia atau telah dipindahkan.
      </p>
      <button
        type="button"
        onClick={() => navigate("/", { replace: true })}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors"
      >
        <Home className="w-4 h-4" />
        Kembali ke Beranda
      </button>
    </div>
  );
}

export function RouteErrorFallback() {
  const error = useRouteError();
  const message =
    error instanceof Error
      ? error.message
      : "Gagal memuat halaman. Periksa koneksi internet Anda lalu coba lagi.";

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center animate-fade-in">
      <div className="w-12 h-12 rounded-full bg-red-600/15 flex items-center justify-center mb-4">
        <AlertTriangle className="w-6 h-6 text-red-600" />
      </div>
      <h1 className="text-lg font-semibold text-surface-900 mb-1">
        Terjadi Kesalahan
      </h1>
      <p className="text-sm text-surface-500 max-w-xs mb-5">{message}</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors"
      >
        <RotateCcw className="w-4 h-4" />
        Muat Ulang
      </button>
    </div>
  );
}
