import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "primary" | "accent" | "outline";
  className?: string;
}

export function Badge({
  children,
  variant = "default",
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        {
          "bg-surface-200 text-surface-700": variant === "default",
          "bg-primary-600/15 text-[var(--color-primary-on-surface)]": variant === "primary",
          "bg-accent-600/15 text-[var(--color-accent-on-surface)]": variant === "accent",
          "border border-surface-300 text-surface-600": variant === "outline",
        },
        className
      )}
    >
      {children}
    </span>
  );
}
