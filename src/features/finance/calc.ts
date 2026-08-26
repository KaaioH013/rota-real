export type MoneyCents = number;

export type RevenueLine = {
  platformId: string;
  amountCents: MoneyCents;
};

export type ExpenseLine = {
  platformId: string | null;
  amountCents: MoneyCents;
};

export type JourneyCalcInput = {
  startedAt: string;
  endedAt: string | null;
  nowIso: string;
  kilometers: number;
  maintenanceCostPerKm: number;
  revenues: RevenueLine[];
  expenses: ExpenseLine[];
  /** Pausas; tempo pausado não entra no tempo de turno nem no R$/hora. */
  pauses?: PauseInterval[];
};

export type PauseInterval = {
  startedAt: string;
  endedAt: string | null;
};

export type JourneyTotals = {
  durationMinutes: number | null;
  pausedMinutes: number;
  revenueCents: MoneyCents;
  revenueByPlatformCents: Record<string, MoneyCents>;
  cashExpenseCents: MoneyCents;
  directExpenseByPlatformCents: Record<string, MoneyCents>;
  maintenanceCents: MoneyCents;
  totalExpenseCents: MoneyCents;
  netProfitCents: MoneyCents;
  costPerKmCents: MoneyCents | null;
  netPerHourCents: MoneyCents | null;
  canShowPlatformNet: boolean;
};

export function durationMinutes(
  startedAt: string,
  endedAt: string | null,
  nowIso: string,
): number | null {
  const start = Date.parse(startedAt);
  const end = Date.parse(endedAt ?? nowIso);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    return null;
  }
  return Math.floor((end - start) / 60000);
}

/** Soma minutos pausados até o fim da jornada (ou agora se ainda aberta). */
export function pausedMinutesTotal(
  pauses: PauseInterval[],
  rangeEndIso: string,
): number {
  const rangeEnd = Date.parse(rangeEndIso);
  if (!Number.isFinite(rangeEnd) || pauses.length === 0) {
    return 0;
  }

  let total = 0;
  for (const pause of pauses) {
    const start = Date.parse(pause.startedAt);
    const end = Date.parse(pause.endedAt ?? rangeEndIso);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
      continue;
    }
    const clampedEnd = Math.min(end, rangeEnd);
    if (clampedEnd < start) {
      continue;
    }
    total += Math.floor((clampedEnd - start) / 60000);
  }
  return total;
}

/** Tempo de turno ativo = bruto − pausas (nunca negativo). */
export function activeDurationMinutes(
  startedAt: string,
  endedAt: string | null,
  nowIso: string,
  pauses: PauseInterval[] = [],
): number | null {
  const gross = durationMinutes(startedAt, endedAt, nowIso);
  if (gross === null) {
    return null;
  }
  const rangeEnd = endedAt ?? nowIso;
  const paused = pausedMinutesTotal(pauses, rangeEnd);
  return Math.max(0, gross - paused);
}

export function isJourneyPaused(pauses: PauseInterval[]): boolean {
  return pauses.some((pause) => pause.endedAt == null);
}

export function sumCents(values: MoneyCents[]): MoneyCents {
  return values.reduce((total, value) => total + value, 0);
}

export function totalRevenueCents(revenues: RevenueLine[]): MoneyCents {
  return sumCents(revenues.map((line) => line.amountCents));
}

export function revenueByPlatformCents(
  revenues: RevenueLine[],
): Record<string, MoneyCents> {
  const totals: Record<string, MoneyCents> = {};
  for (const line of revenues) {
    totals[line.platformId] = (totals[line.platformId] ?? 0) + line.amountCents;
  }
  return totals;
}

export function cashExpenseCents(expenses: ExpenseLine[]): MoneyCents {
  return sumCents(expenses.map((line) => line.amountCents));
}

export function directExpenseByPlatformCents(
  expenses: ExpenseLine[],
): Record<string, MoneyCents> {
  const totals: Record<string, MoneyCents> = {};
  for (const line of expenses) {
    if (!line.platformId) {
      continue;
    }
    totals[line.platformId] = (totals[line.platformId] ?? 0) + line.amountCents;
  }
  return totals;
}

export function hasUnallocatedExpenses(expenses: ExpenseLine[]): boolean {
  return expenses.some((line) => line.platformId === null);
}

export function estimatedMaintenanceCents(
  kilometers: number,
  maintenanceCostPerKm: number,
): MoneyCents {
  if (kilometers <= 0 || maintenanceCostPerKm <= 0) {
    return 0;
  }
  const kmTenths = Math.round(kilometers * 10);
  const costCentsPerKm = Math.round(maintenanceCostPerKm * 100);
  return Math.round((kmTenths * costCentsPerKm) / 10);
}

export function totalExpenseCents(
  cashCents: MoneyCents,
  maintenanceCents: MoneyCents,
): MoneyCents {
  return cashCents + maintenanceCents;
}

export function netProfitCents(
  revenueCents: MoneyCents,
  expenseCents: MoneyCents,
): MoneyCents {
  return revenueCents - expenseCents;
}

export function centsPerKm(
  expenseCents: MoneyCents,
  kilometers: number,
): MoneyCents | null {
  if (kilometers <= 0) {
    return null;
  }
  const kmTenths = Math.round(kilometers * 10);
  if (kmTenths <= 0) {
    return null;
  }
  return Math.round((expenseCents * 10) / kmTenths);
}

export function netCentsPerHour(
  profitCents: MoneyCents,
  minutes: number | null,
): MoneyCents | null {
  if (minutes === null || minutes <= 0) {
    return null;
  }
  return Math.round((profitCents * 60) / minutes);
}

export function canShowPlatformNet(expenses: ExpenseLine[]): boolean {
  return !hasUnallocatedExpenses(expenses);
}

export function summarizeJourney(input: JourneyCalcInput): JourneyTotals {
  const pauses = input.pauses ?? [];
  const minutes = activeDurationMinutes(
    input.startedAt,
    input.endedAt,
    input.nowIso,
    pauses,
  );
  const paused = pausedMinutesTotal(
    pauses,
    input.endedAt ?? input.nowIso,
  );
  const revenueCents = totalRevenueCents(input.revenues);
  const cashCents = cashExpenseCents(input.expenses);
  const maintenanceCents = estimatedMaintenanceCents(
    input.kilometers,
    input.maintenanceCostPerKm,
  );
  const expenseCents = totalExpenseCents(cashCents, maintenanceCents);
  const profitCents = netProfitCents(revenueCents, expenseCents);

  return {
    durationMinutes: minutes,
    pausedMinutes: paused,
    revenueCents,
    revenueByPlatformCents: revenueByPlatformCents(input.revenues),
    cashExpenseCents: cashCents,
    directExpenseByPlatformCents: directExpenseByPlatformCents(input.expenses),
    maintenanceCents,
    totalExpenseCents: expenseCents,
    netProfitCents: profitCents,
    costPerKmCents: centsPerKm(expenseCents, input.kilometers),
    netPerHourCents: netCentsPerHour(profitCents, minutes),
    canShowPlatformNet: canShowPlatformNet(input.expenses),
  };
}

export function formatDuration(minutes: number | null): string {
  if (minutes === null) {
    return "—";
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `${String(hours).padStart(2, "0")}h${String(rest).padStart(2, "0")}`;
}

export type PeriodJourney = {
  startedAt: string;
  endedAt: string | null;
  kilometers: number;
  maintenanceCostPerKm: number;
  pauses?: PauseInterval[];
};

export function expensesByCategoryCents(
  expenses: Array<{ category: string; amountCents: MoneyCents }>,
): Record<string, MoneyCents> {
  const totals: Record<string, MoneyCents> = {};
  for (const line of expenses) {
    totals[line.category] = (totals[line.category] ?? 0) + line.amountCents;
  }
  return totals;
}

export function summarizePeriod(input: {
  journeys: PeriodJourney[];
  revenues: RevenueLine[];
  expenses: ExpenseLine[];
  nowIso: string;
}): JourneyTotals & { journeyCount: number; totalKilometers: number } {
  const minutesList = input.journeys.map((journey) =>
    activeDurationMinutes(
      journey.startedAt,
      journey.endedAt,
      input.nowIso,
      journey.pauses ?? [],
    ),
  );
  const duration = minutesList.reduce<number | null>((total, minutes) => {
    if (minutes === null) {
      return total;
    }
    return (total ?? 0) + minutes;
  }, null);

  const paused = input.journeys.reduce(
    (sum, journey) =>
      sum +
      pausedMinutesTotal(
        journey.pauses ?? [],
        journey.endedAt ?? input.nowIso,
      ),
    0,
  );

  const totalKilometers = input.journeys.reduce(
    (sum, journey) => sum + journey.kilometers,
    0,
  );
  const maintenanceCents = input.journeys.reduce(
    (sum, journey) =>
      sum +
      estimatedMaintenanceCents(
        journey.kilometers,
        journey.maintenanceCostPerKm,
      ),
    0,
  );
  const revenueCents = totalRevenueCents(input.revenues);
  const cashCents = cashExpenseCents(input.expenses);
  const expenseCents = totalExpenseCents(cashCents, maintenanceCents);
  const profitCents = netProfitCents(revenueCents, expenseCents);

  return {
    durationMinutes: duration,
    pausedMinutes: paused,
    revenueCents,
    revenueByPlatformCents: revenueByPlatformCents(input.revenues),
    cashExpenseCents: cashCents,
    directExpenseByPlatformCents: directExpenseByPlatformCents(input.expenses),
    maintenanceCents,
    totalExpenseCents: expenseCents,
    netProfitCents: profitCents,
    costPerKmCents: centsPerKm(expenseCents, totalKilometers),
    netPerHourCents: netCentsPerHour(profitCents, duration),
    canShowPlatformNet: canShowPlatformNet(input.expenses),
    journeyCount: input.journeys.length,
    totalKilometers,
  };
}

export function formatCents(cents: MoneyCents | null): string {
  if (cents === null || !Number.isFinite(cents)) {
    return "—";
  }
  const signal = cents < 0 ? "-" : "";
  const absolute = Math.abs(cents);
  const reais = Math.floor(absolute / 100);
  const rest = absolute % 100;
  return `${signal}R$ ${reais},${String(rest).padStart(2, "0")}`;
}
