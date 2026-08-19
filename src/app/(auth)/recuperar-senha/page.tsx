import { AuthShell } from "@/features/auth/components/auth-shell";
import { RecoverForm } from "@/features/auth/components/recover-form";
import { EmptyState } from "@/components/ui/empty-state";
import { isSupabaseConfigured } from "@/lib/env";

export default function RecoverPage() {
  return (
    <AuthShell
      title="Recuperar senha"
      description="Enviaremos um link se houver uma conta com este e-mail."
    >
      {!isSupabaseConfigured() ? (
        <EmptyState
          title="Ambiente ainda sem Supabase"
          description="A recuperação real precisa de NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY."
        />
      ) : null}
      <RecoverForm />
    </AuthShell>
  );
}
