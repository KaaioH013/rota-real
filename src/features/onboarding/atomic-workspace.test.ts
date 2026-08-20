import { describe, expect, it } from "vitest";

type WorkspaceStore = {
  profiles: Array<{ id: string; fullName: string; timezone: string }>;
  platforms: string[];
  userPlatforms: Array<{ userId: string; platformId: string; active: boolean }>;
  vehicles: Array<{
    id: string;
    userId: string;
    name: string;
    primary: boolean;
  }>;
};

function saveWorkspaceAtomic(
  store: WorkspaceStore,
  input: {
    userId: string | null;
    fullName: string;
    timezone: string;
    platformIds: string[];
    vehicleName: string;
    failAfterProfile?: boolean;
  },
): { ok: true } | { ok: false; error: string } {
  const snapshot = {
    profiles: store.profiles.map((row) => ({ ...row })),
    userPlatforms: store.userPlatforms.map((row) => ({ ...row })),
    vehicles: store.vehicles.map((row) => ({ ...row })),
  };

  try {
    if (!input.userId) {
      throw new Error("not_authenticated");
    }
    if (!input.fullName.trim()) {
      throw new Error("full_name_required");
    }
    if (input.platformIds.length < 1) {
      throw new Error("platforms_required");
    }
    for (const platformId of input.platformIds) {
      if (!store.platforms.includes(platformId)) {
        throw new Error("platform_invalid");
      }
    }

    const existing = store.profiles.find((row) => row.id === input.userId);
    if (existing) {
      existing.fullName = input.fullName;
      existing.timezone = input.timezone;
    } else {
      store.profiles.push({
        id: input.userId,
        fullName: input.fullName,
        timezone: input.timezone,
      });
    }

    if (input.failAfterProfile) {
      throw new Error("vehicle_failed");
    }

    for (const row of store.userPlatforms.filter((item) => item.userId === input.userId)) {
      row.active = input.platformIds.includes(row.platformId);
    }
    for (const platformId of input.platformIds) {
      const known = store.userPlatforms.find(
        (row) => row.userId === input.userId && row.platformId === platformId,
      );
      if (known) {
        known.active = true;
      } else {
        store.userPlatforms.push({
          userId: input.userId,
          platformId,
          active: true,
        });
      }
    }

    const vehicle = store.vehicles.find(
      (row) => row.userId === input.userId && row.primary,
    );
    if (vehicle) {
      vehicle.name = input.vehicleName;
    } else {
      store.vehicles.push({
        id: `v-${store.vehicles.length + 1}`,
        userId: input.userId,
        name: input.vehicleName,
        primary: true,
      });
    }

    return { ok: true };
  } catch (error) {
    store.profiles.splice(0, store.profiles.length, ...snapshot.profiles);
    store.userPlatforms.splice(
      0,
      store.userPlatforms.length,
      ...snapshot.userPlatforms,
    );
    store.vehicles.splice(0, store.vehicles.length, ...snapshot.vehicles);
    return {
      ok: false,
      error: error instanceof Error ? error.message : "unknown",
    };
  }
}

describe("onboarding atômico", () => {
  it("grava perfil, plataformas e veículo juntos", () => {
    const store: WorkspaceStore = {
      profiles: [],
      platforms: ["uber", "99"],
      userPlatforms: [],
      vehicles: [],
    };

    const result = saveWorkspaceAtomic(store, {
      userId: "u1",
      fullName: "Motorista Alfa",
      timezone: "America/Sao_Paulo",
      platformIds: ["uber", "99"],
      vehicleName: "Onix",
    });

    expect(result).toEqual({ ok: true });
    expect(store.profiles).toHaveLength(1);
    expect(store.userPlatforms.filter((row) => row.active)).toHaveLength(2);
    expect(store.vehicles).toHaveLength(1);
  });

  it("não deixa estado parcial se falhar após o perfil", () => {
    const store: WorkspaceStore = {
      profiles: [],
      platforms: ["uber"],
      userPlatforms: [],
      vehicles: [],
    };

    const result = saveWorkspaceAtomic(store, {
      userId: "u1",
      fullName: "Motorista Alfa",
      timezone: "America/Sao_Paulo",
      platformIds: ["uber"],
      vehicleName: "Onix",
      failAfterProfile: true,
    });

    expect(result).toEqual({ ok: false, error: "vehicle_failed" });
    expect(store.profiles).toHaveLength(0);
    expect(store.userPlatforms).toHaveLength(0);
    expect(store.vehicles).toHaveLength(0);
  });

  it("rejeita plataforma inválida sem gravar", () => {
    const store: WorkspaceStore = {
      profiles: [],
      platforms: ["uber"],
      userPlatforms: [],
      vehicles: [],
    };

    const result = saveWorkspaceAtomic(store, {
      userId: "u1",
      fullName: "Motorista Alfa",
      timezone: "America/Sao_Paulo",
      platformIds: ["ghost"],
      vehicleName: "Onix",
    });

    expect(result).toEqual({ ok: false, error: "platform_invalid" });
    expect(store.profiles).toHaveLength(0);
  });
});
