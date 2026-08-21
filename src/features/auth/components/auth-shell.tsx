import type { ReactNode } from "react";
import { RotaRealLogo } from "@/components/brand/rota-real-logo";
import { SiteFooter } from "@/components/site-footer";

type AuthShellProps = {
  title: string;
  description: string;
  children: ReactNode;
  /** Passo atual do onboarding (1-based), opcional. */
  step?: { current: number; total: number };
};

export function AuthShell({
  title,
  description,
  children,
  step,
}: AuthShellProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-border bg-surface pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex w-full max-w-xl items-center px-4 py-4">
          <RotaRealLogo href="/" variant="full" priority />
        </div>
      </header>
      <main className="motion-enter mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 px-4 py-8 sm:py-10">
        {step ? (
          <div className="space-y-2" aria-label={`Passo ${step.current} de ${step.total}`}>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">
              Passo {step.current} de {step.total}
            </p>
            <div className="flex gap-1.5" aria-hidden>
              {Array.from({ length: step.total }, (_, index) => (
                <span
                  key={index}
                  className={
                    index < step.current
                      ? "h-1.5 flex-1 rounded-full bg-brand"
                      : "h-1.5 flex-1 rounded-full bg-border"
                  }
                />
              ))}
            </div>
          </div>
        ) : null}
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-brand-ink">
            {title}
          </h1>
          <p className="text-sm leading-6 text-brand-muted">{description}</p>
        </header>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
