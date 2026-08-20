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
