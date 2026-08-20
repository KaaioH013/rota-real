import Link from "next/link";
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
  href,
  detailLabel,
}: {
  label: string;
  /** Texto já formatado (km, duração, contagem). */
  value?: string;
  /** Centavos para exibir com tom lucro/prejuízo/zerado. */
  cents?: number | null;
  hint?: string;
  emphasize?: boolean;
  tone?: "profit" | "cost" | "neutral" | "auto";
  /** Quando definido, o card vira link para o drill-down. */
  href?: string;
  /** Texto acessível do destino (ex.: “Ver receitas”). */
  detailLabel?: string;
}) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p
          className={cn(
            "text-sm font-medium",
            emphasize ? "text-brand" : "text-text-secondary",
          )}
        >
          {label}
        </p>
        {href ? (
          <span
            className="mt-0.5 inline-flex min-h-6 min-w-6 items-center justify-center text-brand"
            aria-hidden
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M9 6l6 6-6 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        ) : null}
      </div>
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
      {href && detailLabel ? (
        <span className="sr-only">{detailLabel}</span>
      ) : null}
    </>
  );

  const className = cn(
    "space-y-1",
    emphasize && "border-2 border-brand sm:col-span-2",
    !emphasize && "border border-border-strong",
    href &&
      "transition-[border-color,background-color,box-shadow] duration-150 hover:border-brand hover:bg-brand-mint/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none",
  );

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          "block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        )}
        aria-label={
          detailLabel
            ? `${label}. ${detailLabel}`
            : `${label}. Abrir detalhe`
        }
      >
        <Card accent={emphasize} className={className}>
          {body}
        </Card>
      </Link>
    );
  }

  return (
    <Card accent={emphasize} className={className}>
      {body}
    </Card>
  );
}
