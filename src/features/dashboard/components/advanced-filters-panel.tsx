"use client";

import type { ReactNode } from "react";
import { useState } from "react";

type AdvancedFiltersPanelProps = {
  /** Abre por padrão quando já há filtros avançados ativos. */
  initiallyOpen: boolean;
  children: ReactNode;
};

export function AdvancedFiltersPanel({
  initiallyOpen,
  children,
}: AdvancedFiltersPanelProps) {
  const [open, setOpen] = useState(initiallyOpen);

  return (
    <details
      className="group rounded-xl border border-border-strong bg-surface-subtle open:bg-surface"
      open={open}
      onToggle={(event) => {
        setOpen(event.currentTarget.open);
      }}
    >
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-3 text-sm font-semibold text-brand-ink marker:content-none [&::-webkit-details-marker]:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
        <span>Mais filtros</span>
        <span className="text-xs font-medium text-text-secondary group-open:hidden">
          Veículo e app
        </span>
        <span className="hidden text-xs font-medium text-text-secondary group-open:inline">
          Recolher
        </span>
      </summary>
      {children}
    </details>
  );
}
