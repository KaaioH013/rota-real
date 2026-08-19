import { AuthShell } from "@/features/auth/components/auth-shell";
import { SignupForm } from "@/features/auth/components/signup-form";
import { EmptyState } from "@/components/ui/empty-state";
import { isSupabaseConfigured } from "@/lib/env";

export default function SignupPage() {
  return (
    <AuthShell
      title="Criar conta"
      description="Informe nome, e-mail e senha. Você só acessará os próprios dados."
    >
      {!isSupabaseConfigured() ? (
        <EmptyState
          title="Ambiente ainda sem Supabase"
          description="O cadastro real fica indisponível até as variáveis públicas do Supabase existirem. Não use service_role no navegador."
        />
      ) : null}
      <SignupForm />
    </AuthShell>
  );
}
