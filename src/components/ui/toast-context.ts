import { createContext, useContext, useState, useEffect } from "react";

export type ToastVariant = "success" | "error" | "info";

export interface ToastContextValue {
  show: (message: string, variant?: ToastVariant) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  return (
    ctx ?? {
      show: (msg: string) => {
        if (typeof console !== "undefined") console.log("[toast]", msg);
      },
    }
  );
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
