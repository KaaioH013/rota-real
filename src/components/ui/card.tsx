import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type CardProps = {
  children: ReactNode;
  className?: string;
  accent?: boolean;
  id?: string;
};

export function Card({ children, className, accent = false, id }: CardProps) {
  return (
    <section
      id={id}
      className={cn(
        "rounded-2xl border-2 bg-surface p-4 shadow-sm sm:p-5",
        accent ? "border-brand bg-brand-mint/50" : "border-border-strong",
        className,
      )}
    >
      {children}
    </section>
  );
}
