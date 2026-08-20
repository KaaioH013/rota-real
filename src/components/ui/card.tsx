import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type CardProps = {
  children: ReactNode;
  className?: string;
  /** Destaque suave para cards de ação principal (ex.: jornada aberta). */
  accent?: boolean;
};

export function Card({ children, className, accent = false }: CardProps) {
  return (
    <section
      className={cn(
        "rounded-2xl border bg-surface p-4 shadow-sm sm:p-5",
        accent ? "border-brand/35 bg-brand-mint/35" : "border-border",
        className,
      )}
    >
      {children}
    </section>
  );
}
