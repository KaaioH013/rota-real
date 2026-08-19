import Link from "next/link";
import { RotaRealLogo } from "@/components/brand/rota-real-logo";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/cn";
import { isSupabaseConfigured } from "@/lib/env";

export default function HomePage() {
  const supabaseReady = isSupabaseConfigured();

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-brand-mint bg-white">
        <div className="mx-auto flex w-full max-w-xl items-center px-4 py-4">
          <RotaRealLogo variant="full" priority />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-4 py-8 sm:py-12">
        <header className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight text-brand-ink">
            Lucro real depois das despesas
          </h1>
          <p className="text-sm leading-6 text-brand-muted sm:text-base">
            Controle jornadas, faturamento, quilômetros e custos. Os dados
            serão lançados por você. Ainda não há integração automática com
            Uber, 99 ou inDrive.
          </p>
        </header>

        {supabaseReady ? (
          <Card>
            <h2 className="text-base font-semibold text-brand-ink">
              Comece em poucos minutos
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-brand-muted">
              Cadastre seu veículo, selecione os aplicativos que utiliza e
              acompanhe quanto realmente sobra em cada jornada.
            </p>
          </Card>
        ) : (
          <EmptyState
            title="Supabase ainda não configurado"
            description="Copie .env.example para .env.local e preencha NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Não use secret nem service_role no frontend."
          />
        )}

        <div className="flex flex-col gap-3">
          <Link href="/entrar" className={cn(buttonClassName("primary"), "w-full")}>
            Entrar
          </Link>
          <Link
            href="/cadastro"
            className={cn(buttonClassName("secondary"), "w-full")}
          >
            Criar conta
          </Link>
        </div>
      </main>
    </div>
  );
}
