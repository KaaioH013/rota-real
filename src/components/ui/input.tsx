import { useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export function TextField({
  id,
  label,
  error,
  className,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? (props.name ? `${props.name}-${generatedId}` : generatedId);

  return (
    <div className="space-y-1.5">
      <label htmlFor={fieldId} className="text-sm font-medium text-brand-ink">
        {label}
      </label>
      <input
        id={fieldId}
        className={cn(
          "min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-brand-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25",
          error && "border-red-600",
          className,
        )}
        {...props}
      />
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
