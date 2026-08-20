import { describe, expect, it } from "vitest";
import {
  archiveOwnedVehicle,
  canStartJourneyWithVehicle,
  createOwnedVehicle,
  historicalVehicleVisible,
  listActiveVehicles,
  setPrimaryVehicle,
  updateOwnedVehicle,
  vehicleRpcGrants,
  type VehicleRecord,
} from "./rules";

function seed(): VehicleRecord[] {
  return [
    {
      id: "v1",
      userId: "a",
      name: "Principal",
      model: "Onix",
      isActive: true,
      isPrimary: true,
    },
  ];
}

describe("CRUD de veículos", () => {
  it("cria veículo próprio e mantém um principal", () => {
    const store = seed();
    const created = createOwnedVehicle(store, {
      actorId: "a",
      id: "v2",
      name: "QA Extra",
      model: "Gol",
    });
    expect(created.ok).toBe(true);
    expect(store).toHaveLength(2);
    expect(store.filter((v) => v.isPrimary)).toHaveLength(1);
    expect(store.find((v) => v.id === "v2")?.isPrimary).toBe(false);
  });

  it("edita apenas veículo próprio ativo", () => {
    const store = seed();
    store.push({
      id: "v-b",
      userId: "b",
      name: "Outro",
      model: "X",
      isActive: true,
      isPrimary: true,
    });
    expect(
      updateOwnedVehicle(store, {
        actorId: "a",
        vehicleId: "v-b",
        name: "Hack",
        model: "Hack",
      }),
    ).toEqual({ ok: false, reason: "vehicle_not_found" });
    expect(
      updateOwnedVehicle(store, {
        actorId: "a",
        vehicleId: "v1",
        name: "Atualizado",
        model: "Onix Plus",
      }).ok,
    ).toBe(true);
    expect(store[0]?.name).toBe("Atualizado");
  });

  it("troca principal de forma atômica sem dois principais", () => {
    const store = seed();
    createOwnedVehicle(store, {
      actorId: "a",
      id: "v2",
      name: "Segundo",
      model: "HB20",
    });
    const result = setPrimaryVehicle(store, {
      actorId: "a",
      vehicleId: "v2",
    });
    expect(result.ok).toBe(true);
    expect(store.filter((v) => v.isPrimary && v.isActive)).toHaveLength(1);
    expect(store.find((v) => v.id === "v2")?.isPrimary).toBe(true);
    expect(store.find((v) => v.id === "v1")?.isPrimary).toBe(false);
  });

  it("impede arquivar o único ativo", () => {
    const store = seed();
    expect(
      archiveOwnedVehicle(store, [], {
        actorId: "a",
        vehicleId: "v1",
      }),
    ).toEqual({ ok: false, reason: "last_active_vehicle" });
  });

  it("impede arquivar veículo com jornada aberta", () => {
    const store = seed();
    createOwnedVehicle(store, {
      actorId: "a",
      id: "v2",
      name: "Segundo",
      model: "HB20",
    });
    expect(
      archiveOwnedVehicle(
        store,
        [{ vehicleId: "v2", endedAt: null }],
        { actorId: "a", vehicleId: "v2" },
      ),
    ).toEqual({ ok: false, reason: "vehicle_has_open_journey" });
  });

  it("arquiva principal só com troca explícita de principal", () => {
    const store = seed();
    createOwnedVehicle(store, {
      actorId: "a",
      id: "v2",
      name: "Segundo",
      model: "HB20",
    });
    expect(
      archiveOwnedVehicle(store, [], {
        actorId: "a",
        vehicleId: "v1",
      }),
    ).toEqual({ ok: false, reason: "archive_primary_requires_replacement" });

    const archived = archiveOwnedVehicle(store, [], {
      actorId: "a",
      vehicleId: "v1",
      newPrimaryId: "v2",
    });
    expect(archived.ok).toBe(true);
    expect(store.find((v) => v.id === "v1")?.isActive).toBe(false);
    expect(store.find((v) => v.id === "v2")?.isPrimary).toBe(true);
    expect(listActiveVehicles(store).map((v) => v.id)).toEqual(["v2"]);
  });

  it("impede iniciar jornada com veículo arquivado ou de outro usuário", () => {
    const store = seed();
    createOwnedVehicle(store, {
      actorId: "a",
      id: "v2",
      name: "Segundo",
      model: "HB20",
    });
    archiveOwnedVehicle(store, [], {
      actorId: "a",
      vehicleId: "v2",
      newPrimaryId: "v1",
    });
    expect(canStartJourneyWithVehicle(store, "v2", "a")).toBe(false);
    expect(canStartJourneyWithVehicle(store, "v1", "a")).toBe(true);
    expect(canStartJourneyWithVehicle(store, "v1", "b")).toBe(false);
  });

  it("mantém veículo arquivado visível no histórico", () => {
    const store = seed();
    createOwnedVehicle(store, {
      actorId: "a",
      id: "v2",
      name: "QA",
      model: "Gol",
    });
    archiveOwnedVehicle(store, [], {
      actorId: "a",
      vehicleId: "v2",
      newPrimaryId: "v1",
    });
    const archived = historicalVehicleVisible(store, "v2");
    expect(archived?.name).toBe("QA");
    expect(archived?.isActive).toBe(false);
  });

  it("grants das RPCs: authenticated sim; public/anon/delete não", () => {
    const grants = vehicleRpcGrants();
    expect(grants.authenticatedExec).toBe(true);
    expect(grants.publicExec).toBe(false);
    expect(grants.anonExec).toBe(false);
    expect(grants.deleteGrant).toBe(false);
  });
});
