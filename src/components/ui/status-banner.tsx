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
        "rounded-lg px-3 py-2 text-sm",
        tone === "error" && "bg-red-50 text-red-800",
        tone === "success" && "bg-emerald-50 text-emerald-900",
        tone === "info" && "bg-slate-100 text-slate-700",
      )}
    >
      {children}
    </p>
  );
}
