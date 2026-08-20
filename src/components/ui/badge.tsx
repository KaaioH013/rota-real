import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type BadgeTone = "neutral" | "brand" | "success" | "warning" | "danger";

type BadgeProps = {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
};

const TONE: Record<BadgeTone, string> = {
  neutral: "border border-border-strong bg-surface-subtle text-text-secondary",
  brand: "border border-brand bg-brand-mint text-brand-ink",
  success: "border border-success bg-success-bg text-success",
  warning: "border border-warning bg-warning-bg text-warning",
  danger: "border border-danger bg-danger-bg text-danger",
};

export function Badge({ children, tone = "neutral", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex min-h-7 items-center rounded-full px-2.5 text-xs font-semibold",
        TONE[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
