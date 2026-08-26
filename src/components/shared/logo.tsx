import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Static brand lockup — used everywhere except the navbar (which uses
 * LogoHover for the hover micro-interaction) and the hero (which uses
 * HeroParallaxLogo). Same real MX logo asset underneath in every case —
 * see logo-hover.tsx for why this is a raster image rather than the
 * hand-drawn SVG used earlier.
 */
export function Logo({ className, withWordmark = true }: { className?: string; withWordmark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image src="/brand/mx-logo.png" alt="" width={553} height={392} className="h-6 w-auto" priority unoptimized />
      {withWordmark && <span className="font-display text-[17px] font-semibold tracking-tight text-ink">MugoX</span>}
    </span>
  );
}
