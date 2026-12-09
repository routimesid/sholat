import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { Check, X, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  show: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const ICON_MAP: Record<ToastVariant, typeof Check> = {
  success: Check,
  error: AlertCircle,
  info: Info,
};

const STYLE_MAP: Record<ToastVariant, string> = {
  success: "bg-primary-700 text-white",
  error: "bg-red-600 text-white",
  info: "bg-surface-800 text-white",
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const show = useCallback((message: string, variant: ToastVariant = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2400);
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div
        className="fixed left-0 right-0 z-(--z-toast) flex flex-col items-center gap-2 px-4 pointer-events-none"
        style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 5rem)" }}
        role="region"
        aria-live="polite"
        aria-label="Notifikasi"
      >
        {toasts.map((t) => {
          const Icon = ICON_MAP[t.variant];
          return (
            <button
              key={t.id}
              onClick={() => dismiss(t.id)}
              className={cn(
                "pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-lg text-sm font-medium animate-slide-up max-w-sm",
                STYLE_MAP[t.variant]
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="text-left">{t.message}</span>
              <X className="w-3.5 h-3.5 opacity-70 flex-shrink-0 ml-2" />
            </button>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  // Soft fallback so calling outside provider doesn't crash
  return ctx ?? {
    show: (msg: string) => {
      if (typeof console !== "undefined") console.log("[toast]", msg);
    },
  };
}

/** Hook helper: auto-clears local "copied" style flags after delay */
export function useTimedFlag(ms: number = 1500) {
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => setActive(false), ms);
    return () => clearTimeout(t);
  }, [active, ms]);
  return [active, () => setActive(true)] as const;
}
