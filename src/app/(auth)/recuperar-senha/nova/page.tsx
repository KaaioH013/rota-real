import { AuthShell } from "@/features/auth/components/auth-shell";
import { UpdatePasswordForm } from "@/features/auth/components/update-password-form";
import { hasPasswordRecoveryAccess } from "@/features/auth/recovery-access";
import { EmptyState } from "@/components/ui/empty-state";
import { isSupabaseConfigured } from "@/lib/env";

export default async function UpdatePasswordPage() {
  const supabaseReady = isSupabaseConfigured();
  const canUpdate =
    supabaseReady && (await hasPasswordRecoveryAccess());

  return (
    <AuthShell
      title="Nova senha"
      description="Defina uma senha nova depois de abrir o link enviado por e-mail."
    >
      {!supabaseReady ? (
        <EmptyState
          title="Ambiente ainda sem Supabase"
          description="Sem as variáveis públicas, a senha não pode ser alterada no servidor."
        />
      ) : null}
      {supabaseReady && !canUpdate ? (
        <EmptyState
          title="Link de recuperação necessário"
          description="Abra o e-mail de redefinição de senha e use o botão Redefinir senha. Depois disso esta tela libera a troca."
        />
      ) : null}
      {canUpdate ? <UpdatePasswordForm /> : null}
    </AuthShell>
  );
}
