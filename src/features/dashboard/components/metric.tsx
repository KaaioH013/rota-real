import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";

export function Metric({
  label,
  value,
  hint,
  emphasize = false,
}: {
  label: string;
  value: string;
  hint?: string;
  /** Destaca o lucro líquido no dashboard. */
  emphasize?: boolean;
}) {
  return (
    <Card
      accent={emphasize}
      className={cn("space-y-1", emphasize && "sm:col-span-2")}
    >
      <p
        className={cn(
          "text-sm",
          emphasize ? "font-medium text-brand" : "text-brand-muted",
        )}
      >
        {label}
      </p>
      <p
        className={cn(
          "font-semibold tabular-nums text-brand-ink",
          emphasize ? "text-3xl tracking-tight sm:text-4xl" : "text-xl",
        )}
      >
        {value}
      </p>
      {hint ? (
        <p className="text-xs leading-5 text-text-tertiary">{hint}</p>
      ) : null}
    </Card>
  );
}
