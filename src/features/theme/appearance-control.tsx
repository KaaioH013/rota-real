"use client";

import { useTheme } from "@/components/theme-provider";
import { Card } from "@/components/ui/card";
import {
  THEME_PREFERENCES,
  type ThemePreference,
} from "@/features/theme/theme";
import { cn } from "@/lib/cn";

const LABELS: Record<ThemePreference, string> = {
  system: "Sistema",
  light: "Claro",
  dark: "Escuro",
};

const HINTS: Record<ThemePreference, string> = {
  system: "Segue o modo claro/escuro do aparelho.",
  light: "Fundo claro, alto contraste sob sol.",
  dark: "Fundo escuro para uso noturno ou brilho baixo.",
};

export function AppearanceControl() {
  const { preference, setPreference } = useTheme();

  return (
    <Card className="space-y-3">
      <div>
        <h2 className="text-base font-semibold text-brand-ink">Aparência</h2>
        <p className="mt-1 text-sm leading-6 text-text-secondary">
          Escolha o tema deste aparelho. A preferência fica só neste dispositivo
          (não sincroniza entre celulares).
        </p>
      </div>
      <div
        role="radiogroup"
        aria-label="Tema da interface"
        className="grid gap-2"
      >
        {THEME_PREFERENCES.map((option) => {
          const selected = preference === option;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setPreference(option)}
              className={cn(
                "flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border-2 px-3.5 py-3 text-left transition-[border-color,background-color] duration-150 motion-reduce:transition-none",
                selected
                  ? "border-brand bg-brand-mint text-brand-ink"
                  : "border-border-strong bg-surface text-brand-ink hover:bg-surface-subtle",
              )}
            >
              <span>
                <span className="block text-sm font-semibold">
                  {LABELS[option]}
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-text-secondary">
                  {HINTS[option]}
                </span>
              </span>
              <span
                className={cn(
                  "inline-flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                  selected
                    ? "border-brand bg-brand text-white"
                    : "border-border-strong bg-surface",
                )}
                aria-hidden
              >
                {selected ? (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path
                      d="M2.5 6.2 4.8 8.5 9.5 3.5"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
