import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { WorkspaceForm } from "@/features/onboarding/components/workspace-form";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const workspace = await requireOnboardingComplete();

  return (
    <AppShell
      title="Conta"
      description="Preferências do perfil e do veículo. Os dados ficam só na sua conta."
    >
      <WorkspaceForm
        mode="settings"
        fullName={workspace.profile?.full_name ?? ""}
        timezone={workspace.profile?.timezone ?? "America/Sao_Paulo"}
        platforms={workspace.platforms}
        selectedPlatformIds={workspace.selectedPlatformIds}
        vehicle={workspace.primaryVehicle}
      />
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
