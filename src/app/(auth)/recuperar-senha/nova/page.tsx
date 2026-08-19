import { AuthShell } from "@/features/auth/components/auth-shell";
import { UpdatePasswordForm } from "@/features/auth/components/update-password-form";
import { EmptyState } from "@/components/ui/empty-state";
import { isSupabaseConfigured } from "@/lib/env";

export default function UpdatePasswordPage() {
  return (
    <AuthShell
      title="Nova senha"
      description="Defina uma senha nova depois de abrir o link enviado por e-mail."
    >
      {!isSupabaseConfigured() ? (
        <EmptyState
          title="Ambiente ainda sem Supabase"
          description="Sem as variáveis públicas, a senha não pode ser alterada no servidor."
        />
      ) : null}
      <UpdatePasswordForm />
    </AuthShell>
  );
}
