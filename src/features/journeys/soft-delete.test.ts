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
  deletedAt: string | null;
};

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
  });

  it("arquiva despesa sem remoção física", () => {
    const expenses: ExpenseRecord[] = [
      { id: "e1", userId: "a", amountCents: 3000, deletedAt: null },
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
});
