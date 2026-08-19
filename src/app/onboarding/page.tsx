import { AuthShell } from "@/features/auth/components/auth-shell";
import { WorkspaceForm } from "@/features/onboarding/components/workspace-form";
import { requireOnboardingPending } from "@/features/onboarding/workspace";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const workspace = await requireOnboardingPending();

  return (
    <AuthShell
      title="Configurar sua conta"
      description="Informe seu nome, o veículo principal e os aplicativos que você usa. Ainda não há integração automática com Uber, 99 ou inDrive."
    >
      <WorkspaceForm
        mode="onboarding"
        fullName={workspace.profile?.full_name ?? ""}
        timezone={workspace.profile?.timezone ?? "America/Sao_Paulo"}
        platforms={workspace.platforms}
        selectedPlatformIds={workspace.selectedPlatformIds}
        vehicle={workspace.primaryVehicle}
      />
    </AuthShell>
  );
}
