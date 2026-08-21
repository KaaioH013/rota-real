import type { Metadata } from "next";
import Link from "next/link";
import { RotaRealLogo } from "@/components/brand/rota-real-logo";
import { SiteFooter } from "@/components/site-footer";
import { SUPPORT_EMAIL, supportMailto } from "@/lib/support";

export const metadata: Metadata = {
  title: "Privacidade — Rota Real",
  description:
    "Como o Rota Real trata os dados que você informa manualmente. Canal: suporte@csaanalytics.com.br",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex w-full max-w-xl items-center justify-between gap-3 px-4 py-4 pt-[max(1rem,env(safe-area-inset-top))]">
          <RotaRealLogo href="/" variant="full" priority />
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-brand"
          >
            Início
          </Link>
        </div>
      </header>

      <main className="motion-enter mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-4 py-8 pb-10">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-brand-ink">
            Privacidade
          </h1>
          <p className="text-sm leading-6 text-text-secondary">
            Texto objetivo sobre o que o Rota Real guarda hoje. Não é um
            documento jurídico completo.
          </p>
        </header>

        <section className="space-y-2 text-sm leading-6 text-brand-ink">
          <h2 className="text-base font-semibold">Quem informa os dados</h2>
          <p className="text-text-secondary">
            Você lança manualmente perfil, veículos, jornadas, receitas,
            despesas e configurações de custo estimado. O Rota Real{" "}
            <strong className="font-semibold text-brand-ink">não</strong> lê a
            tela e <strong className="font-semibold text-brand-ink">não</strong>{" "}
            integra automaticamente Uber, 99 ou inDrive.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-6 text-brand-ink">
          <h2 className="text-base font-semibold">Para que servem</h2>
          <p className="text-text-secondary">
            Entregar controle financeiro e métricas da sua própria operação
            (lucro, totais, estimativas por km quando você configura).
          </p>
        </section>

        <section className="space-y-2 text-sm leading-6 text-brand-ink">
          <h2 className="text-base font-semibold">Onde ficam</h2>
          <p className="text-text-secondary">
            Os dados de negócio ficam no banco do projeto no Supabase, isolados
            por conta (RLS). A aparência do app (tema claro/escuro) fica só neste
            aparelho e não sincroniza no servidor.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-6 text-brand-ink">
          <h2 className="text-base font-semibold">Seus direitos neste piloto</h2>
          <ul className="list-disc space-y-1 pl-5 text-text-secondary">
            <li>
              Em Conta, você pode baixar um arquivo JSON com os dados da sua
              conta.
            </li>
            <li>
              Para pedir exclusão da conta, use o e-mail oficial abaixo a partir
              do e-mail cadastrado. Não há exclusão automática pelo app nesta
              versão.
            </li>
          </ul>
        </section>

        <section className="space-y-2 text-sm leading-6 text-brand-ink">
          <h2 className="text-base font-semibold">Canal oficial</h2>
          <p className="text-text-secondary">
            Suporte, privacidade e solicitação de exclusão:{" "}
            <a
              href={supportMailto("Privacidade / suporte — Rota Real")}
              className="font-semibold text-brand underline-offset-2 hover:underline"
            >
              {SUPPORT_EMAIL}
            </a>
            .
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
