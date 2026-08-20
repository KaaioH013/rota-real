import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { buttonClassName } from "@/components/ui/button";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";
import { VehicleForm } from "@/features/vehicles/components/vehicle-form";
import { cn } from "@/lib/cn";

export const dynamic = "force-dynamic";

export default async function NewVehiclePage() {
  await requireOnboardingComplete();

  return (
    <AppShell
      title="Novo veículo"
      description="Cadastro rápido para usar em jornadas. Sem placa obrigatória no MVP."
    >
      <Link
        href="/app/veiculos"
        className={cn(buttonClassName("secondary"), "w-full min-h-12")}
      >
        Voltar
      </Link>
      <VehicleForm mode="create" />
    </AppShell>
  );
}
