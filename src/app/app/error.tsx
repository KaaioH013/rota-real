"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ErrorState({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto w-full max-w-lg px-4 py-8">
      <Card className="space-y-3">
        <h1 className="text-lg font-semibold">Não foi possível carregar</h1>
        <p className="text-sm text-slate-600">
          Tente de novo. Se o erro continuar, saia e entre novamente.
        </p>
        <Button type="button" onClick={reset}>
          Tentar de novo
        </Button>
      </Card>
    </div>
  );
}
