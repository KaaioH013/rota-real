import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type StickyActionBarProps = {
  children: ReactNode;
  className?: string;
  /** Rótulo acessível da barra de ações. */
  label?: string;
};

/**
 * Barra fixa acima da navegação inferior.
 * Respeita safe-area; o AppShell deve usar hasStickyActions para o padding do main.
 */
export function StickyActionBar({
  children,
  className,
  label = "Ações principais",
}: StickyActionBarProps) {
  return (
    <div className={cn("sticky-actions", className)} role="region" aria-label={label}>
      <div className="sticky-actions-inner">{children}</div>
    </div>
  );
}
