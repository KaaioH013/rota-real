import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { JourneyTimer } from "@/features/journeys/components/journey-timer";
import { cn } from "@/lib/cn";

type OpenJourneyStripProps = {
  startedAt: string;
  platformsLabel: string;
  vehicleLabel: string | null;
};

/**
 * Faixa compacta da jornada aberta — fica abaixo do lucro/métricas.
 * Ações principais ficam na nav sticky (Jornada / Lançar).
 */
export function OpenJourneyStrip({
  startedAt,
  platformsLabel,
  vehicleLabel,
}: OpenJourneyStripProps) {
  return (
    <Link
      href="/app/jornada"
      className={cn(
        "flex min-h-14 items-center justify-between gap-3 rounded-2xl border-2 border-brand bg-brand-mint/50 px-3 py-2.5",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        "transition-colors duration-150 hover:bg-brand-mint motion-reduce:transition-none",
      )}
      aria-label="Jornada em andamento. Abrir tela da jornada"
    >
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="success">Em andamento</Badge>
          <p className="text-base font-semibold tabular-nums text-brand-ink">
            <JourneyTimer startedAt={startedAt} />
          </p>
        </div>
        <p className="truncate text-xs text-text-secondary">
          {platformsLabel || "—"}
          {vehicleLabel ? ` · ${vehicleLabel}` : ""}
        </p>
      </div>
      <span className="shrink-0 text-sm font-semibold text-brand" aria-hidden>
        Abrir →
      </span>
    </Link>
  );
}
