import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

type RotaRealLogoProps = {
  variant?: "full" | "mark";
  href?: string;
  className?: string;
  priority?: boolean;
};

export function RotaRealLogo({
  variant = "full",
  href,
  className,
  priority = false,
}: RotaRealLogoProps) {
  const mark = (
    <Image
      src="/brand/rota-real-icon.png"
      alt=""
      width={40}
      height={40}
      priority={priority}
      className="h-10 w-10 shrink-0 object-contain"
    />
  );

  const content =
    variant === "mark" ? (
      <span className={cn("inline-flex items-center", className)} aria-label="Rota Real">
        {mark}
      </span>
    ) : (
      <span
        className={cn("inline-flex items-center gap-2.5", className)}
        aria-label="Rota Real"
      >
        {mark}
        <span className="text-[1.35rem] font-bold leading-none tracking-tight">
          <span className="text-brand-ink">Rota</span>
          <span className="text-brand"> Real</span>
        </span>
      </span>
    );

  if (!href) {
    return content;
  }

  return (
    <Link
      href={href}
      className="inline-flex rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      {content}
    </Link>
  );
}
