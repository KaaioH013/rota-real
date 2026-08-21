import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

export function buttonClassName(variant: ButtonVariant = "primary"): string {
  return cn(
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-[background-color,border-color,color,opacity,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-subtle disabled:text-text-tertiary disabled:opacity-100 active:scale-[0.99] motion-reduce:active:scale-100",
    variant === "primary" &&
      "border border-brand bg-brand text-white shadow-sm hover:bg-brand-hover active:bg-brand-pressed",
    variant === "secondary" &&
      "border-2 border-border-strong bg-surface text-brand-ink hover:bg-surface-subtle",
    variant === "ghost" &&
      "border border-transparent bg-transparent text-brand hover:bg-brand-mint",
    variant === "danger" &&
      "border-2 border-danger bg-danger-bg text-danger hover:brightness-110",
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
