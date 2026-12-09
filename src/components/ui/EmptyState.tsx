import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-12 px-6 text-center",
        className
      )}
    >
      {Icon && (
        <div className="w-14 h-14 rounded-full bg-surface-100 flex items-center justify-center mb-3">
          <Icon className="w-7 h-7 text-surface-400" />
        </div>
      )}
      <p className="text-sm font-semibold text-surface-700">{title}</p>
      {description && (
        <p className="text-xs text-surface-500 mt-1 max-w-xs leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
