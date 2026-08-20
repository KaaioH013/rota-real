import type { Metadata } from "next";
import { OfflineRetryButton } from "@/components/offline-retry-button";
import { RotaRealLogo } from "@/components/brand/rota-real-logo";

export const metadata: Metadata = {
  title: "Offline",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-brand-fog">
      <header className="border-b border-brand-mint bg-white px-4 pb-4 pt-[max(1.25rem,env(safe-area-inset-top))]">
        <div className="mx-auto w-full max-w-xl">
          <RotaRealLogo href="/" variant="full" priority />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-5 px-4 py-10 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <h1 className="text-2xl font-semibold tracking-tight text-brand-ink">
          Sem conexão
        </h1>
        <p className="text-sm leading-6 text-brand-muted">
          É necessário reconectar para carregar dados atualizados do Rota Real.
          Lançamentos e jornadas não são salvos offline.
        </p>
        <OfflineRetryButton />
      </main>
    </div>
  );
}
