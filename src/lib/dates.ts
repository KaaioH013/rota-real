const OFFSETS: Record<string, string> = {
  "America/Sao_Paulo": "-03:00",
  "America/Fortaleza": "-03:00",
  "America/Recife": "-03:00",
  "America/Bahia": "-03:00",
  "America/Manaus": "-04:00",
  "America/Cuiaba": "-04:00",
  "America/Porto_Velho": "-04:00",
  "America/Rio_Branco": "-05:00",
};

export type PeriodKey = "today" | "7d" | "month" | "custom";

export function ymdInTimeZone(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function addUtcDays(ymd: string, days: number): string {
  const [year, month, day] = ymd.split("-").map(Number);
  const next = new Date(Date.UTC(year ?? 2026, (month ?? 1) - 1, (day ?? 1) + days));
  return next.toISOString().slice(0, 10);
}

export function isoFromLocalInput(value: string): string | null {
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) {
    return null;
  }
  return new Date(parsed).toISOString();
}

export function toDatetimeLocalValue(iso: string, now = new Date()): string {
  const date = Number.isFinite(Date.parse(iso)) ? new Date(iso) : now;
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatDateTime(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatTime(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function zonedDateTime(ymd: string, timeZone: string): Date {
  const offset = OFFSETS[timeZone] ?? "-03:00";
  return new Date(`${ymd}T00:00:00.000${offset}`);
}

export function periodBounds(input: {
  period: PeriodKey;
  timeZone: string;
  now: Date;
  from?: string;
  to?: string;
}): { fromIso: string; toIso: string; label: string } {
  const today = ymdInTimeZone(input.now, input.timeZone);

  if (input.period === "custom" && input.from && input.to) {
    return {
      fromIso: zonedDateTime(input.from, input.timeZone).toISOString(),
      toIso: zonedDateTime(addUtcDays(input.to, 1), input.timeZone).toISOString(),
      label: `${input.from} a ${input.to}`,
    };
  }

  if (input.period === "7d") {
    const from = addUtcDays(today, -6);
    return {
      fromIso: zonedDateTime(from, input.timeZone).toISOString(),
      toIso: zonedDateTime(addUtcDays(today, 1), input.timeZone).toISOString(),
      label: "Últimos 7 dias",
    };
  }

  if (input.period === "month") {
    const from = `${today.slice(0, 7)}-01`;
    return {
      fromIso: zonedDateTime(from, input.timeZone).toISOString(),
      toIso: zonedDateTime(addUtcDays(today, 1), input.timeZone).toISOString(),
      label: "Mês atual",
    };
  }

  return {
    fromIso: zonedDateTime(today, input.timeZone).toISOString(),
    toIso: zonedDateTime(addUtcDays(today, 1), input.timeZone).toISOString(),
    label: "Hoje",
  };
}
