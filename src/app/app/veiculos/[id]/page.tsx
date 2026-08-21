import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { buttonClassName } from "@/components/ui/button";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";
import { VehicleForm } from "@/features/vehicles/components/vehicle-form";
import { loadVehicleById } from "@/features/vehicles/queries";
import { cn } from "@/lib/cn";
import { z } from "zod";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditVehiclePage({ params }: PageProps) {
  await requireOnboardingComplete();
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) {
    notFound();
  }
  const vehicle = await loadVehicleById(id);
  if (!vehicle || !vehicle.is_active) {
    notFound();
  }

  return (
    <AppShell
      title="Editar veículo"
      description={`${vehicle.name} · alterações valem para novas jornadas e manutenção estimada.`}
    >
      <Link
        href="/app/veiculos"
        className={cn(buttonClassName("secondary"), "w-full min-h-12")}
      >
        Voltar
      </Link>
      <Link
        href={`/app/veiculos/${vehicle.id}/custos`}
        className={cn(buttonClassName("secondary"), "w-full min-h-12")}
      >
        Custos estimados
      </Link>
      <VehicleForm mode="edit" vehicle={vehicle} />
    </AppShell>
  );
}
