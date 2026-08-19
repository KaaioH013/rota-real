import { useId, type ReactNode, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  children: ReactNode;
};

export function SelectField({
  id,
  label,
  error,
  className,
  children,
  ...props
}: SelectFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? (props.name ? `${props.name}-${generatedId}` : generatedId);

  return (
    <div className="space-y-1.5">
      <label htmlFor={fieldId} className="text-sm font-medium text-brand-ink">
        {label}
      </label>
      <select
        id={fieldId}
        className={cn(
          "min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-brand-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25",
          error && "border-red-600",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
