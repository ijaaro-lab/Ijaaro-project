import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Official IJAARO artwork lives in /public/brand:
 *  - ijaaro-logo.png       navy wordmark (light surfaces) — 1983×793 with padding
 *  - ijaaro-logo-dark.png  white wordmark (dark surfaces)  — optional
 *  - ijaaro-mark.png       emblem only                     — optional
 * Optional files fall back to a CSS crop of ijaaro-logo.png.
 */
const LOGO_SRC = "/brand/ijaaro-logo.png";
const LOGO_DARK_SRC = "/brand/ijaaro-logo-dark.png";
const MARK_SRC = "/brand/ijaaro-mark.png";
const LOGO_NATURAL = { w: 1983, h: 793 };
/** Emblem bounds inside ijaaro-logo.png. */
const MARK_BOX = { x: 180, y: 145, w: 505, h: 510 };
/** Emblem + wordmark bounds (padding trimmed). */
const LOCKUP_BOX = { x: 180, y: 145, w: 1635, h: 510 };

function CroppedLogo({
  box,
  alt,
  className,
}: {
  box: { x: number; y: number; w: number; h: number };
  alt: string;
  className?: string;
}) {
  return (
    <span
      className={cn("relative block overflow-hidden", className)}
      style={{ aspectRatio: `${box.w} / ${box.h}` }}
    >
      <img
        src={LOGO_SRC}
        alt={alt}
        draggable={false}
        className="absolute max-w-none select-none"
        style={{
          width: `${(LOGO_NATURAL.w / box.w) * 100}%`,
          left: `${(-box.x / box.w) * 100}%`,
          top: `${(-box.y / box.h) * 100}%`,
        }}
      />
    </span>
  );
}

/** IJAARO emblem (house + water drop + energy leaf). Size with height classes. */
export function IjaaroMark({ className, title = "IJAARO" }: { className?: string; title?: string }) {
  const [fallback, setFallback] = useState(false);
  if (fallback) {
    return <CroppedLogo box={MARK_BOX} alt={title} className={cn("h-10", className)} />;
  }
  return (
    <img
      src={MARK_SRC}
      alt={title}
      draggable={false}
      onError={() => setFallback(true)}
      className={cn("h-10 w-auto object-contain", className)}
    />
  );
}

/** Full logo lockup; switches to the white wordmark on dark surfaces. */
export function BrandLockup({
  className,
  tone = "auto",
}: {
  /** Size with a height class, e.g. `h-9`. */
  className?: string;
  /** auto follows the theme; light forces the white wordmark (dark panels). */
  tone?: "auto" | "light";
}) {
  const [darkFallback, setDarkFallback] = useState(false);
  const height = className ?? "h-9";

  const darkLogo = darkFallback ? (
    <span className={cn("inline-flex items-center gap-2", height)}>
      <CroppedLogo box={MARK_BOX} alt="" className="h-full" />
      <span className="font-display text-xl font-extrabold leading-none tracking-tight text-white">
        IJAARO
      </span>
    </span>
  ) : (
    <img
      src={LOGO_DARK_SRC}
      alt="IJAARO"
      draggable={false}
      onError={() => setDarkFallback(true)}
      className={cn("w-auto object-contain", height)}
    />
  );

  if (tone === "light") {
    return <span className="inline-flex items-center">{darkLogo}</span>;
  }

  return (
    <span className="inline-flex items-center">
      <span className="dark:hidden">
        <CroppedLogo box={LOCKUP_BOX} alt="IJAARO" className={height} />
      </span>
      <span className="hidden dark:inline-flex">{darkLogo}</span>
    </span>
  );
}
