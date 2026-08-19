import { AppShell } from "@/components/app-shell";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { WorkspaceForm } from "@/features/onboarding/components/workspace-form";
import { requireOnboardingComplete } from "@/features/onboarding/workspace";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const workspace = await requireOnboardingComplete();

  return (
    <AppShell
      title="Conta"
      description="Edite nome, fuso, aplicativos e o veículo principal. Os dados ficam só na sua conta."
    >
      <WorkspaceForm
        mode="settings"
        fullName={workspace.profile?.full_name ?? ""}
        timezone={workspace.profile?.timezone ?? "America/Sao_Paulo"}
        platforms={workspace.platforms}
        selectedPlatformIds={workspace.selectedPlatformIds}
        vehicle={workspace.primaryVehicle}
      />
      <LogoutButton />
    </AppShell>
  );
}
