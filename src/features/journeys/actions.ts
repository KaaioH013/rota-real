"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fieldErrorsFromZod } from "@/features/auth/schemas";
import { requireAuthSession } from "@/features/auth/session";
import {
  loadProfileTimeZone,
  mapStartJourneyRpcError,
  requireActivePlatform,
  requireJourneyPlatform,
  requireOwnedJourney,
  requireOwnedVehicle,
} from "@/features/journeys/ownership";
import {
  editJourneySchema,
  endJourneySchema,
  entryIdSchema,
  expenseSchema,
  parseExpensePayload,
  parseKm,
  parseRevenueCents,
  revenueSchema,
  startJourneySchema,
} from "@/features/journeys/schemas";
import type { FormActionState } from "@/features/onboarding/state";
import { isoFromLocalInput, journeyRangeError } from "@/lib/dates";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function dbMessage(error: { code?: string; message: string }): string {
  if (error.code === "23505") {
    return "Já existe uma jornada em andamento.";
  }
  if (error.message.includes("platform_not_in_journey")) {
    return "O aplicativo não está nesta jornada.";
  }
  if (error.message.includes("journey_user_mismatch")) {
    return "Esta jornada não pertence à sua conta.";
  }
  if (error.message.includes("journeys_end_after_start")) {
    return "O fim não pode ser anterior ao início.";
  }
  if (
    error.message.includes("archive_failed") ||
    error.message.includes("archived_row_immutable") ||
    error.message.includes("soft_delete_only") ||
    error.message.includes("row-level security")
  ) {
    return "Não foi possível excluir este lançamento. Tente de novo.";
  }
  return "Não foi possível salvar. Tente de novo.";
}

function refresh(): void {
  revalidatePath("/app");
  revalidatePath("/app/jornada");
  revalidatePath("/app/historico");
  revalidatePath("/app/relatorio");
  revalidatePath("/app/lancar");
}

export async function startJourneyAction(
  _previous: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const session = await requireAuthSession();
  const parsed = startJourneySchema.safeParse({
    vehicleId: readString(formData, "vehicleId"),
    platformIds: formData
      .getAll("platformIds")
      .filter((value): value is string => typeof value === "string"),
    startedAt: readString(formData, "startedAt"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revise o início da jornada.",
      fieldErrors: fieldErrorsFromZod(parsed.error),
    };
  }

  const supabase = await createServerSupabaseClient();
  const timeZone = await loadProfileTimeZone(supabase, session.userId);
  const startedAt = isoFromLocalInput(parsed.data.startedAt, timeZone);
  if (!startedAt) {
    return {
      status: "error",
      message: "Informe um início válido.",
      fieldErrors: { startedAt: "Informe um início válido." },
    };
  }

  const started = await supabase.rpc("start_journey", {
    p_vehicle_id: parsed.data.vehicleId,
    p_platform_ids: parsed.data.platformIds,
    p_started_at: startedAt,
  });

  if (started.error || !started.data) {
    const mapped = mapStartJourneyRpcError(started.error?.message ?? "");
    return {
      status: "error",
      message: mapped.message,
      fieldErrors: mapped.fieldErrors,
    };
  }

  refresh();
  redirect("/app/jornada");
}

export async function endJourneyAction(
  _previous: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const session = await requireAuthSession();
  const parsed = endJourneySchema.safeParse({
    journeyId: readString(formData, "journeyId"),
    kilometers: readString(formData, "kilometers"),
    notes: readString(formData, "notes"),
    endedAt: readString(formData, "endedAt"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revise o encerramento.",
      fieldErrors: fieldErrorsFromZod(parsed.error),
    };
  }

  const kilometers = parseKm(parsed.data.kilometers);
  const supabase = await createServerSupabaseClient();
  const timeZone = await loadProfileTimeZone(supabase, session.userId);
  const endedAt = isoFromLocalInput(parsed.data.endedAt, timeZone);
  if (kilometers === null || !endedAt) {
    return {
      status: "error",
      message: "Informe km e horário de fim válidos.",
      fieldErrors: {
        ...(kilometers === null
          ? { kilometers: "Informe os km (até 2.000)." }
          : {}),
        ...(!endedAt ? { endedAt: "Informe um fim válido." } : {}),
      },
    };
  }

  const journey = await requireOwnedJourney(
    supabase,
    session.userId,
    parsed.data.journeyId,
  );
  if (!journey || journey.ended_at) {
    return { status: "error", message: "Esta jornada não está aberta na sua conta." };
  }

  const rangeError = journeyRangeError(journey.started_at, endedAt);
  if (rangeError) {
    return {
      status: "error",
      message: rangeError,
      fieldErrors: { endedAt: rangeError },
    };
  }

  const updated = await supabase
    .from("journeys")
    .update({
      ended_at: endedAt,
      kilometers,
      notes: parsed.data.notes?.trim() || null,
    })
    .eq("id", parsed.data.journeyId)
    .eq("user_id", session.userId)
    .is("ended_at", null);

  if (updated.error) {
    return { status: "error", message: dbMessage(updated.error) };
  }

  refresh();
  redirect(`/app/historico/${parsed.data.journeyId}`);
}

export async function editJourneyAction(
  _previous: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const session = await requireAuthSession();
  const parsed = editJourneySchema.safeParse({
    journeyId: readString(formData, "journeyId"),
    startedAt: readString(formData, "startedAt"),
    endedAt: readString(formData, "endedAt"),
    kilometers: readString(formData, "kilometers"),
    notes: readString(formData, "notes"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revise a jornada.",
      fieldErrors: fieldErrorsFromZod(parsed.error),
    };
  }

  const kilometers = parseKm(parsed.data.kilometers);
  const supabase = await createServerSupabaseClient();
  const timeZone = await loadProfileTimeZone(supabase, session.userId);
  const startedAt = isoFromLocalInput(parsed.data.startedAt, timeZone);
  const endedAt = isoFromLocalInput(parsed.data.endedAt, timeZone);
  if (kilometers === null || !startedAt || !endedAt) {
    return { status: "error", message: "Informe horários e km válidos." };
  }

  const owned = await requireOwnedJourney(
    supabase,
    session.userId,
    parsed.data.journeyId,
  );
  if (!owned) {
    return { status: "error", message: "Esta jornada não pertence à sua conta." };
  }

  const rangeError = journeyRangeError(startedAt, endedAt);
  if (rangeError) {
    return {
      status: "error",
      message: rangeError,
      fieldErrors: { endedAt: rangeError, startedAt: rangeError },
    };
  }

  const updated = await supabase
    .from("journeys")
    .update({
      started_at: startedAt,
      ended_at: endedAt,
      kilometers,
      notes: parsed.data.notes?.trim() || null,
    })
    .eq("id", parsed.data.journeyId)
    .eq("user_id", session.userId);

  if (updated.error) {
    return { status: "error", message: dbMessage(updated.error) };
  }

  refresh();
  return { status: "success", message: "Jornada atualizada." };
}

export async function saveRevenueAction(
  _previous: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const session = await requireAuthSession();
  const parsed = revenueSchema.safeParse({
    amount: readString(formData, "amount"),
    platformId: readString(formData, "platformId"),
    journeyId: readString(formData, "journeyId"),
    occurredAt: readString(formData, "occurredAt"),
    notes: readString(formData, "notes"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revise o faturamento.",
      fieldErrors: fieldErrorsFromZod(parsed.error),
    };
  }

  const amountCents = parseRevenueCents(parsed.data.amount);
  const supabase = await createServerSupabaseClient();
  const timeZone = await loadProfileTimeZone(supabase, session.userId);
  const occurredAt = isoFromLocalInput(parsed.data.occurredAt, timeZone);
  if (amountCents === null || !occurredAt) {
    return { status: "error", message: "Informe um valor e uma data válidos." };
  }

  if (!(await requireActivePlatform(supabase, parsed.data.platformId))) {
    return {
      status: "error",
      message: "Selecione um aplicativo válido.",
      fieldErrors: { platformId: "Selecione um aplicativo válido." },
    };
  }

  const journeyId = parsed.data.journeyId || null;
  if (journeyId) {
    const journey = await requireOwnedJourney(supabase, session.userId, journeyId);
    if (!journey) {
      return {
        status: "error",
        message: "Esta jornada não pertence à sua conta.",
        fieldErrors: { journeyId: "Esta jornada não pertence à sua conta." },
      };
    }
    if (!(await requireJourneyPlatform(supabase, journeyId, parsed.data.platformId))) {
      return {
        status: "error",
        message: "O aplicativo não está nesta jornada.",
        fieldErrors: { platformId: "O aplicativo não está nesta jornada." },
      };
    }
  }

  const payload = {
    user_id: session.userId,
    amount_cents: amountCents,
    platform_id: parsed.data.platformId,
    journey_id: journeyId,
    occurred_at: occurredAt,
    notes: parsed.data.notes?.trim() || null,
  };

  const id = readString(formData, "id");
  if (id && !entryIdSchema.safeParse(id).success) {
    return { status: "error", message: "Lançamento inválido." };
  }

  const result = id
    ? await supabase
        .from("revenues")
        .update(payload)
        .eq("id", id)
        .eq("user_id", session.userId)
        .is("deleted_at", null)
    : await supabase.from("revenues").insert(payload);

  if (result.error) {
    return { status: "error", message: dbMessage(result.error) };
  }

  refresh();
  return { status: "success", message: "Faturamento salvo. Já entra no lucro do período." };
}

export async function saveExpenseAction(
  _previous: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const session = await requireAuthSession();
  const parsed = expenseSchema.safeParse({
    amount: readString(formData, "amount"),
    category: readString(formData, "category"),
    platformId: readString(formData, "platformId"),
    journeyId: readString(formData, "journeyId"),
    vehicleId: readString(formData, "vehicleId"),
    liters: readString(formData, "liters"),
    pricePerLiter: readString(formData, "pricePerLiter"),
    occurredAt: readString(formData, "occurredAt"),
    notes: readString(formData, "notes"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revise a despesa.",
      fieldErrors: fieldErrorsFromZod(parsed.error),
    };
  }

  const money = parseExpensePayload(parsed.data);
  if (!money.ok) {
    return { status: "error", message: money.message };
  }

  const supabase = await createServerSupabaseClient();
  const timeZone = await loadProfileTimeZone(supabase, session.userId);
  const occurredAt = isoFromLocalInput(parsed.data.occurredAt, timeZone);
  if (!occurredAt) {
    return { status: "error", message: "Informe uma data válida." };
  }

  const platformId = parsed.data.platformId || null;
  const journeyId = parsed.data.journeyId || null;
  const vehicleId = parsed.data.vehicleId || null;

  if (platformId && !(await requireActivePlatform(supabase, platformId))) {
    return {
      status: "error",
      message: "Selecione um aplicativo válido.",
      fieldErrors: { platformId: "Selecione um aplicativo válido." },
    };
  }

  if (vehicleId && !(await requireOwnedVehicle(supabase, session.userId, vehicleId))) {
    return {
      status: "error",
      message: "Selecione um veículo da sua conta.",
      fieldErrors: { vehicleId: "Este veículo não pertence à sua conta." },
    };
  }

  if (journeyId) {
    const journey = await requireOwnedJourney(supabase, session.userId, journeyId);
    if (!journey) {
      return {
        status: "error",
        message: "Esta jornada não pertence à sua conta.",
        fieldErrors: { journeyId: "Esta jornada não pertence à sua conta." },
      };
    }
    if (platformId && !(await requireJourneyPlatform(supabase, journeyId, platformId))) {
      return {
        status: "error",
        message: "O aplicativo não está nesta jornada.",
        fieldErrors: { platformId: "O aplicativo não está nesta jornada." },
      };
    }
  }

  const payload = {
    user_id: session.userId,
    amount_cents: money.amountCents,
    category: parsed.data.category,
    platform_id: platformId,
    journey_id: journeyId,
    vehicle_id: vehicleId,
    liters: money.liters,
    price_per_liter: money.pricePerLiter,
    occurred_at: occurredAt,
    notes: parsed.data.notes?.trim() || null,
  };

  const id = readString(formData, "id");
  if (id && !entryIdSchema.safeParse(id).success) {
    return { status: "error", message: "Lançamento inválido." };
  }

  const result = id
    ? await supabase
        .from("expenses")
        .update(payload)
        .eq("id", id)
        .eq("user_id", session.userId)
        .is("deleted_at", null)
    : await supabase.from("expenses").insert(payload);

  if (result.error) {
    return { status: "error", message: dbMessage(result.error) };
  }

  refresh();
  return { status: "success", message: "Despesa salva. Já reduz o lucro do período." };
}

export async function deleteRevenueAction(
  _previous: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  await requireAuthSession();
  const id = readString(formData, "id");
  if (!entryIdSchema.safeParse(id).success) {
    return {
      status: "error",
      message: "Não foi possível excluir este lançamento. Tente de novo.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const result = await supabase.rpc("archive_revenue", { p_id: id });
  if (result.error) {
    return { status: "error", message: dbMessage(result.error) };
  }

  refresh();
  return { status: "success", message: "Lançamento arquivado. Saiu dos totais e do CSV." };
}

export async function deleteExpenseAction(
  _previous: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  await requireAuthSession();
  const id = readString(formData, "id");
  if (!entryIdSchema.safeParse(id).success) {
    return {
      status: "error",
      message: "Não foi possível excluir este lançamento. Tente de novo.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const result = await supabase.rpc("archive_expense", { p_id: id });
  if (result.error) {
    return { status: "error", message: dbMessage(result.error) };
  }

  refresh();
  return { status: "success", message: "Lançamento arquivado. Saiu dos totais e do CSV." };
}

export async function archiveJourneyAction(
  _previous: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  await requireAuthSession();
  const id = readString(formData, "id");
  if (!entryIdSchema.safeParse(id).success) {
    return {
      status: "error",
      message: "Não foi possível arquivar esta jornada. Tente de novo.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const result = await supabase.rpc("archive_journey", { p_id: id });
  if (result.error) {
    if (
      result.error.message.includes("archive_failed") ||
      result.error.message.includes("not_authenticated")
    ) {
      return {
        status: "error",
        message: "Não foi possível arquivar esta jornada. Tente de novo.",
      };
    }
    return { status: "error", message: dbMessage(result.error) };
  }

  refresh();
  redirect("/app/historico");
}

function mapPauseRpcError(message: string): string {
  if (message.includes("journey_already_paused")) {
    return "Esta jornada já está pausada.";
  }
  if (message.includes("journey_not_paused")) {
    return "Esta jornada não está pausada.";
  }
  if (message.includes("journey_already_ended")) {
    return "Esta jornada já foi encerrada.";
  }
  if (message.includes("journey_not_found")) {
    return "Jornada não encontrada na sua conta.";
  }
  return "Não foi possível atualizar a pausa. Tente de novo.";
}

export async function pauseJourneyAction(
  _previous: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const session = await requireAuthSession();
  const journeyId = readString(formData, "journeyId");
  if (!journeyId) {
    return { status: "error", message: "Jornada inválida." };
  }

  const supabase = await createServerSupabaseClient();
  const journey = await requireOwnedJourney(supabase, session.userId, journeyId);
  if (!journey || journey.ended_at) {
    return {
      status: "error",
      message: "Esta jornada não está aberta na sua conta.",
    };
  }

  const result = await supabase.rpc("pause_journey", {
    p_journey_id: journeyId,
  });
  if (result.error) {
    return {
      status: "error",
      message: mapPauseRpcError(result.error.message),
    };
  }

  refresh();
  return {
    status: "success",
    message: "Jornada pausada. O tempo parado não conta no turno.",
  };
}

export async function resumeJourneyAction(
  _previous: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const session = await requireAuthSession();
  const journeyId = readString(formData, "journeyId");
  if (!journeyId) {
    return { status: "error", message: "Jornada inválida." };
  }

  const supabase = await createServerSupabaseClient();
  const journey = await requireOwnedJourney(supabase, session.userId, journeyId);
  if (!journey || journey.ended_at) {
    return {
      status: "error",
      message: "Esta jornada não está aberta na sua conta.",
    };
  }

  const result = await supabase.rpc("resume_journey", {
    p_journey_id: journeyId,
  });
  if (result.error) {
    return {
      status: "error",
      message: mapPauseRpcError(result.error.message),
    };
  }

  refresh();
  return { status: "success", message: "Jornada retomada." };
}
