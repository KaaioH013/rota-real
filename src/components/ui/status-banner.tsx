import { cn } from "@/lib/cn";

type StatusBannerProps = {
  tone: "error" | "success" | "info";
  children: string;
};

export function StatusBanner({ tone, children }: StatusBannerProps) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-xl px-3 py-2.5 text-sm leading-5",
        tone === "error" && "bg-red-50 text-red-800",
        tone === "success" && "bg-brand-mint text-brand-ink",
        tone === "info" && "bg-slate-100 text-brand-muted",
      )}
    >
      {children}
    </p>
  );
}
