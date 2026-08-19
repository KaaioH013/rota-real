"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fieldErrorsFromZod } from "@/features/auth/schemas";
import { requireAuthSession } from "@/features/auth/session";
import { canStartJourney } from "@/features/journeys/rules";
import {
  editJourneySchema,
  endJourneySchema,
  expenseSchema,
  parseExpensePayload,
  parseKm,
  parseRevenueCents,
  revenueSchema,
  startJourneySchema,
} from "@/features/journeys/schemas";
import type { FormActionState } from "@/features/onboarding/state";
import { isoFromLocalInput } from "@/lib/dates";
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

  const startedAt = isoFromLocalInput(parsed.data.startedAt);
  if (!startedAt) {
    return { status: "error", message: "Informe um início válido." };
  }

  const supabase = await createServerSupabaseClient();
  const open = await supabase
    .from("journeys")
    .select("id", { count: "exact", head: true })
    .eq("user_id", session.userId)
    .is("ended_at", null);

  if (!canStartJourney(open.count ?? 0)) {
    return {
      status: "error",
      message: "Encerre a jornada atual antes de iniciar outra.",
    };
  }

  const inserted = await supabase
    .from("journeys")
    .insert({
      user_id: session.userId,
      vehicle_id: parsed.data.vehicleId,
      started_at: startedAt,
      kilometers: 0,
    })
    .select("id")
    .single();

  if (inserted.error || !inserted.data) {
    return { status: "error", message: dbMessage(inserted.error ?? { message: "" }) };
  }

  const links = await supabase.from("journey_platforms").insert(
    parsed.data.platformIds.map((platformId) => ({
      journey_id: inserted.data.id,
      platform_id: platformId,
    })),
  );

  if (links.error) {
    await supabase
      .from("journeys")
      .update({ ended_at: startedAt, notes: "cancelada" })
      .eq("id", inserted.data.id)
      .eq("user_id", session.userId);
    return { status: "error", message: "Não foi possível vincular os aplicativos." };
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
  const endedAt = isoFromLocalInput(parsed.data.endedAt);
  if (kilometers === null || !endedAt) {
    return { status: "error", message: "Informe km e horário de fim válidos." };
  }

  const supabase = await createServerSupabaseClient();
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
  const startedAt = isoFromLocalInput(parsed.data.startedAt);
  const endedAt = isoFromLocalInput(parsed.data.endedAt);
  if (kilometers === null || !startedAt || !endedAt) {
    return { status: "error", message: "Informe horários e km válidos." };
  }

  const supabase = await createServerSupabaseClient();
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
  const occurredAt = isoFromLocalInput(parsed.data.occurredAt);
  if (amountCents === null || !occurredAt) {
    return { status: "error", message: "Informe um valor e uma data válidos." };
  }

  const journeyId = parsed.data.journeyId || null;
  const payload = {
    user_id: session.userId,
    amount_cents: amountCents,
    platform_id: parsed.data.platformId,
    journey_id: journeyId,
    occurred_at: occurredAt,
    notes: parsed.data.notes?.trim() || null,
  };

  const supabase = await createServerSupabaseClient();
  const id = readString(formData, "id");
  const result = id
    ? await supabase
        .from("revenues")
        .update(payload)
        .eq("id", id)
        .eq("user_id", session.userId)
    : await supabase.from("revenues").insert(payload);

  if (result.error) {
    return { status: "error", message: dbMessage(result.error) };
  }

  refresh();
  return { status: "success", message: "Faturamento salvo." };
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

  const occurredAt = isoFromLocalInput(parsed.data.occurredAt);
  if (!occurredAt) {
    return { status: "error", message: "Informe uma data válida." };
  }

  const payload = {
    user_id: session.userId,
    amount_cents: money.amountCents,
    category: parsed.data.category,
    platform_id: parsed.data.platformId || null,
    journey_id: parsed.data.journeyId || null,
    vehicle_id: parsed.data.vehicleId || null,
    liters: money.liters,
    price_per_liter: money.pricePerLiter,
    occurred_at: occurredAt,
    notes: parsed.data.notes?.trim() || null,
  };

  const supabase = await createServerSupabaseClient();
  const id = readString(formData, "id");
  const result = id
    ? await supabase
        .from("expenses")
        .update(payload)
        .eq("id", id)
        .eq("user_id", session.userId)
    : await supabase.from("expenses").insert(payload);

  if (result.error) {
    return { status: "error", message: dbMessage(result.error) };
  }

  refresh();
  return { status: "success", message: "Despesa salva." };
}

export async function deleteRevenueAction(formData: FormData): Promise<void> {
  const session = await requireAuthSession();
  const id = readString(formData, "id");
  const supabase = await createServerSupabaseClient();
  await supabase
    .from("revenues")
    .delete()
    .eq("id", id)
    .eq("user_id", session.userId);
  refresh();
}

export async function deleteExpenseAction(formData: FormData): Promise<void> {
  const session = await requireAuthSession();
  const id = readString(formData, "id");
  const supabase = await createServerSupabaseClient();
  await supabase
    .from("expenses")
    .delete()
    .eq("id", id)
    .eq("user_id", session.userId);
  refresh();
}
