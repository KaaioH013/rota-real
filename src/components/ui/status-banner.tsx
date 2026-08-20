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
      aria-live={tone === "error" ? "assertive" : "polite"}
      className={cn(
        "rounded-xl border-2 px-3.5 py-3 text-sm font-medium leading-5",
        tone === "error" &&
          "border-danger bg-danger-bg text-danger",
        tone === "success" &&
          "border-success bg-success-bg text-success",
        tone === "info" &&
          "border-border-strong bg-surface-subtle text-text-secondary",
        className,
      )}
    >
      {children}
    </p>
  );
}
