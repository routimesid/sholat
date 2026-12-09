import { cn } from "@/lib/utils";
import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  inverted?: boolean;
  className?: string;
}

export function ErrorState({
  message = "Terjadi kesalahan. Silakan coba lagi.",
  onRetry,
  retryLabel = "Coba Lagi",
  inverted = false,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-12 px-4 text-center",
        className
      )}
    >
      <AlertCircle
        className={cn(
          "w-10 h-10",
          inverted ? "text-white/90" : "text-red-500"
        )}
      />
      <p
        className={cn(
          "text-sm max-w-xs",
          inverted ? "text-white" : "text-surface-600"
        )}
      >
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className={cn(
            "flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors",
            inverted
              ? "bg-white/20 text-white hover:bg-white/30"
              : "text-[var(--color-primary-on-surface)] bg-primary-600/10 hover:bg-primary-600/15"
          )}
        >
          <RefreshCw className="w-4 h-4" />
          {retryLabel}
        </button>
      )}
    </div>
  );
}
