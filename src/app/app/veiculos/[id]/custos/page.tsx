import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { AppShell } from "@/components/app-shell";
import { buttonClassName } from "@/components/ui/button";
import { CostConfigForm } from "@/features/vehicles/components/cost-config-form";
import { loadVehicleCostConfig } from "@/features/vehicles/cost-queries";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";
import { loadVehicleById } from "@/features/vehicles/queries";
import { cn } from "@/lib/cn";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function VehicleCostConfigPage({
  params,
  searchParams,
}: PageProps) {
  await requireOnboardingComplete();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) {
    notFound();
  }
  const vehicle = await loadVehicleById(id);
  if (!vehicle || !vehicle.is_active) {
    notFound();
  }
  const { config, items } = await loadVehicleCostConfig(id);
  const query = await searchParams;
  const saved = query.ok === "1";

  return (
    <AppShell
      title="Custos estimados"
      description={`${vehicle.name} · reservas por km (manutenção, depreciação e seguro). Não é custo real de caixa.`}
    >
      <Link
        href={`/app/veiculos/${vehicle.id}`}
        className={cn(buttonClassName("secondary"), "w-full min-h-12")}
      >
        Voltar ao veículo
      </Link>
      <CostConfigForm
        vehicle={vehicle}
        config={config}
        items={items}
        saved={saved}
      />
    </AppShell>
  );
}
