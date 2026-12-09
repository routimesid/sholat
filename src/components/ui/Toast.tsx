import { useState, useCallback, useEffect, useRef } from "react";
import { Check, X, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { ToastContext, type ToastVariant } from "./toast-context";

interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
}

const ICON_MAP: Record<ToastVariant, typeof Check> = {
  success: Check,
  error: AlertCircle,
  info: Info,
};

// Fixed high-contrast colors that stay WCAG AA readable in BOTH light & dark themes
const STYLE_MAP: Record<ToastVariant, string> = {
  success: "bg-primary-700 text-white",
  error: "bg-red-700 text-white",
  info: "bg-neutral-900 text-white border border-white/15",
};

const MAX_TOASTS = 3;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const dismiss = useCallback((id: number) => {
    const existing = timersRef.current.get(id);
    if (existing) {
      clearTimeout(existing);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (message: string, variant: ToastVariant = "success") => {
      const id = Date.now() + Math.random();
      setToasts((prev) => {
        const next = [...prev, { id, message, variant }];
        return next.length > MAX_TOASTS ? next.slice(-MAX_TOASTS) : next;
      });
      const timer = setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2600);
      timersRef.current.set(id, timer);
    },
    []
  );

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
              type="button"
              onClick={() => dismiss(t.id)}
              className={cn(
                "pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-lg text-sm font-medium animate-slide-up max-w-sm",
                STYLE_MAP[t.variant]
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="text-left">{t.message}</span>
              <X className="w-3.5 h-3.5 opacity-80 shrink-0 ml-2" />
            </button>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
