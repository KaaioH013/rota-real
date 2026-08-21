import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBanner } from "@/components/ui/status-banner";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";
import {
  ArchiveVehicleForm,
  SetPrimaryButton,
} from "@/features/vehicles/components/vehicle-actions";
import { loadUserVehicles } from "@/features/vehicles/queries";
import { FUEL_TYPE_LABELS } from "@/features/vehicles/schemas";
import { cn } from "@/lib/cn";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readFlash(
  searchParams: Record<string, string | string[] | undefined>,
): string | null {
  const raw = searchParams.ok;
  if (raw === "created") return "Veículo adicionado.";
  if (raw === "updated") return "Veículo atualizado.";
  if (raw === "primary") return "Veículo principal atualizado.";
  if (raw === "archived") return "Veículo arquivado.";
  return null;
}

export default async function VehiclesPage({ searchParams }: PageProps) {
  await requireOnboardingComplete();
  const params = await searchParams;
  const flash = readFlash(params);
  const vehicles = await loadUserVehicles();
  const active = vehicles.filter((item) => item.is_active);
  const archived = vehicles.filter((item) => !item.is_active);

  return (
    <AppShell
      title="Veículos"
      description="Cadastre mais de um veículo. Só os ativos entram em novas jornadas."
    >
      <Link
        href="/conta"
        className={cn(buttonClassName("secondary"), "w-full min-h-12")}
      >
        Voltar para Conta
      </Link>

      {flash ? <StatusBanner tone="success">{flash}</StatusBanner> : null}

      <Link
        href="/app/veiculos/novo"
        className={cn(buttonClassName("primary"), "w-full min-h-12")}
      >
        Adicionar veículo
      </Link>

      {active.length === 0 ? (
        <EmptyState
          title="Nenhum veículo ativo"
          description="Adicione um veículo para iniciar jornadas."
        />
      ) : (
        <div className="space-y-3">
          {active.map((vehicle) => {
            const replacements = active.filter((item) => item.id !== vehicle.id);
            return (
              <Card key={vehicle.id} className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-base font-semibold text-brand-ink">
                      {vehicle.name}
                    </p>
                    <p className="text-sm text-text-secondary">
                      {vehicle.model}
                      {vehicle.year ? ` · ${vehicle.year}` : ""}
                      {" · "}
                      {FUEL_TYPE_LABELS[vehicle.fuel_type]}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {vehicle.is_primary ? (
                      <Badge tone="brand">Principal</Badge>
                    ) : null}
                    <Badge tone="success">Ativo</Badge>
                  </div>
                </div>
                <p className="text-sm text-text-secondary">
                  Manutenção estimada: R${" "}
                  {String(vehicle.maintenance_cost_per_km).replace(".", ",")}
                  /km
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Link
                    href={`/app/veiculos/${vehicle.id}`}
                    className={cn(buttonClassName("secondary"), "w-full min-h-12")}
                  >
                    Editar
                  </Link>
                  <Link
                    href={`/app/veiculos/${vehicle.id}/custos`}
                    className={cn(buttonClassName("secondary"), "w-full min-h-12")}
                  >
                    Custos estimados
                  </Link>
                  {!vehicle.is_primary ? (
                    <SetPrimaryButton vehicleId={vehicle.id} />
                  ) : (
                    <p className="flex min-h-12 items-center text-sm text-text-tertiary sm:col-span-2">
                      Já é o principal
                    </p>
                  )}
                </div>
                {replacements.length > 0 ? (
                  <ArchiveVehicleForm
                    vehicle={vehicle}
                    replacements={replacements}
                  />
                ) : (
                  <p className="text-xs leading-5 text-text-tertiary">
                    Não é possível arquivar o único veículo ativo.
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {archived.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-brand-ink">Arquivados</h2>
          {archived.map((vehicle) => (
            <Card key={vehicle.id} className="space-y-1 opacity-90">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium text-brand-ink">{vehicle.name}</p>
                <Badge tone="neutral">Arquivado</Badge>
              </div>
              <p className="text-sm text-text-secondary">
                {vehicle.model}
                {vehicle.year ? ` · ${vehicle.year}` : ""} · aparece só no
                histórico
              </p>
            </Card>
          ))}
        </section>
      ) : null}
    </AppShell>
  );
}
