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
  const Component = interactive || onClick ? "button" : "div";
  return (
    <Component
      className={cn(
        interactive || onClick ? "card-interactive w-full text-left" : "card",
        "p-4",
        className
      )}
      onClick={onClick}
    >
      {children}
    </Component>
  );
}
