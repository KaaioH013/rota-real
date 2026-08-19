export const SUPABASE_NOT_CONFIGURED =
  "Supabase ainda não está configurado. Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY em .env.local. A chave anon só entra como fallback legado. Não use secret nem service_role no navegador.";

export const GENERIC_AUTH_ERROR = "Não foi possível concluir. Tente de novo.";

export const SITE_URL_NOT_CONFIGURED =
  "A URL pública do app ainda não está configurada. Defina NEXT_PUBLIC_SITE_URL.";

export const RECOVERY_SESSION_REQUIRED =
  "Abra o link de recuperação enviado por e-mail para definir a nova senha.";

export function mapAuthError(message: string | undefined): string {
  if (!message) {
    return GENERIC_AUTH_ERROR;
  }

  const normalized = message.toLowerCase();

  if (
    normalized.includes("invalid login") ||
    normalized.includes("invalid credentials")
  ) {
    return "E-mail ou senha inválidos.";
  }

  if (normalized.includes("email not confirmed")) {
    return "Confirme seu e-mail antes de entrar.";
  }

  if (normalized.includes("user already registered")) {
    return "Este e-mail já possui cadastro.";
  }

  if (normalized.includes("rate limit") || normalized.includes("too many")) {
    return "Muitas tentativas. Aguarde um momento.";
  }

  return GENERIC_AUTH_ERROR;
}
