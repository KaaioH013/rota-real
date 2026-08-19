import { describe, expect, it } from "vitest";
import { mapStartJourneyRpcError } from "./ownership";

const UBER = "11111111-1111-4111-8111-111111111111";
const N99 = "22222222-2222-4222-8222-222222222222";

type JourneyRecord = {
  id: string;
  userId: string;
  vehicleId: string;
  startedAt: string;
  endedAt: string | null;
};

type Store = {
  vehicles: Array<{ id: string; userId: string; active: boolean }>;
  platforms: Array<{ id: string; active: boolean }>;
  journeys: JourneyRecord[];
  links: Array<{ journeyId: string; platformId: string }>;
};

function startJourneyAtomic(
  store: Store,
  input: {
    userId: string | null;
    vehicleId: string;
    platformIds: string[];
    startedAt: string;
    failAfterJourney?: boolean;
  },
): { ok: true; journeyId: string } | { ok: false; error: string } {
  const snapshot = {
    journeys: store.journeys.map((row) => ({ ...row })),
    links: store.links.map((row) => ({ ...row })),
  };

  try {
    if (!input.userId) {
      throw new Error("not_authenticated");
    }
    if (input.platformIds.length < 1) {
      throw new Error("platforms_required");
    }
    const unique = [...new Set(input.platformIds)];
    const vehicle = store.vehicles.find(
      (row) => row.id === input.vehicleId && row.userId === input.userId && row.active,
    );
    if (!vehicle) {
      throw new Error("vehicle_not_owned");
    }
    const active = unique.filter((id) =>
      store.platforms.some((platform) => platform.id === id && platform.active),
    );
    if (active.length !== unique.length) {
      throw new Error("platform_invalid");
    }
    if (store.journeys.some((row) => row.userId === input.userId && row.endedAt === null)) {
      throw new Error("open_journey_exists");
    }

    const journeyId = `journey-${store.journeys.length + 1}`;
    store.journeys.push({
      id: journeyId,
      userId: input.userId,
      vehicleId: input.vehicleId,
      startedAt: input.startedAt,
      endedAt: null,
    });
    if (input.failAfterJourney) {
      throw new Error("link_failed");
    }
    for (const platformId of unique) {
      store.links.push({ journeyId, platformId });
    }
    return { ok: true, journeyId };
  } catch (error) {
    store.journeys = snapshot.journeys;
    store.links = snapshot.links;
    return { ok: false, error: error instanceof Error ? error.message : "unknown" };
  }
}

describe("criação atômica de jornada", () => {
  const baseStore = (): Store => ({
    vehicles: [{ id: "v-a", userId: "user-a", active: true }],
    platforms: [
      { id: UBER, active: true },
      { id: N99, active: true },
    ],
    journeys: [],
    links: [],
  });

  it("cria jornada Uber + 99 com sucesso", () => {
    const store = baseStore();
    const result = startJourneyAtomic(store, {
      userId: "user-a",
      vehicleId: "v-a",
      platformIds: [UBER, N99],
      startedAt: "2026-08-19T12:00:00.000Z",
    });
    expect(result).toEqual({ ok: true, journeyId: "journey-1" });
    expect(store.journeys).toHaveLength(1);
    expect(store.links.map((row) => row.platformId).sort()).toEqual([UBER, N99]);
  });

  it("rejeita plataforma inválida", () => {
    const store = baseStore();
    const result = startJourneyAtomic(store, {
      userId: "user-a",
      vehicleId: "v-a",
      platformIds: [UBER, "00000000-0000-4000-8000-000000000000"],
      startedAt: "2026-08-19T12:00:00.000Z",
    });
    expect(result).toEqual({ ok: false, error: "platform_invalid" });
    expect(store.journeys).toHaveLength(0);
  });

  it("rejeita lista vazia", () => {
    const store = baseStore();
    const result = startJourneyAtomic(store, {
      userId: "user-a",
      vehicleId: "v-a",
      platformIds: [],
      startedAt: "2026-08-19T12:00:00.000Z",
    });
    expect(result).toEqual({ ok: false, error: "platforms_required" });
  });

  it("rejeita veículo de outro usuário", () => {
    const store = baseStore();
    const result = startJourneyAtomic(store, {
      userId: "user-b",
      vehicleId: "v-a",
      platformIds: [UBER],
      startedAt: "2026-08-19T12:00:00.000Z",
    });
    expect(result).toEqual({ ok: false, error: "vehicle_not_owned" });
    expect(store.journeys).toHaveLength(0);
  });

  it("impede segunda jornada aberta", () => {
    const store = baseStore();
    startJourneyAtomic(store, {
      userId: "user-a",
      vehicleId: "v-a",
      platformIds: [UBER],
      startedAt: "2026-08-19T12:00:00.000Z",
    });
    const second = startJourneyAtomic(store, {
      userId: "user-a",
      vehicleId: "v-a",
      platformIds: [N99],
      startedAt: "2026-08-19T13:00:00.000Z",
    });
    expect(second).toEqual({ ok: false, error: "open_journey_exists" });
    expect(store.journeys).toHaveLength(1);
  });

  it("não deixa jornada fantasma se o vínculo falhar", () => {
    const store = baseStore();
    const result = startJourneyAtomic(store, {
      userId: "user-a",
      vehicleId: "v-a",
      platformIds: [UBER, N99],
      startedAt: "2026-08-19T12:00:00.000Z",
      failAfterJourney: true,
    });
    expect(result.ok).toBe(false);
    expect(store.journeys).toHaveLength(0);
    expect(store.links).toHaveLength(0);
  });
});

describe("erros da RPC", () => {
  it("traduz códigos para mensagens de campo", () => {
    expect(mapStartJourneyRpcError("platform_invalid").fieldErrors?.platformIds).toBe(
      "Selecione apenas aplicativos válidos.",
    );
    expect(mapStartJourneyRpcError("vehicle_not_owned").fieldErrors?.vehicleId).toMatch(
      /não pertence/,
    );
    expect(mapStartJourneyRpcError("open_journey_exists").message).toMatch(/Encerre/);
    expect(mapStartJourneyRpcError("platforms_required").fieldErrors?.platformIds).toBeDefined();
  });
});
