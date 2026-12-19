import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

interface LogoMarkProps {
  size?: number;
  className?: string;
  priority?: boolean;
}

export function LogoMark({ size = 40, className, priority }: LogoMarkProps) {
  return (
    <Image
      src="/brand/logo-petshop-luke.jpg"
      alt="PetShop Luke"
      width={size}
      height={size}
      priority={priority}
      className={cn("rounded-full", className)}
    />
  );
}

interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export function BrandLogo({ size = 40, showWordmark = true, className }: BrandLogoProps) {
  return (
    <Link
      href="/"
      aria-label="PetShop Luke — Inicio"
      className={cn("inline-flex items-center gap-2.5", className)}
    >
      <LogoMark size={size} priority />
      {showWordmark ? (
        <span className="font-display text-lg font-bold leading-none tracking-tight text-brand-espresso">
          PetShop <span className="text-brand-saddle">Luke</span>
        </span>
      ) : null}
    </Link>
  );
}
