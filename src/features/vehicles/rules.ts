/**
 * Regras de domínio de veículos (espelho das RPCs / triggers).
 * Fonte de verdade no Postgres; esta camada serve UI e testes.
 */

export type VehicleRecord = {
  id: string;
  userId: string;
  name: string;
  model: string;
  isActive: boolean;
  isPrimary: boolean;
};

export type OpenJourneyRef = {
  vehicleId: string;
  endedAt: string | null;
};

export type VehicleActionResult =
  | { ok: true; vehicles: VehicleRecord[] }
  | { ok: false; reason: string };

function assertOnePrimary(vehicles: VehicleRecord[]): boolean {
  const primaries = vehicles.filter((v) => v.isPrimary && v.isActive);
  return primaries.length <= 1;
}

export function listActiveVehicles(vehicles: VehicleRecord[]): VehicleRecord[] {
  return vehicles.filter((v) => v.isActive);
}

export function canStartJourneyWithVehicle(
  vehicles: VehicleRecord[],
  vehicleId: string,
  actorId: string,
): boolean {
  const vehicle = vehicles.find((item) => item.id === vehicleId);
  return Boolean(
    vehicle &&
      vehicle.userId === actorId &&
      vehicle.isActive,
  );
}

export function createOwnedVehicle(
  store: VehicleRecord[],
  input: {
    actorId: string;
    id: string;
    name: string;
    model: string;
    makePrimary?: boolean;
  },
): VehicleActionResult {
  const hasActive = store.some(
    (item) => item.userId === input.actorId && item.isActive,
  );
  const row: VehicleRecord = {
    id: input.id,
    userId: input.actorId,
    name: input.name,
    model: input.model,
    isActive: true,
    isPrimary: !hasActive,
  };
  store.push(row);
  if (input.makePrimary && hasActive) {
    return setPrimaryVehicle(store, {
      actorId: input.actorId,
      vehicleId: input.id,
    });
  }
  if (!assertOnePrimary(store.filter((v) => v.userId === input.actorId))) {
    return { ok: false, reason: "two_primaries" };
  }
  return { ok: true, vehicles: store.filter((v) => v.userId === input.actorId) };
}

export function updateOwnedVehicle(
  store: VehicleRecord[],
  input: {
    actorId: string;
    vehicleId: string;
    name: string;
    model: string;
  },
): VehicleActionResult {
  const row = store.find((item) => item.id === input.vehicleId);
  if (!row || row.userId !== input.actorId || !row.isActive) {
    return { ok: false, reason: "vehicle_not_found" };
  }
  row.name = input.name;
  row.model = input.model;
  return { ok: true, vehicles: store.filter((v) => v.userId === input.actorId) };
}

export function setPrimaryVehicle(
  store: VehicleRecord[],
  input: { actorId: string; vehicleId: string },
): VehicleActionResult {
  const target = store.find((item) => item.id === input.vehicleId);
  if (!target || target.userId !== input.actorId || !target.isActive) {
    return { ok: false, reason: "vehicle_not_found" };
  }
  for (const item of store) {
    if (item.userId === input.actorId && item.isPrimary) {
      item.isPrimary = false;
    }
  }
  target.isPrimary = true;
  if (!assertOnePrimary(store.filter((v) => v.userId === input.actorId))) {
    return { ok: false, reason: "two_primaries" };
  }
  return { ok: true, vehicles: store.filter((v) => v.userId === input.actorId) };
}

export function archiveOwnedVehicle(
  store: VehicleRecord[],
  openJourneys: OpenJourneyRef[],
  input: {
    actorId: string;
    vehicleId: string;
    newPrimaryId?: string | null;
  },
): VehicleActionResult {
  const target = store.find((item) => item.id === input.vehicleId);
  if (!target || target.userId !== input.actorId || !target.isActive) {
    return { ok: false, reason: "vehicle_not_found" };
  }

  const activeCount = store.filter(
    (item) => item.userId === input.actorId && item.isActive,
  ).length;
  if (activeCount <= 1) {
    return { ok: false, reason: "last_active_vehicle" };
  }

  if (
    openJourneys.some(
      (journey) =>
        journey.vehicleId === input.vehicleId && journey.endedAt === null,
    )
  ) {
    return { ok: false, reason: "vehicle_has_open_journey" };
  }

  if (target.isPrimary) {
    if (!input.newPrimaryId || input.newPrimaryId === input.vehicleId) {
      return { ok: false, reason: "archive_primary_requires_replacement" };
    }
    const replacement = setPrimaryVehicle(store, {
      actorId: input.actorId,
      vehicleId: input.newPrimaryId,
    });
    if (!replacement.ok) {
      return { ok: false, reason: "replacement_invalid" };
    }
  }

  target.isActive = false;
  target.isPrimary = false;

  if (!assertOnePrimary(store.filter((v) => v.userId === input.actorId))) {
    return { ok: false, reason: "two_primaries" };
  }

  return { ok: true, vehicles: store.filter((v) => v.userId === input.actorId) };
}

export function historicalVehicleVisible(
  vehicles: VehicleRecord[],
  journeyVehicleId: string,
): VehicleRecord | null {
  return vehicles.find((item) => item.id === journeyVehicleId) ?? null;
}

export function vehicleRpcGrants() {
  return {
    publicExec: false,
    anonExec: false,
    authenticatedExec: true,
    deleteGrant: false,
  };
}
