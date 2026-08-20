import { AppShell } from "@/components/app-shell";
import {
  ExpenseForm,
  RevenueForm,
} from "@/features/journeys/components/entry-forms";
import { getOpenJourney, loadRecentJourneys } from "@/features/journeys/queries";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";
import { formatDateTime, resolveProfileTimeZone } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function EntriesPage() {
  const workspace = await requireOnboardingComplete();
  const [open, journeys] = await Promise.all([
    getOpenJourney(),
    loadRecentJourneys(),
  ]);
  const timeZone = resolveProfileTimeZone(workspace.profile?.timezone);
  const journeyOptions = journeys.map((journey) => ({
    id: journey.id,
    label: `${formatDateTime(journey.started_at, timeZone)}${journey.ended_at ? "" : " · aberta"}`,
  }));
  const defaultJourneyId = open.journey?.id ?? "";
  const defaultPlatformId =
    open.platformIds[0] ?? workspace.selectedPlatformIds[0] ?? "";
  const platforms = workspace.platforms.filter((platform) =>
    workspace.selectedPlatformIds.includes(platform.id),
  );

  return (
    <AppShell
      title="Lançar"
      description="Receita sempre por aplicativo. Despesa sem aplicativo é custo geral da jornada."
    >
      <RevenueForm
        platforms={platforms}
        vehicles={workspace.vehicles}
        journeys={journeyOptions}
        defaultJourneyId={defaultJourneyId}
        defaultPlatformId={defaultPlatformId}
        defaultVehicleId={workspace.primaryVehicle?.id ?? ""}
        timeZone={timeZone}
      />
      <ExpenseForm
        title="Combustível"
        defaultCategory="combustivel"
        platforms={platforms}
        vehicles={workspace.vehicles}
        journeys={journeyOptions}
        defaultJourneyId={defaultJourneyId}
        defaultPlatformId=""
        defaultVehicleId={
          open.journey?.vehicle_id ?? workspace.primaryVehicle?.id ?? ""
        }
        timeZone={timeZone}
      />
      <ExpenseForm
        title="Outras despesas"
        defaultCategory="alimentacao"
        platforms={platforms}
        vehicles={workspace.vehicles}
        journeys={journeyOptions}
        defaultJourneyId={defaultJourneyId}
        defaultPlatformId=""
        defaultVehicleId={
          open.journey?.vehicle_id ?? workspace.primaryVehicle?.id ?? ""
        }
        timeZone={timeZone}
      />
    </AppShell>
  );
}
