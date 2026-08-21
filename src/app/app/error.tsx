"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ErrorState({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const ref = error.digest ? `digest-${error.digest.slice(0, 12)}` : null;

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-8">
      <Card className="space-y-3">
        <h1 className="text-lg font-semibold text-brand-ink">
          Não foi possível carregar
        </h1>
        <p className="text-sm leading-6 text-text-secondary">
          Tente de novo. Se o erro continuar, saia e entre novamente.
          {ref ? (
            <>
              {" "}
              Código de referência: <span className="font-mono text-xs">{ref}</span>
              .
            </>
          ) : null}
        </p>
        <Button type="button" onClick={reset}>
          Tentar de novo
        </Button>
      </Card>
    </div>
  );
}
