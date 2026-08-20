import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
};

export function EmptyState({
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-dashed border-brand/30 bg-surface px-5 py-8 text-center",
        className,
      )}
    >
      <div
        aria-hidden
        className="mx-auto mb-3 flex size-10 items-center justify-center rounded-full bg-brand-mint text-brand"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path
            d="M4 10h12M10 4v12"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <h2 className="text-base font-semibold text-brand-ink">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-brand-muted">
        {description}
      </p>
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}
