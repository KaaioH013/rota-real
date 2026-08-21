import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AccountPrivacyCard } from "@/features/account/components/account-privacy-card";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { WorkspaceForm } from "@/features/onboarding/components/workspace-form";
import { AppearanceControl } from "@/features/theme/appearance-control";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";
import { FUEL_TYPE_LABELS } from "@/features/vehicles/schemas";
import { cn } from "@/lib/cn";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const workspace = await requireOnboardingComplete();
  const primary = workspace.primaryVehicle;
  const activeCount = workspace.vehicles.length;

  return (
    <AppShell
      title="Conta"
      description="Preferências do perfil e do veículo principal. Gerencie a frota em Veículos."
    >
      <AppearanceControl />

      <Card className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-brand-ink">Veículos</h2>
            <p className="mt-1 text-sm leading-6 text-brand-muted">
              {activeCount} ativo{activeCount === 1 ? "" : "s"}. Só ativos
              entram em novas jornadas.
            </p>
          </div>
          {primary?.is_primary ? <Badge tone="brand">Principal</Badge> : null}
        </div>
        {primary ? (
          <div className="rounded-xl border border-border-strong bg-surface-subtle px-3 py-3 text-sm">
            <p className="font-semibold text-brand-ink">{primary.name}</p>
            <p className="text-text-secondary">
              {primary.model}
              {primary.year ? ` · ${primary.year}` : ""} ·{" "}
              {FUEL_TYPE_LABELS[primary.fuel_type]}
            </p>
            <p className="mt-1 text-text-tertiary">
              Manutenção R${" "}
              {String(primary.maintenance_cost_per_km).replace(".", ",")}/km
            </p>
          </div>
        ) : (
          <p className="text-sm text-brand-muted">Nenhum veículo ativo.</p>
        )}
        <Link
          href="/app/veiculos"
          className={cn(buttonClassName("primary"), "w-full min-h-12")}
        >
          Gerenciar veículos
        </Link>
      </Card>

      <WorkspaceForm
        mode="settings"
        fullName={workspace.profile?.full_name ?? ""}
        timezone={workspace.profile?.timezone ?? "America/Sao_Paulo"}
        platforms={workspace.platforms}
        selectedPlatformIds={workspace.selectedPlatformIds}
        vehicle={workspace.primaryVehicle}
      />

      <AccountPrivacyCard />

      <Card className="space-y-3 border-danger-border/70">
        <h2 className="text-base font-semibold text-brand-ink">Sessão</h2>
        <p className="text-sm leading-6 text-brand-muted">
          Encerrar a sessão neste aparelho. Você poderá entrar de novo com
          e-mail e senha.
        </p>
        <LogoutButton />
      </Card>
    </AppShell>
  );
}
