import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  onClick?: () => void;
}

export function Card({
  children,
  className,
  interactive,
  onClick,
}: CardProps) {
  if (interactive || onClick) {
    return (
      <button
        type="button"
        className={cn("card-interactive w-full text-left p-4", className)}
        onClick={onClick}
      >
        {children}
      </button>
    );
  }

  return <div className={cn("card p-4", className)}>{children}</div>;
}
