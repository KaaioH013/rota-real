import { describe, expect, it } from "vitest";

type ArchiveGrant = {
  publicExec: boolean;
  anonExec: boolean;
  authenticatedExec: boolean;
};

type ArchiveRow = {
  id: string;
  userId: string;
  deletedAt: string | null;
};

/** Espelha grants pós-fase_1k. */
function archiveRpcGrants(): ArchiveGrant {
  return {
    publicExec: false,
    anonExec: false,
    authenticatedExec: true,
  };
}

function archiveOwnedRow(
  store: ArchiveRow[],
  input: { actorId: string | null; id: string; role: "anon" | "authenticated" },
): { ok: boolean; reason?: string } {
  const grants = archiveRpcGrants();
  if (input.role === "anon" && !grants.anonExec) {
    return { ok: false, reason: "execute_denied" };
  }
  if (input.actorId === null) {
    return { ok: false, reason: "not_authenticated" };
  }
  const row = store.find((item) => item.id === input.id);
  if (!row || row.userId !== input.actorId || row.deletedAt) {
    return { ok: false, reason: "archive_failed" };
  }
  row.deletedAt = "2026-08-20T18:00:00.000Z";
  return { ok: true };
}

describe("RPCs archive_revenue / archive_expense", () => {
  it("nega EXECUTE para PUBLIC e anon; permite authenticated", () => {
    const grants = archiveRpcGrants();
    expect(grants.publicExec).toBe(false);
    expect(grants.anonExec).toBe(false);
    expect(grants.authenticatedExec).toBe(true);
  });

  it("só arquiva registro do próprio usuário autenticado", () => {
    const store: ArchiveRow[] = [
      { id: "r1", userId: "a", deletedAt: null },
      { id: "r2", userId: "b", deletedAt: null },
    ];

    expect(
      archiveOwnedRow(store, {
        actorId: "a",
        id: "r1",
        role: "authenticated",
      }).ok,
    ).toBe(true);
    expect(store[0]?.deletedAt).toBeTruthy();

    expect(
      archiveOwnedRow(store, {
        actorId: "a",
        id: "r2",
        role: "authenticated",
      }),
    ).toEqual({ ok: false, reason: "archive_failed" });
    expect(store[1]?.deletedAt).toBeNull();
  });

  it("nega archive sem sessão e para anon", () => {
    const store: ArchiveRow[] = [{ id: "r1", userId: "a", deletedAt: null }];
    expect(
      archiveOwnedRow(store, {
        actorId: null,
        id: "r1",
        role: "authenticated",
      }).reason,
    ).toBe("not_authenticated");
    expect(
      archiveOwnedRow(store, {
        actorId: "a",
        id: "r1",
        role: "anon",
      }).reason,
    ).toBe("execute_denied");
    expect(store[0]?.deletedAt).toBeNull();
  });

  it("não restaura nem rearquiva linha já arquivada", () => {
    const store: ArchiveRow[] = [
      { id: "r1", userId: "a", deletedAt: "2026-08-20T12:00:00.000Z" },
    ];
    expect(
      archiveOwnedRow(store, {
        actorId: "a",
        id: "r1",
        role: "authenticated",
      }).reason,
    ).toBe("archive_failed");
  });
});

type JourneyArchiveStore = {
  journeys: Array<{
    id: string;
    userId: string;
    deletedAt: string | null;
    endedAt: string | null;
  }>;
  revenues: Array<{ id: string; journeyId: string; userId: string; deletedAt: string | null }>;
  expenses: Array<{ id: string; journeyId: string; userId: string; deletedAt: string | null }>;
  pauses: Array<{ id: string; journeyId: string; userId: string; endedAt: string | null }>;
};

/** Espelha archive_journey: soft-delete + cascade + encerra aberta. */
function archiveJourney(
  store: JourneyArchiveStore,
  input: { actorId: string | null; id: string; role: "anon" | "authenticated" },
): { ok: boolean; reason?: string } {
  const grants = archiveRpcGrants();
  if (input.role === "anon" && !grants.anonExec) {
    return { ok: false, reason: "execute_denied" };
  }
  if (input.actorId === null) {
    return { ok: false, reason: "not_authenticated" };
  }
  const journey = store.journeys.find((row) => row.id === input.id);
  if (!journey || journey.userId !== input.actorId || journey.deletedAt) {
    return { ok: false, reason: "archive_failed" };
  }
  const now = "2026-08-26T12:00:00.000Z";
  journey.deletedAt = now;
  journey.endedAt = journey.endedAt ?? now;
  for (const pause of store.pauses) {
    if (pause.journeyId === journey.id && pause.userId === input.actorId && !pause.endedAt) {
      pause.endedAt = now;
    }
  }
  for (const row of store.revenues) {
    if (row.journeyId === journey.id && row.userId === input.actorId && !row.deletedAt) {
      row.deletedAt = now;
    }
  }
  for (const row of store.expenses) {
    if (row.journeyId === journey.id && row.userId === input.actorId && !row.deletedAt) {
      row.deletedAt = now;
    }
  }
  return { ok: true };
}

describe("RPC archive_journey", () => {
  it("arquiva jornada e cascade de receitas, despesas e pausa aberta", () => {
    const store: JourneyArchiveStore = {
      journeys: [
        { id: "j1", userId: "a", deletedAt: null, endedAt: null },
      ],
      revenues: [
        { id: "r1", journeyId: "j1", userId: "a", deletedAt: null },
        { id: "r2", journeyId: "other", userId: "a", deletedAt: null },
      ],
      expenses: [
        { id: "e1", journeyId: "j1", userId: "a", deletedAt: null },
      ],
      pauses: [
        { id: "p1", journeyId: "j1", userId: "a", endedAt: null },
      ],
    };

    expect(
      archiveJourney(store, {
        actorId: "a",
        id: "j1",
        role: "authenticated",
      }).ok,
    ).toBe(true);
    expect(store.journeys[0]?.deletedAt).toBeTruthy();
    expect(store.journeys[0]?.endedAt).toBeTruthy();
    expect(store.revenues[0]?.deletedAt).toBeTruthy();
    expect(store.revenues[1]?.deletedAt).toBeNull();
    expect(store.expenses[0]?.deletedAt).toBeTruthy();
    expect(store.pauses[0]?.endedAt).toBeTruthy();
  });

  it("nega arquivar jornada de outro usuário", () => {
    const store: JourneyArchiveStore = {
      journeys: [{ id: "j1", userId: "b", deletedAt: null, endedAt: "2026-08-26T10:00:00.000Z" }],
      revenues: [],
      expenses: [],
      pauses: [],
    };
    expect(
      archiveJourney(store, {
        actorId: "a",
        id: "j1",
        role: "authenticated",
      }),
    ).toEqual({ ok: false, reason: "archive_failed" });
    expect(store.journeys[0]?.deletedAt).toBeNull();
  });
});
