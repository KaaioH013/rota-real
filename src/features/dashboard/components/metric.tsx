import { Card } from "@/components/ui/card";

export function Metric({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <Card className="space-y-1">
      <p className="text-sm text-slate-600">{label}</p>
      <p className="text-xl font-semibold tabular-nums">{value}</p>
      {hint ? <p className="text-xs leading-5 text-slate-500">{hint}</p> : null}
    </Card>
  );
}
