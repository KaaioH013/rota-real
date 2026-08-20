import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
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
      <Card className="space-y-2">
        <p className="text-sm text-slate-600">
          Jornada iniciada às {formatTime(open.journey.started_at, timeZone)}
        </p>
        <p className="text-sm text-slate-600">
          Plataformas: {platformNames.join(" e ")}
        </p>
        <p className="text-sm text-slate-600">
          Veículo: {vehicle?.name ?? "—"}
        </p>
        <p className="text-sm font-semibold">
          Tempo de jornada: <JourneyTimer startedAt={open.journey.started_at} />
        </p>
        <p className="text-sm">
          Faturamento até agora: {formatCents(totals.revenueCents)}
        </p>
        <p className="text-xs text-slate-500">
          Duração pelos timestamps: {formatDuration(totals.durationMinutes)}. O
          cronômetro é só visual.
        </p>
        <Link
          href="/app/lancar"
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-semibold"
        >
          Registrar faturamento ou despesa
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
