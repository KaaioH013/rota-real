import { Card } from "@/components/ui/card";
import { MoneyValue } from "@/components/ui/money-value";
import { cn } from "@/lib/cn";

export function Metric({
  label,
  value,
  cents,
  hint,
  emphasize = false,
  tone = "neutral",
}: {
  label: string;
  /** Texto já formatado (km, duração, contagem). */
  value?: string;
  /** Centavos para exibir com tom lucro/prejuízo/zerado. */
  cents?: number | null;
  hint?: string;
  emphasize?: boolean;
  tone?: "profit" | "cost" | "neutral" | "auto";
}) {
  return (
    <Card
      accent={emphasize}
      className={cn(
        "space-y-1",
        emphasize && "border-2 border-brand sm:col-span-2",
        !emphasize && "border border-border-strong",
      )}
    >
      <p
        className={cn(
          "text-sm font-medium",
          emphasize ? "text-brand" : "text-text-secondary",
        )}
      >
        {label}
      </p>
      {cents !== undefined ? (
        <MoneyValue
          cents={cents}
          tone={tone}
          showLabel={emphasize}
          size={emphasize ? "xl" : "lg"}
        />
      ) : (
        <p
          className={cn(
            "font-semibold tabular-nums text-brand-ink",
            emphasize ? "text-3xl tracking-tight sm:text-4xl" : "text-xl",
          )}
        >
          {value ?? "—"}
        </p>
      )}
      {hint ? (
        <p className="text-xs leading-5 text-text-secondary">{hint}</p>
      ) : null}
    </Card>
  );
}
