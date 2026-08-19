import Link from "next/link";
import type { ReactNode } from "react";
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

export function AppShell({ title, description, children }: AppShellProps) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-lg flex-1 flex-col">
      <header className="px-4 pb-3 pt-6">
        <p className="text-sm font-medium text-emerald-800">Rota Real</p>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description ? (
          <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
        ) : null}
      </header>
      <main className="flex flex-1 flex-col gap-4 px-4 pb-24">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white">
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex min-h-14 items-center justify-center px-1 text-center text-xs font-medium text-slate-700",
                )}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
