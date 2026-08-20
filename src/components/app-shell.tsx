"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { RotaRealLogo } from "@/components/brand/rota-real-logo";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/app", label: "Início" },
  { href: "/app/jornada", label: "Jornada" },
  { href: "/app/lancar", label: "Lançar" },
  { href: "/app/historico", label: "Histórico" },
  { href: "/conta", label: "Conta" },
];

type AppShellProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/app") {
    return pathname === "/app";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({ title, description, children }: AppShellProps) {
  const pathname = usePathname();

  return (
    <div className="mx-auto flex min-h-full w-full max-w-xl flex-1 flex-col">
      <header className="border-b border-brand-mint bg-white px-4 pb-4 pt-[max(1.25rem,env(safe-area-inset-top))]">
        <RotaRealLogo href="/app" variant="full" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-brand-ink">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 text-sm leading-6 text-brand-muted">
            {description}
          </p>
        ) : null}
      </header>
      <main className="flex flex-1 flex-col gap-4 px-4 py-5 pb-[calc(6rem+env(safe-area-inset-bottom))]">
        {children}
      </main>
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 border-t border-brand-mint bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm"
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
                    "flex min-h-14 items-center justify-center px-1 text-center text-xs font-medium",
                    active ? "text-brand" : "text-brand-muted",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
