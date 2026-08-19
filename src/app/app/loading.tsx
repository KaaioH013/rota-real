import { Card } from "@/components/ui/card";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-3 px-4 py-8">
      <Card className="h-24 animate-pulse bg-slate-100">
        <p className="text-sm text-slate-500">Carregando…</p>
      </Card>
      <Card className="h-24 animate-pulse bg-slate-100">
        <p className="text-sm text-slate-500">Carregando…</p>
      </Card>
      <Card className="h-24 animate-pulse bg-slate-100">
        <p className="text-sm text-slate-500">Carregando…</p>
      </Card>
    </div>
  );
}
