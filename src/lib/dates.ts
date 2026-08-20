export type PeriodKey = "today" | "7d" | "month" | "custom";

const YMD = /^(\d{4})-(\d{2})-(\d{2})$/;
const LOCAL_INPUT = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/;

export function isValidYmd(value: string): boolean {
  const match = YMD.exec(value);
  if (!match) {
    return false;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

export function ymdInTimeZone(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function wallParts(
  date: Date,
  timeZone: string,
): { year: number; month: number; day: number; hour: number; minute: number; second: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== "literal") {
      map[part.type] = part.value;
    }
  }
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour),
    minute: Number(map.minute),
    second: Number(map.second),
  };
}

function timeZoneOffsetMs(date: Date, timeZone: string): number {
  const wall = wallParts(date, timeZone);
  const asUtc = Date.UTC(
    wall.year,
    wall.month - 1,
    wall.day,
    wall.hour,
    wall.minute,
    wall.second,
  );
  return asUtc - date.getTime();
}

export function zonedDateTime(
  ymd: string,
  timeZone: string,
  hour = 0,
  minute = 0,
): Date | null {
  if (!isValidYmd(ymd)) {
    return null;
  }
  const [year, month, day] = ymd.split("-").map(Number) as [number, number, number];
  let utc = Date.UTC(year, month - 1, day, hour, minute, 0, 0);
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const offset = timeZoneOffsetMs(new Date(utc), timeZone);
    utc = Date.UTC(year, month - 1, day, hour, minute, 0, 0) - offset;
  }
  const check = wallParts(new Date(utc), timeZone);
  if (
    check.year !== year ||
    check.month !== month ||
    check.day !== day ||
    check.hour !== hour ||
    check.minute !== minute
  ) {
    return null;
  }
  return new Date(utc);
}

export function addCalendarDays(ymd: string, days: number): string {
  const [year, month, day] = ymd.split("-").map(Number);
  const next = new Date(Date.UTC(year ?? 2026, (month ?? 1) - 1, (day ?? 1) + days));
  return next.toISOString().slice(0, 10);
}

export function isoFromLocalInput(
  value: string,
  timeZone = "America/Sao_Paulo",
): string | null {
  const match = LOCAL_INPUT.exec(value);
  if (!match) {
    return null;
  }
  const ymd = match[1];
  if (!ymd) {
    return null;
  }
  const zoned = zonedDateTime(
    ymd,
    timeZone,
    Number(match[2]),
    Number(match[3]),
  );
  return zoned ? zoned.toISOString() : null;
}

export function toDatetimeLocalValue(
  iso: string,
  timeZone = "America/Sao_Paulo",
  now = new Date(),
): string {
  const date = Number.isFinite(Date.parse(iso)) ? new Date(iso) : now;
  const wall = wallParts(date, timeZone);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${wall.year}-${pad(wall.month)}-${pad(wall.day)}T${pad(wall.hour)}:${pad(wall.minute)}`;
}

const FALLBACK_TIME_ZONE = "America/Sao_Paulo";

export function resolveProfileTimeZone(value: string | null | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    return FALLBACK_TIME_ZONE;
  }

  try {
    new Intl.DateTimeFormat("en-US", { timeZone: trimmed }).format(new Date());
    return trimmed;
  } catch {
    return FALLBACK_TIME_ZONE;
  }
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

export function journeyRangeError(
  startedAtIso: string,
  endedAtIso: string,
  maxHours = 36,
): string | null {
  const start = Date.parse(startedAtIso);
  const end = Date.parse(endedAtIso);
  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return "Informe horários válidos.";
  }
  if (end < start) {
    return "O fim não pode ser anterior ao início.";
  }
  const maxMs = maxHours * 60 * 60 * 1000;
  if (end - start > maxMs) {
    return `A jornada não pode passar de ${maxHours} horas.`;
  }
  return null;
}

export function periodBounds(input: {
  period: PeriodKey;
  timeZone: string;
  now: Date;
  from?: string;
  to?: string;
}): { fromIso: string; toIso: string; label: string } {
  const today = ymdInTimeZone(input.now, input.timeZone);

  if (
    input.period === "custom" &&
    input.from &&
    input.to &&
    isValidYmd(input.from) &&
    isValidYmd(input.to) &&
    input.from <= input.to
  ) {
    const from = zonedDateTime(input.from, input.timeZone);
    const to = zonedDateTime(addCalendarDays(input.to, 1), input.timeZone);
    if (from && to) {
      return {
        fromIso: from.toISOString(),
        toIso: to.toISOString(),
        label: `${input.from} a ${input.to}`,
      };
    }
  }

  if (input.period === "7d") {
    const fromYmd = addCalendarDays(today, -6);
    return {
      fromIso: zonedDateTime(fromYmd, input.timeZone)!.toISOString(),
      toIso: zonedDateTime(addCalendarDays(today, 1), input.timeZone)!.toISOString(),
      label: "Últimos 7 dias",
    };
  }

  if (input.period === "month") {
    const fromYmd = `${today.slice(0, 7)}-01`;
    return {
      fromIso: zonedDateTime(fromYmd, input.timeZone)!.toISOString(),
      toIso: zonedDateTime(addCalendarDays(today, 1), input.timeZone)!.toISOString(),
      label: "Mês atual",
    };
  }

  return {
    fromIso: zonedDateTime(today, input.timeZone)!.toISOString(),
    toIso: zonedDateTime(addCalendarDays(today, 1), input.timeZone)!.toISOString(),
    label: "Hoje",
  };
}
