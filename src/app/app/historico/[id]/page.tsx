import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { MoneyValue } from "@/components/ui/money-value";
import {
  formatCents,
  formatDuration,
  summarizeJourney,
} from "@/features/finance/calc";
import { formatCentsPerKm } from "@/features/finance/cost-rates";
import {
  estimatedUnavailableMessage,
  summarizeEstimatedOperating,
} from "@/features/finance/estimated-operating";
import { journeyToSnapshotInput } from "@/features/finance/journey-snapshot";
import { Badge } from "@/components/ui/badge";
import { StatusBanner } from "@/components/ui/status-banner";
import { EditJourneyForm } from "@/features/journeys/components/end-journey-form";
import {
  ArchiveJourneyButton,
  DeleteEntryButton,
} from "@/features/journeys/components/entry-forms";
import { loadJourneyById } from "@/features/journeys/queries";
import { EXPENSE_CATEGORY_LABELS, journeyIdParamSchema } from "@/features/journeys/schemas";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";
import { loadVehicleById } from "@/features/vehicles/queries";
import { formatDateTime, resolveProfileTimeZone } from "@/lib/dates";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function JourneyDetailPage({ params }: PageProps) {
  const workspace = await requireOnboardingComplete();
  const { id } = await params;
  if (!journeyIdParamSchema.safeParse(id).success) {
    notFound();
  }
  const detail = await loadJourneyById(id);
  if (!detail) {
    notFound();
  }

  const timeZone = resolveProfileTimeZone(workspace.profile?.timezone);
  const vehicleRow =
    workspace.vehicles.find((item) => item.id === detail.journey.vehicle_id) ??
    (await loadVehicleById(detail.journey.vehicle_id));
  const totals = summarizeJourney({
    startedAt: detail.journey.started_at,
    endedAt: detail.journey.ended_at,
    nowIso: new Date().toISOString(),
    kilometers: Number(detail.journey.kilometers),
    maintenanceCostPerKm: Number(vehicleRow?.maintenance_cost_per_km ?? 0),
    revenues: detail.revenues.map((row) => ({
      platformId: row.platform_id,
      amountCents: row.amount_cents,
    })),
    expenses: detail.expenses.map((row) => ({
      platformId: row.platform_id,
      amountCents: row.amount_cents,
    })),
    pauses: detail.pauses.map((row) => ({
      startedAt: row.started_at,
      endedAt: row.ended_at,
    })),
  });
  const estimated = summarizeEstimatedOperating({
    journeys: [journeyToSnapshotInput(detail.journey)],
    revenueCents: totals.revenueCents,
    expenses: detail.expenses.map((row) => ({
      amountCents: row.amount_cents,
      notes: row.notes,
      category: row.category,
    })),
  });
  const names = detail.platformIds
    .map(
      (platformId) =>
        workspace.platforms.find((platform) => platform.id === platformId)
          ?.name,
    )
    .filter(Boolean);

  return (
    <AppShell title="Detalhe da jornada">
      <Card className="space-y-3 border-2 border-border-strong">
        <p className="text-sm font-medium text-text-secondary">
          Lucro líquido desta jornada
        </p>
        <MoneyValue
          cents={totals.netProfitCents}
          tone="auto"
          showLabel
          size="xl"
        />
        <dl className="grid gap-2 border-t border-border-strong pt-3 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-brand-muted">Início</dt>
            <dd>{formatDateTime(detail.journey.started_at, timeZone)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-brand-muted">Fim</dt>
            <dd>
              {detail.journey.ended_at
                ? formatDateTime(detail.journey.ended_at, timeZone)
                : "em andamento"}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-brand-muted">Plataformas</dt>
            <dd className="text-right">{names.join(" · ") || "—"}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-brand-muted">Veículo</dt>
            <dd>{vehicleRow?.name ?? "—"}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-brand-muted">Tempo de jornada</dt>
            <dd>{formatDuration(totals.durationMinutes)}</dd>
          </div>
          {totals.pausedMinutes > 0 ? (
            <div className="flex justify-between gap-3">
              <dt className="text-brand-muted">Tempo pausado</dt>
              <dd>{formatDuration(totals.pausedMinutes)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between gap-3">
            <dt className="text-brand-muted">Km</dt>
            <dd>{String(detail.journey.kilometers).replace(".", ",")}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-brand-muted">Faturamento</dt>
            <dd className="tabular-nums">{formatCents(totals.revenueCents)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-brand-muted">Despesas de caixa</dt>
            <dd className="tabular-nums">
              {formatCents(totals.cashExpenseCents)}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-brand-muted">Manutenção estimada</dt>
            <dd className="tabular-nums">
              {formatCents(totals.maintenanceCents)}
            </dd>
          </div>
        </dl>
        {Object.entries(totals.revenueByPlatformCents).map(
          ([platformId, cents]) => (
            <p key={platformId} className="text-sm text-brand-muted">
              Faturamento{" "}
              {workspace.platforms.find((item) => item.id === platformId)
                ?.name ?? "app"}
              :{" "}
              <span className="tabular-nums text-brand-ink">
                {formatCents(cents)}
              </span>
            </p>
          ),
        )}
        {!totals.canShowPlatformNet ? (
          <p className="text-xs leading-5 text-text-tertiary">
            Custos diretos por app aparecem abaixo. Lucro líquido por aplicativo
            não é exibido porque há despesas gerais.
          </p>
        ) : null}
      </Card>

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-semibold text-brand-ink">Operacional estimado</h2>
          <Badge tone="brand">Estimado</Badge>
        </div>
        {!estimated.available ? (
          <StatusBanner tone="info">
            {estimatedUnavailableMessage(estimated.reason)}
          </StatusBanner>
        ) : (
          <dl className="grid gap-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-brand-muted">Manutenção (snapshot)</dt>
              <dd className="tabular-nums">
                {formatCents(estimated.maintenanceReserveCents)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-brand-muted">Depreciação</dt>
              <dd className="tabular-nums">
                {estimated.hasDepreciation
                  ? formatCents(estimated.depreciationReserveCents)
                  : "não configurado"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-brand-muted">Seguro</dt>
              <dd className="tabular-nums">
                {estimated.hasEstimatedInsurance
                  ? formatCents(estimated.insuranceReserveCents)
                  : "não configurado"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-brand-muted">Custo estimado/km</dt>
              <dd className="tabular-nums font-medium">
                {formatCentsPerKm(estimated.estimatedOperatingCostPerKmCents)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-brand-muted">Lucro estimado/km</dt>
              <dd className="tabular-nums font-medium">
                {formatCentsPerKm(estimated.estimatedNetProfitPerKmCents)}
              </dd>
            </div>
          </dl>
        )}
        <p className="text-xs leading-5 text-text-tertiary">
          Taxas congeladas no início da jornada. O lucro líquido acima continua
          usando só caixa + manutenção do veículo.
        </p>
      </Card>

      <Card className="space-y-3">
        <h2 className="font-semibold text-brand-ink">Receitas</h2>
        {detail.revenues.length === 0 ? (
          <p className="text-sm text-brand-muted">Nenhuma receita.</p>
        ) : (
          detail.revenues.map((row) => (
            <div
              key={row.id}
              className="flex items-center justify-between gap-2 border-t border-border pt-3 first:border-0 first:pt-0"
            >
              <p className="text-sm">
                {workspace.platforms.find((item) => item.id === row.platform_id)
                  ?.name}{" "}
                ·{" "}
                <span className="tabular-nums font-medium">
                  {formatCents(row.amount_cents)}
                </span>
              </p>
              <DeleteEntryButton id={row.id} type="revenue" />
            </div>
          ))
        )}
      </Card>

      <Card className="space-y-3">
        <h2 className="font-semibold text-brand-ink">Despesas</h2>
        {detail.expenses.length === 0 ? (
          <p className="text-sm text-brand-muted">Nenhuma despesa.</p>
        ) : (
          detail.expenses.map((row) => (
            <div
              key={row.id}
              className="flex items-center justify-between gap-2 border-t border-border pt-3 first:border-0 first:pt-0"
            >
              <p className="text-sm">
                {EXPENSE_CATEGORY_LABELS[
                  row.category as keyof typeof EXPENSE_CATEGORY_LABELS
                ] ?? row.category}{" "}
                {row.platform_id ? "(direta)" : "(geral)"} ·{" "}
                <span className="tabular-nums font-medium">
                  {formatCents(row.amount_cents)}
                </span>
              </p>
              <DeleteEntryButton id={row.id} type="expense" />
            </div>
          ))
        )}
      </Card>

      {detail.journey.ended_at ? (
        <EditJourneyForm
          journeyId={detail.journey.id}
          startedAt={detail.journey.started_at}
          endedAt={detail.journey.ended_at}
          kilometers={Number(detail.journey.kilometers)}
          notes={detail.journey.notes}
          timeZone={timeZone}
        />
      ) : null}

      <Card className="space-y-2 border-2 border-danger-border">
        <h2 className="font-semibold text-brand-ink">Remover do histórico</h2>
        <p className="text-sm leading-5 text-text-secondary">
          Use se a jornada foi de teste ou lançada por engano. Não é exclusão
          física: a jornada e os lançamentos deixam de aparecer nos totais.
        </p>
        <ArchiveJourneyButton id={detail.journey.id} />
      </Card>
    </AppShell>
  );
}
