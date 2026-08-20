import { formatCents } from "@/features/finance/calc";
import { cn } from "@/lib/cn";

type MoneyTone = "profit" | "cost" | "neutral" | "auto";

type MoneyValueProps = {
  cents: number | null;
  /** auto: lucro se >0, prejuízo se <0, neutro se 0/null */
  tone?: MoneyTone;
  /** Mostra rótulo textual além da cor (acessibilidade / sol). */
  showLabel?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
};

function resolveTone(cents: number | null, tone: MoneyTone): "profit" | "cost" | "neutral" {
  if (tone !== "auto") {
    return tone;
  }
  if (cents === null || !Number.isFinite(cents) || cents === 0) {
    return "neutral";
  }
  return cents > 0 ? "profit" : "cost";
}

const SIZE = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-xl",
  xl: "text-3xl tracking-tight sm:text-4xl",
} as const;

const TONE_CLASS = {
  profit: "text-success",
  cost: "text-danger",
  neutral: "text-brand-ink",
} as const;

const TONE_LABEL = {
  profit: "lucro",
  cost: "prejuízo",
  neutral: "zerado",
} as const;

/**
 * Valor monetário com significado textual + cor (nunca só cor).
 * Usa formatCents do domínio; não recalcula regras financeiras.
 */
export function MoneyValue({
  cents,
  tone = "auto",
  showLabel = false,
  size = "md",
  className,
}: MoneyValueProps) {
  const resolved = resolveTone(cents, tone);
  const formatted = formatCents(cents);

  return (
    <span className={cn("inline-flex flex-col items-start gap-0.5", className)}>
      <span
        className={cn(
          "font-semibold tabular-nums",
          SIZE[size],
          TONE_CLASS[resolved],
        )}
      >
        {formatted}
      </span>
      {showLabel ? (
        <span className="text-xs font-medium uppercase tracking-wide text-text-secondary">
          {TONE_LABEL[resolved]}
        </span>
      ) : (
        <span className="sr-only">{TONE_LABEL[resolved]}</span>
      )}
    </span>
  );
}
