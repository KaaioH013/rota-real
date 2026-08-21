import Link from "next/link";
import { SUPPORT_EMAIL, supportMailto } from "@/lib/support";

type SiteFooterProps = {
  className?: string;
};

export function SiteFooter({ className }: SiteFooterProps) {
  return (
    <footer
      className={
        className ??
        "border-t border-border bg-surface px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
      }
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-3 text-sm text-text-secondary">
        <nav
          aria-label="Privacidade e suporte"
          className="flex flex-wrap gap-x-4 gap-y-2"
        >
          <Link
            href="/privacidade"
            className="font-medium text-brand underline-offset-2 hover:underline"
          >
            Privacidade
          </Link>
          <a
            href={supportMailto("Suporte Rota Real")}
            className="font-medium text-brand underline-offset-2 hover:underline"
          >
            Suporte
          </a>
        </nav>
        <p className="text-xs leading-5 text-text-tertiary">
          Canal oficial:{" "}
          <a
            href={supportMailto()}
            className="font-medium text-brand underline-offset-2 hover:underline"
          >
            {SUPPORT_EMAIL}
          </a>
          . Sem integração automática com Uber, 99 ou inDrive.
        </p>
      </div>
    </footer>
  );
}
