import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

export function buttonClassName(variant: ButtonVariant = "primary"): string {
  return cn(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-[background-color,border-color,color,opacity] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-55 active:scale-[0.99] motion-reduce:active:scale-100",
    variant === "primary" &&
      "bg-brand text-white hover:bg-brand-hover active:bg-brand-pressed",
    variant === "secondary" &&
      "border border-border bg-surface text-brand-ink hover:bg-surface-subtle",
    variant === "ghost" &&
      "bg-transparent text-brand hover:bg-brand-mint/60",
    variant === "danger" &&
      "border border-danger-border bg-danger-bg text-danger hover:bg-red-100",
  );
}

export function Button({
  className,
  variant = "primary",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonClassName(variant), "w-full sm:w-auto", className)}
      {...props}
    />
  );
}
