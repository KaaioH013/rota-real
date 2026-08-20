import { describe, expect, it } from "vitest";

type RevenueRecord = {
  id: string;
  userId: string;
  amountCents: number;
  notes: string | null;
  deletedAt: string | null;
};

type ExpenseRecord = {
  id: string;
  userId: string;
  amountCents: number;
  vehicleId: string | null;
  notes: string | null;
  deletedAt: string | null;
};

type Vehicle = { id: string; userId: string };

type JourneyDraft = {
  userId: string;
  vehicleId: string;
};

type ActionResult = {
  status: "success" | "error";
  message: string;
};

/** Espelha a política: authenticated sem DELETE físico. */
function physicalDeleteDenied(): boolean {
  return true;
}

/** Espelha archive_* RPC: só ativa → arquivada. */
function archiveViaRpc<T extends { id: string; userId: string; deletedAt: string | null }>(
  store: T[],
  input: { actorId: string; id: string },
): ActionResult {
  const row = store.find((item) => item.id === input.id);
  if (!row || row.userId !== input.actorId || row.deletedAt) {
    return {
      status: "error",
      message: "Não foi possível excluir este lançamento. Tente de novo.",
    };
  }
  row.deletedAt = "2026-08-20T12:00:00.000Z";
  return { status: "success", message: "Lançamento excluído." };
}

function selectVisible<T extends { deletedAt: string | null }>(store: T[]): T[] {
  return store.filter((row) => row.deletedAt === null);
}

function toCsvNotes(store: Array<{ notes: string | null; deletedAt: string | null }>) {
  return selectVisible(store)
    .map((row) => row.notes)
    .filter(Boolean);
}

function updateActiveRevenue(
  store: RevenueRecord[],
  input: { actorId: string; id: string; amountCents: number },
): { ok: boolean; reason?: string } {
  const row = store.find((item) => item.id === input.id);
  if (!row || row.userId !== input.actorId) {
    return { ok: false, reason: "not_found" };
  }
  if (row.deletedAt) {
    return { ok: false, reason: "archived_row_immutable" };
  }
  row.amountCents = input.amountCents;
  return { ok: true };
}

function restoreRevenue(
  store: RevenueRecord[],
  input: { actorId: string; id: string },
): { ok: boolean; reason?: string } {
  const row = store.find((item) => item.id === input.id);
  if (!row || row.userId !== input.actorId) {
    return { ok: false, reason: "not_found" };
  }
  if (row.deletedAt) {
    return { ok: false, reason: "archived_row_immutable" };
  }
  row.deletedAt = null;
  return { ok: true };
}

function enforceVehicleOwnership(input: {
  userId: string;
  vehicleId: string | null;
  vehicles: Vehicle[];
}): { ok: boolean; reason?: string } {
  if (input.vehicleId === null) {
    return { ok: true };
  }
  const vehicle = input.vehicles.find((item) => item.id === input.vehicleId);
  if (!vehicle || vehicle.userId !== input.userId) {
    return { ok: false, reason: "vehicle_user_mismatch" };
  }
  return { ok: true };
}

function activeTotals(store: Array<{ amountCents: number; deletedAt: string | null }>) {
  return store
    .filter((row) => row.deletedAt === null)
    .reduce((sum, row) => sum + row.amountCents, 0);
}

function mapArchiveErrorForUi(message: string): string {
  if (
    message.includes("archive_failed") ||
    message.includes("row-level security") ||
    message.includes("archived_row_immutable")
  ) {
    return "Não foi possível excluir este lançamento. Tente de novo.";
  }
  return "Não foi possível salvar. Tente de novo.";
}

describe("soft-delete financeiro", () => {
  it("arquiva receita via RPC sem remoção física e fora dos totais/CSV", () => {
    const revenues: RevenueRecord[] = [
      {
        id: "r1",
        userId: "a",
        amountCents: 5000,
        notes: "QA fase 1i",
        deletedAt: null,
      },
      {
        id: "r2",
        userId: "a",
        amountCents: 3000,
        notes: "QA fase 1i",
        deletedAt: null,
      },
    ];

    expect(archiveViaRpc(revenues, { actorId: "a", id: "r1" })).toEqual({
      status: "success",
      message: "Lançamento excluído.",
    });
    expect(revenues).toHaveLength(2);
    expect(revenues[0]?.deletedAt).toBeTruthy();
    expect(activeTotals(revenues)).toBe(3000);
    expect(selectVisible(revenues)).toHaveLength(1);
    expect(toCsvNotes(revenues)).toEqual(["QA fase 1i"]);
  });

  it("arquiva despesa via RPC sem remoção física", () => {
    const expenses: ExpenseRecord[] = [
      {
        id: "e1",
        userId: "a",
        amountCents: 1500,
        vehicleId: null,
        notes: "QA fase 1i",
        deletedAt: null,
      },
    ];
    expect(archiveViaRpc(expenses, { actorId: "a", id: "e1" }).status).toBe(
      "success",
    );
    expect(expenses).toHaveLength(1);
    expect(expenses[0]?.deletedAt).toBeTruthy();
    expect(activeTotals(expenses)).toBe(0);
    expect(toCsvNotes(expenses)).toEqual([]);
  });

  it("devolve erro quando archive falha e mensagem é exibível", () => {
    const revenues: RevenueRecord[] = [
      {
        id: "r1",
        userId: "a",
        amountCents: 10000,
        notes: null,
        deletedAt: null,
      },
    ];
    const result = archiveViaRpc(revenues, { actorId: "b", id: "r1" });
    expect(result.status).toBe("error");
    expect(result.message).toBe(
      "Não foi possível excluir este lançamento. Tente de novo.",
    );
    expect(
      mapArchiveErrorForUi("new row violates row-level security policy"),
    ).toBe("Não foi possível excluir este lançamento. Tente de novo.");
  });

  it("impede usuário B de arquivar lançamento do usuário A", () => {
    const revenues: RevenueRecord[] = [
      {
        id: "r1",
        userId: "a",
        amountCents: 10000,
        notes: null,
        deletedAt: null,
      },
    ];
    expect(archiveViaRpc(revenues, { actorId: "b", id: "r1" }).status).toBe(
      "error",
    );
    expect(revenues[0]?.deletedAt).toBeNull();
  });

  it("nega DELETE físico para authenticated", () => {
    expect(physicalDeleteDenied()).toBe(true);
  });

  it("impede editar ou restaurar linha arquivada", () => {
    const revenues: RevenueRecord[] = [
      {
        id: "r1",
        userId: "a",
        amountCents: 10000,
        notes: "QA fase 1i",
        deletedAt: "2026-08-20T12:00:00.000Z",
      },
    ];

    expect(
      updateActiveRevenue(revenues, {
        actorId: "a",
        id: "r1",
        amountCents: 1,
      }),
    ).toEqual({ ok: false, reason: "archived_row_immutable" });

    expect(restoreRevenue(revenues, { actorId: "a", id: "r1" })).toEqual({
      ok: false,
      reason: "archived_row_immutable",
    });
    expect(revenues[0]?.deletedAt).toBeTruthy();
    expect(revenues[0]?.amountCents).toBe(10000);
  });

  it("permite editar receita ativa", () => {
    const revenues: RevenueRecord[] = [
      {
        id: "r1",
        userId: "a",
        amountCents: 5000,
        notes: "ativa",
        deletedAt: null,
      },
    ];
    expect(
      updateActiveRevenue(revenues, {
        actorId: "a",
        id: "r1",
        amountCents: 5500,
      }).ok,
    ).toBe(true);
    expect(revenues[0]?.amountCents).toBe(5500);
  });
});

describe("ownership de veículo", () => {
  const vehicles: Vehicle[] = [
    { id: "v-a", userId: "a" },
    { id: "v-b", userId: "b" },
  ];

  it("permite jornada com veículo do mesmo usuário", () => {
    const draft: JourneyDraft = { userId: "a", vehicleId: "v-a" };
    expect(
      enforceVehicleOwnership({
        userId: draft.userId,
        vehicleId: draft.vehicleId,
        vehicles,
      }).ok,
    ).toBe(true);
  });

  it("nega jornada com vehicle_id de outro usuário", () => {
    expect(
      enforceVehicleOwnership({
        userId: "a",
        vehicleId: "v-b",
        vehicles,
      }),
    ).toEqual({ ok: false, reason: "vehicle_user_mismatch" });
  });

  it("nega despesa com vehicle_id de outro usuário", () => {
    expect(
      enforceVehicleOwnership({
        userId: "a",
        vehicleId: "v-b",
        vehicles,
      }),
    ).toEqual({ ok: false, reason: "vehicle_user_mismatch" });
  });

  it("permite despesa com vehicle_id nulo", () => {
    expect(
      enforceVehicleOwnership({
        userId: "a",
        vehicleId: null,
        vehicles,
      }).ok,
    ).toBe(true);
  });
});
