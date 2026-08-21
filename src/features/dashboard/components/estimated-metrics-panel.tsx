import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonClassName } from "@/components/ui/button";
import { StatusBanner } from "@/components/ui/status-banner";
import {
  estimatedUnavailableMessage,
  type EstimatedOperatingTotals,
} from "@/features/finance/estimated-operating";
import { formatCentsPerKm } from "@/features/finance/cost-rates";
import { cn } from "@/lib/cn";

type EstimatedMetricsPanelProps = {
  estimated: EstimatedOperatingTotals;
  detailHref: string;
  periodLabel: string;
  compact?: boolean;
};

export function EstimatedMetricsPanel({
  estimated,
  detailHref,
  periodLabel,
  compact = false,
}: EstimatedMetricsPanelProps) {
  const costLabel = formatCentsPerKm(
    estimated.available ? estimated.estimatedOperatingCostPerKmCents : null,
  );
  const profitLabel = formatCentsPerKm(
    estimated.available ? estimated.estimatedNetProfitPerKmCents : null,
  );

  return (
    <Card className="space-y-3 border border-border-strong">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-sm font-semibold text-brand-ink">
          Operacional estimado
        </h2>
        <Badge tone="brand">Estimado</Badge>
      </div>
      <p className="text-xs leading-5 text-text-secondary">
        Lançado: valor que você informou. Estimado: reserva da configuração do
        veículo no início da jornada. Não altera o lucro líquido acima.
      </p>

      {!estimated.available ? (
        <>
          <StatusBanner tone="info">
            {estimatedUnavailableMessage(estimated.reason)}
          </StatusBanner>
          {estimated.reason === "missing_snapshot" ||
          estimated.reason === "no_journeys" ? (
            <Link
              href="/app/veiculos"
              className={cn(buttonClassName("secondary"), "w-full min-h-12")}
            >
              Configurar custos estimados
            </Link>
          ) : null}
        </>
      ) : null}

      <div className={cn("grid gap-3", compact ? "grid-cols-2" : "grid-cols-2")}>
        <div className="space-y-1">
          <p className="text-xs font-medium text-text-secondary">
            Custo estimado/km
          </p>
          <p className="text-lg font-semibold tabular-nums text-brand-ink">
            {costLabel}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs font-medium text-text-secondary">
            Lucro estimado/km
          </p>
          <p className="text-lg font-semibold tabular-nums text-brand-ink">
            {profitLabel}
          </p>
        </div>
      </div>

      {estimated.possibleInsuranceDuplicate ? (
        <StatusBanner tone="info">
          Há seguro estimado no veículo e despesa com categoria Seguro no
          período. Confira se não está contando duas vezes — você decide se o
          lançamento substitui ou complementa a estimativa.
        </StatusBanner>
      ) : null}

      <Link
        href={detailHref}
        className={cn(
          buttonClassName("secondary"),
          "w-full min-h-12 text-sm",
        )}
      >
        Ver composição estimada · {periodLabel}
      </Link>
    </Card>
  );
}
