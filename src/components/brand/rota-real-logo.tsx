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
  const image =
    variant === "mark" ? (
      <Image
        src="/brand/rota-real-icon.svg"
        alt="Rota Real"
        width={40}
        height={40}
        priority={priority}
        unoptimized
        className={cn("h-10 w-10 shrink-0", className)}
      />
    ) : (
      <Image
        src="/brand/rota-real-logo.svg"
        alt="Rota Real"
        width={186}
        height={48}
        priority={priority}
        unoptimized
        className={cn("h-10 w-auto max-w-[min(100%,12.5rem)]", className)}
      />
    );

  if (!href) {
    return image;
  }

  return (
    <Link
      href={href}
      className="inline-flex rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      {image}
    </Link>
  );
}
