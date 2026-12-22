import { parsePeriodSearch } from "@/features/dashboard/search";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";
import { loadPeriodData } from "@/features/journeys/queries";
import { buildCsv, filterPeriodRows } from "@/features/reports/csv";
import { periodBounds, resolveProfileTimeZone } from "@/lib/dates";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const workspace = await requireOnboardingComplete();
  const url = new URL(request.url);
  const params = Object.fromEntries(url.searchParams.entries());
  const filters = parsePeriodSearch(params);
  const timeZone = resolveProfileTimeZone(workspace.profile?.timezone);
  const bounds = periodBounds({
    period: filters.period,
    timeZone,
    now: new Date(),
    from: filters.from,
    to: filters.to,
  });
  const period = await loadPeriodData(bounds.fromIso, bounds.toIso, {
    platformId: filters.platformId,
    vehicleId: filters.vehicleId,
  });
  if (period.errors.length > 0) {
    return new Response("Não foi possível exportar o CSV.", { status: 500 });
  }
  const filtered = filterPeriodRows({
    journeys: period.journeys,
    revenues: period.revenues,
    expenses: period.expenses,
    journeyPlatforms: period.journeyPlatforms,
    filters: {
      platformId: filters.platformId,
      vehicleId: filters.vehicleId,
    },
  });

  const platformName = new Map(
    period.platforms.map((platform) => [platform.id, platform.name]),
  );
  const platformsByJourney = new Map<string, string[]>();
  for (const link of filtered.journeyPlatforms) {
    const names = platformsByJourney.get(link.journey_id) ?? [];
    names.push(platformName.get(link.platform_id) ?? "");
    platformsByJourney.set(link.journey_id, names);
  }

  const rows: string[][] = [
    [
      "tipo",
      "ocorrido_em",
      "plataforma",
      "categoria",
      "valor_centavos",
      "jornada_id",
      "veiculo_id",
      "notas",
    ],
    ...filtered.revenues.map((row) => [
      "receita",
      row.occurred_at,
      platformName.get(row.platform_id) ?? row.platform_id,
      "",
      String(row.amount_cents),
      row.journey_id ?? "",
      "",
      row.notes ?? "",
    ]),
    ...filtered.expenses.map((row) => [
      "despesa",
      row.occurred_at,
      row.platform_id
        ? (platformName.get(row.platform_id) ?? row.platform_id)
        : "geral",
      row.category,
      String(row.amount_cents),
      row.journey_id ?? "",
      row.vehicle_id ?? "",
      row.notes ?? "",
    ]),
    ...filtered.journeys.map((row) => [
      "jornada",
      row.started_at,
      (platformsByJourney.get(row.id) ?? []).join("|"),
      "",
      "",
      row.id,
      row.vehicle_id,
      row.ended_at ?? "",
    ]),
  ];

  return new Response(buildCsv(rows), {
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="rota-real-${filters.period}.csv"`,
    },
  });
}
