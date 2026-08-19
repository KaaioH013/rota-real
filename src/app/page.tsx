import Link from "next/link";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { isSupabaseConfigured } from "@/lib/env";

export default function HomePage() {
  const supabaseReady = isSupabaseConfigured();

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-4 px-4 py-8">
      <header className="space-y-2">
        <p className="text-sm font-medium text-emerald-800">Rota Real</p>
        <h1 className="text-2xl font-semibold tracking-tight">
          Lucro real depois das despesas
        </h1>
        <p className="text-sm leading-6 text-slate-600">
          Controle jornadas, faturamento, quilômetros e custos. Os
          dados serão lançados por você. Ainda não há integração automática com
          Uber, 99 ou inDrive.
        </p>
      </header>

      {supabaseReady ? (
        <Card>
          <h2 className="text-base font-semibold">Comece em poucos minutos</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">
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

      <Card className="flex flex-col gap-3">
        <Link
          href="/entrar"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white"
        >
          Entrar
        </Link>
        <Link
          href="/cadastro"
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900"
        >
          Criar conta
        </Link>
      </Card>
    </main>
  );
}
