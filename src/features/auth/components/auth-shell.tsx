import type { ReactNode } from "react";
import { RotaRealLogo } from "@/components/brand/rota-real-logo";

type AuthShellProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-brand-mint bg-white pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex w-full max-w-xl items-center px-4 py-4">
          <RotaRealLogo href="/" variant="full" priority />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 px-4 py-8 sm:py-10">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-brand-ink">
            {title}
          </h1>
          <p className="text-sm leading-6 text-brand-muted">{description}</p>
        </header>
        {children}
      </main>
    </div>
  );
}
