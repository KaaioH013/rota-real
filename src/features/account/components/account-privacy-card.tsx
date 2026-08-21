"use client";

import { Card } from "@/components/ui/card";
import { buttonClassName } from "@/components/ui/button";
import { SUPPORT_EMAIL, accountDeletionMailto } from "@/lib/support";
import { cn } from "@/lib/cn";

export function AccountPrivacyCard() {
  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-brand-ink">
          Seus dados e privacidade
        </h2>
        <p className="mt-1 text-sm leading-6 text-text-secondary">
          Baixe uma cópia dos dados desta conta ou peça exclusão pelo e-mail
          oficial. Recomendamos exportar antes de solicitar a exclusão.
        </p>
      </div>

      <a
        href="/api/account/export"
        className={cn(buttonClassName("secondary"), "w-full min-h-12")}
      >
        Baixar meus dados (JSON)
      </a>

      <div className="space-y-2 rounded-xl border border-border-strong bg-surface-subtle px-3 py-3">
        <p className="text-sm font-semibold text-brand-ink">
          Solicitar exclusão da conta
        </p>
        <p className="text-sm leading-6 text-text-secondary">
          Nesta versão do piloto a exclusão não é feita automaticamente pelo
          app. Abra o e-mail pré-preenchido e envie a solicitação a partir do{" "}
          <strong className="font-semibold text-brand-ink">
            mesmo e-mail cadastrado
          </strong>
          . Canal: {SUPPORT_EMAIL}.
        </p>
        <a
          href={accountDeletionMailto()}
          className={cn(buttonClassName("danger"), "w-full min-h-12")}
        >
          Solicitar exclusão da conta
        </a>
      </div>

      <p className="text-xs leading-5 text-text-tertiary">
        Detalhes em{" "}
        <a
          href="/privacidade"
          className="font-medium text-brand underline-offset-2 hover:underline"
        >
          Privacidade
        </a>
        .
      </p>
    </Card>
  );
}
