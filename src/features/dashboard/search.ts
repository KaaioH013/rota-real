import type { PeriodKey } from "@/lib/dates";

export type SearchRecord = Record<string, string | string[] | undefined>;

function readParam(searchParams: SearchRecord, key: string): string {
  const value = searchParams[key];
  return typeof value === "string" ? value : "";
}

export function parsePeriodSearch(searchParams: SearchRecord): {
  period: PeriodKey;
  from: string;
  to: string;
  platformId: string;
  vehicleId: string;
} {
  const raw = readParam(searchParams, "period");
  const period: PeriodKey =
    raw === "7d" || raw === "month" || raw === "custom" ? raw : "today";

  return {
    period,
    from: readParam(searchParams, "from"),
    to: readParam(searchParams, "to"),
    platformId: readParam(searchParams, "platform"),
    vehicleId: readParam(searchParams, "vehicle"),
  };
}

export function queryString(input: {
  period: PeriodKey;
  from?: string;
  to?: string;
  platformId?: string;
  vehicleId?: string;
}): string {
  const params = new URLSearchParams();
  params.set("period", input.period);
  if (input.period === "custom" && input.from && input.to) {
    params.set("from", input.from);
    params.set("to", input.to);
  }
  if (input.platformId) {
    params.set("platform", input.platformId);
  }
  if (input.vehicleId) {
    params.set("vehicle", input.vehicleId);
  }
  return params.toString();
}
