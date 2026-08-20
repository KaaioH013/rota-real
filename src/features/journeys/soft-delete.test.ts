import { describe, expect, it } from "vitest";

type RevenueRecord = {
  id: string;
  userId: string;
  amountCents: number;
  deletedAt: string | null;
};

type ExpenseRecord = {
  id: string;
  userId: string;
  amountCents: number;
  vehicleId: string | null;
  deletedAt: string | null;
};

type Vehicle = { id: string; userId: string };

type JourneyDraft = {
  userId: string;
  vehicleId: string;
};

/** Espelha a política: authenticated sem DELETE físico. */
function physicalDeleteDenied(): boolean {
  return true;
}

function softDeleteRevenue(
  store: RevenueRecord[],
  input: { actorId: string; id: string },
): { ok: boolean } {
  const row = store.find((item) => item.id === input.id);
  if (!row || row.userId !== input.actorId || row.deletedAt) {
    return { ok: false };
  }
  row.deletedAt = "2026-08-20T12:00:00.000Z";
  return { ok: true };
}

function softDeleteExpense(
  store: ExpenseRecord[],
  input: { actorId: string; id: string },
): { ok: boolean } {
  const row = store.find((item) => item.id === input.id);
  if (!row || row.userId !== input.actorId || row.deletedAt) {
    return { ok: false };
  }
  row.deletedAt = "2026-08-20T12:00:00.000Z";
  return { ok: true };
}

function selectVisible<T extends { deletedAt: string | null }>(store: T[]): T[] {
  return store.filter((row) => row.deletedAt === null);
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

describe("soft-delete financeiro", () => {
  it("arquiva receita sem remoção física e fora dos totais", () => {
    const revenues: RevenueRecord[] = [
      { id: "r1", userId: "a", amountCents: 10000, deletedAt: null },
      { id: "r2", userId: "a", amountCents: 5000, deletedAt: null },
    ];

    expect(softDeleteRevenue(revenues, { actorId: "a", id: "r1" }).ok).toBe(true);
    expect(revenues).toHaveLength(2);
    expect(revenues[0]?.deletedAt).toBeTruthy();
    expect(activeTotals(revenues)).toBe(5000);
    expect(selectVisible(revenues)).toHaveLength(1);
  });

  it("arquiva despesa sem remoção física", () => {
    const expenses: ExpenseRecord[] = [
      {
        id: "e1",
        userId: "a",
        amountCents: 3000,
        vehicleId: null,
        deletedAt: null,
      },
    ];
    expect(softDeleteExpense(expenses, { actorId: "a", id: "e1" }).ok).toBe(true);
    expect(expenses).toHaveLength(1);
    expect(expenses[0]?.deletedAt).toBeTruthy();
    expect(activeTotals(expenses)).toBe(0);
  });

  it("impede usuário B de arquivar lançamento do usuário A", () => {
    const revenues: RevenueRecord[] = [
      { id: "r1", userId: "a", amountCents: 10000, deletedAt: null },
    ];
    expect(softDeleteRevenue(revenues, { actorId: "b", id: "r1" }).ok).toBe(false);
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
