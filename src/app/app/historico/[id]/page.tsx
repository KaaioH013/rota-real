import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import {
  formatCents,
  formatDuration,
  summarizeJourney,
} from "@/features/finance/calc";
import { EditJourneyForm } from "@/features/journeys/components/end-journey-form";
import { DeleteEntryButton } from "@/features/journeys/components/entry-forms";
import { loadJourneyById } from "@/features/journeys/queries";
import { EXPENSE_CATEGORY_LABELS, journeyIdParamSchema } from "@/features/journeys/schemas";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";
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
  const vehicle = workspace.vehicles.find(
    (item) => item.id === detail.journey.vehicle_id,
  );
  const totals = summarizeJourney({
    startedAt: detail.journey.started_at,
    endedAt: detail.journey.ended_at,
    nowIso: new Date().toISOString(),
    kilometers: Number(detail.journey.kilometers),
    maintenanceCostPerKm: Number(vehicle?.maintenance_cost_per_km ?? 0),
    revenues: detail.revenues.map((row) => ({
      platformId: row.platform_id,
      amountCents: row.amount_cents,
    })),
    expenses: detail.expenses.map((row) => ({
      platformId: row.platform_id,
      amountCents: row.amount_cents,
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
      <Card className="space-y-2">
        <p className="text-sm">
          Início: {formatDateTime(detail.journey.started_at, timeZone)}
        </p>
        <p className="text-sm">
          Fim:{" "}
          {detail.journey.ended_at
            ? formatDateTime(detail.journey.ended_at, timeZone)
            : "em andamento"}
        </p>
        <p className="text-sm">Plataformas: {names.join(" e ")}</p>
        <p className="text-sm">Veículo: {vehicle?.name ?? "—"}</p>
        <p className="text-sm">
          Tempo de jornada: {formatDuration(totals.durationMinutes)}
        </p>
        <p className="text-sm">
          Km: {String(detail.journey.kilometers).replace(".", ",")}
        </p>
        <p className="text-sm">Faturamento: {formatCents(totals.revenueCents)}</p>
        <p className="text-sm">
          Despesas de caixa: {formatCents(totals.cashExpenseCents)}
        </p>
        <p className="text-sm">
          Manutenção estimada: {formatCents(totals.maintenanceCents)}
        </p>
        <p className="text-sm font-semibold">
          Lucro líquido total: {formatCents(totals.netProfitCents)}
        </p>
        {Object.entries(totals.revenueByPlatformCents).map(
          ([platformId, cents]) => (
            <p key={platformId} className="text-sm text-slate-600">
              Faturamento{" "}
              {workspace.platforms.find((item) => item.id === platformId)
                ?.name ?? "app"}
              : {formatCents(cents)}
            </p>
          ),
        )}
        {!totals.canShowPlatformNet ? (
          <p className="text-xs text-slate-500">
            Custos diretos por app aparecem abaixo. Lucro líquido por
            aplicativo não é exibido porque há despesas gerais.
          </p>
        ) : null}
      </Card>

      <Card className="space-y-2">
        <h2 className="font-semibold">Receitas</h2>
        {detail.revenues.length === 0 ? (
          <p className="text-sm text-slate-600">Nenhuma receita.</p>
        ) : (
          detail.revenues.map((row) => (
            <div key={row.id} className="flex items-center justify-between gap-2">
              <p className="text-sm">
                {workspace.platforms.find((item) => item.id === row.platform_id)
                  ?.name}{" "}
                · {formatCents(row.amount_cents)}
              </p>
              <DeleteEntryButton id={row.id} type="revenue" />
            </div>
          ))
        )}
      </Card>

      <Card className="space-y-2">
        <h2 className="font-semibold">Despesas</h2>
        {detail.expenses.length === 0 ? (
          <p className="text-sm text-slate-600">Nenhuma despesa.</p>
        ) : (
          detail.expenses.map((row) => (
            <div key={row.id} className="flex items-center justify-between gap-2">
              <p className="text-sm">
                {EXPENSE_CATEGORY_LABELS[
                  row.category as keyof typeof EXPENSE_CATEGORY_LABELS
                ] ?? row.category}{" "}
                {row.platform_id ? "(direta)" : "(geral)"} ·{" "}
                {formatCents(row.amount_cents)}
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
    </AppShell>
  );
}
