import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MoneyValue } from "@/components/ui/money-value";
import { StickyActionBar } from "@/components/ui/sticky-action-bar";
import { cn } from "@/lib/cn";
import {
  formatDuration,
  isJourneyPaused,
  summarizeJourney,
} from "@/features/finance/calc";
import { EndJourneyForm } from "@/features/journeys/components/end-journey-form";
import { JourneyTimer } from "@/features/journeys/components/journey-timer";
import { PauseResumeControls } from "@/features/journeys/components/pause-resume-controls";
import { StartJourneyForm } from "@/features/journeys/components/start-journey-form";
import { toPauseIntervals } from "@/features/journeys/pauses";
import { getOpenJourney } from "@/features/journeys/queries";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";
import { formatTime, resolveProfileTimeZone } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function JourneyPage() {
  const workspace = await requireOnboardingComplete();
  const open = await getOpenJourney();
  const timeZone = resolveProfileTimeZone(workspace.profile?.timezone);
  const platforms = workspace.platforms.filter((platform) =>
    workspace.selectedPlatformIds.includes(platform.id),
  );

  if (!open.journey) {
    return (
      <AppShell
        title="Jornada"
        description="Uma jornada pode ter Uber, 99 e outros ao mesmo tempo. O tempo é da jornada inteira (pausas não contam)."
      >
        <StartJourneyForm
          vehicles={workspace.vehicles}
          platforms={platforms.length > 0 ? platforms : workspace.platforms}
          selectedPlatformIds={workspace.selectedPlatformIds}
          defaultVehicleId={workspace.primaryVehicle?.id ?? ""}
          timeZone={timeZone}
        />
      </AppShell>
    );
  }

  const pauses = toPauseIntervals(open.pauses);
  const paused = isJourneyPaused(pauses);
  const vehicle = workspace.vehicles.find(
    (item) => item.id === open.journey?.vehicle_id,
  );
  const totals = summarizeJourney({
    startedAt: open.journey.started_at,
    endedAt: open.journey.ended_at,
    nowIso: new Date().toISOString(),
    kilometers: Number(open.journey.kilometers),
    maintenanceCostPerKm: Number(vehicle?.maintenance_cost_per_km ?? 0),
    revenues: open.revenues.map((row) => ({
      platformId: row.platform_id,
      amountCents: row.amount_cents,
    })),
    expenses: open.expenses.map((row) => ({
      platformId: row.platform_id,
      amountCents: row.amount_cents,
    })),
    pauses,
  });
  const platformNames = open.platformIds
    .map(
      (id) => workspace.platforms.find((platform) => platform.id === id)?.name,
    )
    .filter(Boolean);

  return (
    <AppShell
      title={paused ? "Jornada pausada" : "Jornada em andamento"}
      hasStickyActions
    >
      <Card accent className="space-y-4 border-2 border-brand">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={paused ? "warning" : "brand"}>
            {paused ? "Pausada" : "Em andamento"}
          </Badge>
          {platformNames.map((name) => (
            <Badge key={String(name)} tone="brand">
              {name}
            </Badge>
          ))}
        </div>
        <div>
          <p className="text-sm font-medium text-text-secondary">
            Tempo de jornada
          </p>
          <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight text-brand-ink">
            <JourneyTimer
              startedAt={open.journey.started_at}
              pauses={pauses}
              paused={paused}
            />
          </p>
          <p className="mt-2 text-sm text-text-secondary">
            Desde {formatTime(open.journey.started_at, timeZone)} ·{" "}
            {vehicle?.name ?? "—"}
            {totals.pausedMinutes > 0
              ? ` · pausado ${formatDuration(totals.pausedMinutes)}`
              : ""}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-border-strong bg-surface p-3">
          <div>
            <p className="text-xs font-medium text-text-secondary">
              Faturamento
            </p>
            <MoneyValue cents={totals.revenueCents} tone="neutral" size="md" />
          </div>
          <div>
            <p className="text-xs font-medium text-text-secondary">
              Lucro até agora
            </p>
            <MoneyValue
              cents={totals.netProfitCents}
              tone="auto"
              showLabel
              size="md"
            />
          </div>
        </div>
        <p className="text-xs leading-5 text-text-secondary">
          Tempo ativo: {formatDuration(totals.durationMinutes)}. Pausas (almoço
          etc.) não entram no ganho por hora. O cronômetro é só visual.
        </p>
      </Card>

      <EndJourneyForm
        journeyId={open.journey.id}
        startedAt={open.journey.started_at}
        timeZone={timeZone}
        remoteSubmit
        formId="end-journey-form"
      />

      <StickyActionBar label="Lançar, pausar ou encerrar">
        <Link
          href="/app/lancar"
          className={cn(buttonClassName("primary"), "min-h-12 flex-1")}
        >
          Lançar
        </Link>
        <PauseResumeControls journeyId={open.journey.id} paused={paused} />
        <Button
          type="submit"
          form="end-journey-form"
          variant="danger"
          className="min-h-12 flex-1 sm:flex-1"
        >
          Encerrar
        </Button>
      </StickyActionBar>
    </AppShell>
  );
}
