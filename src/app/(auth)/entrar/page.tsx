import { AuthShell } from "@/features/auth/components/auth-shell";
import { LoginForm } from "@/features/auth/components/login-form";
import { EmptyState } from "@/components/ui/empty-state";
import { isSupabaseConfigured } from "@/lib/env";

export default function LoginPage() {
  return (
    <AuthShell
      title="Entrar"
      description="Acesse sua conta para registrar jornadas e acompanhar o lucro. Sem integração automática com Uber, 99 ou inDrive."
    >
      {!isSupabaseConfigured() ? (
        <EmptyState
          title="Ambiente ainda sem Supabase"
          description="Os formulários validam os dados, mas o login real só funciona depois de preencher NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY."
        />
      ) : null}
      <LoginForm />
    </AuthShell>
  );
}
