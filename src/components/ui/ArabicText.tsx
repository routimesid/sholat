import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings.store";
import type { ArabicFontSize } from "@/types";

const SIZE_MAP: Record<ArabicFontSize, string> = {
  sm: "arabic-text-sm",
  base: "arabic-text",
  lg: "arabic-text-lg",
  xl: "arabic-text-xl",
  "2xl": "arabic-text-2xl",
};

interface ArabicTextProps {
  text: string;
  size?: ArabicFontSize;
  className?: string;
}

export function ArabicText({ text, size, className }: ArabicTextProps) {
  const settingsSize = useSettingsStore((s) => s.arabicFontSize);
  const effectiveSize = size ?? settingsSize;

  return (
    <p
      dir="rtl"
      lang="ar"
      className={cn(
        SIZE_MAP[effectiveSize] ?? "arabic-text-lg",
        "text-right",
        className
      )}
    >
      {text}
    </p>
  );
}
