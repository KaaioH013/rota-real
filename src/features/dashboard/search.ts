import { z } from "zod";
import type { PeriodKey } from "@/lib/dates";
import { isValidYmd } from "@/lib/dates";

export type SearchRecord = Record<string, string | string[] | undefined>;

const PERIODS = ["today", "7d", "month", "custom"] as const;
const uuidField = z.string().uuid();

function readParam(searchParams: SearchRecord, key: string): string {
  const value = searchParams[key];
  return typeof value === "string" ? value : "";
}

export type PeriodSearch = {
  period: PeriodKey;
  from: string;
  to: string;
  platformId: string;
  vehicleId: string;
  invalid: boolean;
  message: string | null;
};

export function parsePeriodSearch(searchParams: SearchRecord): PeriodSearch {
  const rawPeriod = readParam(searchParams, "period");
  const rawFrom = readParam(searchParams, "from");
  const rawTo = readParam(searchParams, "to");
  const rawPlatform = readParam(searchParams, "platform");
  const rawVehicle = readParam(searchParams, "vehicle");

  const periodAllowed = (PERIODS as readonly string[]).includes(rawPeriod);
  const period: PeriodKey = periodAllowed
    ? (rawPeriod as PeriodKey)
    : "today";

  const platformId = rawPlatform
    ? (uuidField.safeParse(rawPlatform).success ? rawPlatform : "")
    : "";
  const vehicleId = rawVehicle
    ? (uuidField.safeParse(rawVehicle).success ? rawVehicle : "")
    : "";

  const platformInvalid = rawPlatform.length > 0 && platformId.length === 0;
  const vehicleInvalid = rawVehicle.length > 0 && vehicleId.length === 0;
  const periodInvalid = rawPeriod.length > 0 && !periodAllowed;

  if (period !== "custom") {
    return {
      period,
      from: "",
      to: "",
      platformId,
      vehicleId,
      invalid: periodInvalid || platformInvalid || vehicleInvalid,
      message: periodInvalid
        ? "Período inválido. Mostrando hoje."
        : platformInvalid || vehicleInvalid
          ? "Filtro de aplicativo ou veículo inválido. Esse filtro foi ignorado."
          : null,
    };
  }

  const fromOk = isValidYmd(rawFrom);
  const toOk = isValidYmd(rawTo);
  if (!fromOk || !toOk) {
    return {
      period: "today",
      from: "",
      to: "",
      platformId,
      vehicleId,
      invalid: true,
      message:
        "Informe as duas datas no formato AAAA-MM-DD. Mostrando hoje.",
    };
  }

  if (rawFrom > rawTo) {
    return {
      period: "today",
      from: "",
      to: "",
      platformId,
      vehicleId,
      invalid: true,
      message: "A data inicial não pode ser maior que a final. Mostrando hoje.",
    };
  }

  return {
    period: "custom",
    from: rawFrom,
    to: rawTo,
    platformId,
    vehicleId,
    invalid: platformInvalid || vehicleInvalid,
    message:
      platformInvalid || vehicleInvalid
        ? "Filtro de aplicativo ou veículo inválido. Esse filtro foi ignorado."
        : null,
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
