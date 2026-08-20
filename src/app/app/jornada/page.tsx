import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { formatCents, formatDuration, summarizeJourney } from "@/features/finance/calc";
import { EndJourneyForm } from "@/features/journeys/components/end-journey-form";
import { JourneyTimer } from "@/features/journeys/components/journey-timer";
import { StartJourneyForm } from "@/features/journeys/components/start-journey-form";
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
        description="Uma jornada pode ter Uber, 99 e outros ao mesmo tempo. O tempo é da jornada inteira."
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
  });
  const platformNames = open.platformIds
    .map(
      (id) => workspace.platforms.find((platform) => platform.id === id)?.name,
    )
    .filter(Boolean);

  return (
    <AppShell title="Jornada em andamento">
      <Card accent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {platformNames.map((name) => (
            <Badge key={String(name)} tone="brand">
              {name}
            </Badge>
          ))}
        </div>
        <div>
          <p className="text-sm text-brand-muted">Tempo de jornada</p>
          <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight text-brand-ink">
            <JourneyTimer startedAt={open.journey.started_at} />
          </p>
          <p className="mt-2 text-sm text-brand-muted">
            Desde {formatTime(open.journey.started_at, timeZone)} ·{" "}
            {vehicle?.name ?? "—"}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 rounded-xl bg-surface/80 p-3">
          <div>
            <p className="text-xs text-text-tertiary">Faturamento</p>
            <p className="mt-0.5 text-base font-semibold tabular-nums">
              {formatCents(totals.revenueCents)}
            </p>
          </div>
          <div>
            <p className="text-xs text-text-tertiary">Lucro até agora</p>
            <p className="mt-0.5 text-base font-semibold tabular-nums">
              {formatCents(totals.netProfitCents)}
            </p>
          </div>
        </div>
        <p className="text-xs leading-5 text-text-tertiary">
          Duração pelos timestamps: {formatDuration(totals.durationMinutes)}. O
          cronômetro é só visual.
        </p>
        <Link
          href="/app/lancar"
          className={cn(buttonClassName("primary"), "w-full")}
        >
          Lançar faturamento ou despesa
        </Link>
      </Card>
      <EndJourneyForm
        journeyId={open.journey.id}
        startedAt={open.journey.started_at}
        timeZone={timeZone}
      />
    </AppShell>
  );
}
