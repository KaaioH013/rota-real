import { cn } from "@/lib/cn";

type StatusBannerProps = {
  tone: "error" | "success" | "info";
  children: string;
  className?: string;
};

export function StatusBanner({ tone, children, className }: StatusBannerProps) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-xl border px-3.5 py-3 text-sm leading-5",
        tone === "error" &&
          "border-danger-border bg-danger-bg text-danger",
        tone === "success" &&
          "border-brand/25 bg-success-bg text-success",
        tone === "info" &&
          "border-border bg-surface-subtle text-brand-muted",
        className,
      )}
    >
      {children}
    </p>
  );
}
