import Link from "next/link";
import { RotaRealLogo } from "@/components/brand/rota-real-logo";
import { SiteFooter } from "@/components/site-footer";
import { buttonClassName } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/cn";
import { isSupabaseConfigured } from "@/lib/env";

const HIGHLIGHTS = [
  {
    title: "Jornadas",
    text: "Uber, 99 e outros no mesmo turno — tempo de jornada claro.",
  },
  {
    title: "Faturamento e km",
    text: "Registre ganhos e quilômetros do jeito que você já anota.",
  },
  {
    title: "Lucro real",
    text: "Veja o que sobra depois de combustível, custos e manutenção.",
  },
] as const;

export default function HomePage() {
  const supabaseReady = isSupabaseConfigured();

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex w-full max-w-xl items-center justify-between gap-3 px-4 py-4 pt-[max(1rem,env(safe-area-inset-top))]">
          <RotaRealLogo variant="full" priority />
          {supabaseReady ? (
            <Link
              href="/entrar"
              className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-brand"
            >
              Entrar
            </Link>
          ) : null}
        </div>
      </header>
      <main className="motion-enter mx-auto flex w-full max-w-xl flex-1 flex-col gap-8 px-4 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] sm:py-12">
        <header className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
            Para motoristas de app
          </p>
          <h1 className="text-[1.875rem] font-semibold leading-tight tracking-tight text-brand-ink sm:text-4xl">
            Controle jornada, faturamento e lucro real
          </h1>
          <p className="max-w-prose text-sm leading-6 text-brand-muted sm:text-base">
            Anote o turno em poucos toques e veja quanto realmente sobra depois
            das despesas. Os dados são lançados por você — ainda sem integração
            automática com Uber, 99 ou inDrive.
          </p>
        </header>

        {supabaseReady ? (
          <ul className="grid gap-3">
            {HIGHLIGHTS.map((item) => (
              <li
                key={item.title}
                className="rounded-2xl border border-border bg-surface px-4 py-3.5 shadow-sm"
              >
                <p className="text-sm font-semibold text-brand-ink">
                  {item.title}
                </p>
                <p className="mt-1 text-sm leading-6 text-brand-muted">
                  {item.text}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="Supabase ainda não configurado"
            description="Copie .env.example para .env.local e preencha NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Não use secret nem service_role no frontend."
          />
        )}

        {supabaseReady ? (
          <div className="flex flex-col gap-3">
            <Link
              href="/cadastro"
              className={cn(buttonClassName("primary"), "w-full")}
            >
              Criar conta
            </Link>
            <Link
              href="/entrar"
              className={cn(buttonClassName("secondary"), "w-full")}
            >
              Entrar
            </Link>
          </div>
        ) : null}
      </main>
      <SiteFooter />
    </div>
  );
}
