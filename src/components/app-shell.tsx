"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { RotaRealLogo } from "@/components/brand/rota-real-logo";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/app", label: "Início", icon: "home" },
  { href: "/app/jornada", label: "Jornada", icon: "trip" },
  { href: "/app/lancar", label: "Lançar", icon: "plus" },
  { href: "/app/historico", label: "Histórico", icon: "history" },
  { href: "/app/relatorio", label: "Relatório", icon: "report" },
] as const;

type AppShellProps = {
  title: string;
  description?: string;
  children: ReactNode;
  /** Reserva espaço para StickyActionBar acima da nav. */
  hasStickyActions?: boolean;
};

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/app") {
    return pathname === "/app" || pathname.startsWith("/app/detalhe");
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavIcon({ name, active }: { name: (typeof NAV)[number]["icon"]; active: boolean }) {
  const stroke = active ? "currentColor" : "currentColor";
  const common = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke,
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "home":
      return (
        <svg {...common}>
          <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />
        </svg>
      );
    case "trip":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4l2.5 2.5" />
        </svg>
      );
    case "plus":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      );
    case "history":
      return (
        <svg {...common}>
          <path d="M4 12a8 8 0 1 0 2.3-5.7" />
          <path d="M4 5v4h4M12 8v4l2.5 1.5" />
        </svg>
      );
    case "report":
      return (
        <svg {...common}>
          <path d="M6 20V10M12 20V4M18 20v-7" />
        </svg>
      );
    default:
      return null;
  }
}

export function AppShell({
  title,
  description,
  children,
  hasStickyActions = false,
}: AppShellProps) {
  const pathname = usePathname();

  return (
    <div className="mx-auto flex min-h-full w-full max-w-xl flex-1 flex-col">
      <header className="border-b border-border-strong bg-surface px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between gap-3">
          <RotaRealLogo href="/app" variant="full" />
          <Link
            href="/conta"
            className={cn(
              "inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl border-2 border-border-strong px-3 text-sm font-semibold text-brand-ink transition-colors hover:bg-surface-subtle",
              pathname.startsWith("/conta") &&
                "border-brand bg-brand-mint text-brand",
            )}
          >
            Conta
          </Link>
        </div>
        <h1 className="mt-4 text-[1.625rem] font-semibold tracking-tight text-brand-ink">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 text-sm leading-6 text-text-secondary">
            {description}
          </p>
        ) : null}
      </header>
      <main
        className={cn(
          "motion-enter flex flex-1 flex-col gap-4 px-4 py-5",
          hasStickyActions
            ? "pb-[calc(var(--nav-h)+var(--sticky-actions-h)+env(safe-area-inset-bottom)+0.75rem)]"
            : "pb-[calc(var(--nav-h)+env(safe-area-inset-bottom)+1.25rem)]",
        )}
      >
        {children}
      </main>
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border-strong bg-surface pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {NAV.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-0.5 px-0.5 text-center text-[11px] font-semibold tracking-wide",
                    active ? "text-brand" : "text-text-secondary",
                  )}
                >
                  <NavIcon name={item.icon} active={active} />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
