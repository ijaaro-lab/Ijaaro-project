import { cn } from "@/lib/utils";

/**
 * Official IJAARO artwork in /public/brand (teal #024942 + orange #fd8901):
 *  - ijaaro-logo.png        full logo, teal wordmark (light surfaces)
 *  - ijaaro-logo-dark.png   full logo, white wordmark (dark surfaces)
 *  - ijaaro-mark.png        emblem only (light surfaces)
 *  - ijaaro-mark-dark.png   emblem only, white strokes (dark surfaces)
 */

type Tone = "auto" | "light" | "dark";

function themed(
  lightSrc: string,
  darkSrc: string,
  tone: Tone,
  alt: string,
  className: string,
) {
  if (tone === "light") {
    // "light" = light-coloured artwork for dark backgrounds.
    return <img src={darkSrc} alt={alt} draggable={false} className={className} />;
  }
  if (tone === "dark") {
    return <img src={lightSrc} alt={alt} draggable={false} className={className} />;
  }
  return (
    <>
      <img src={lightSrc} alt={alt} draggable={false} className={cn(className, "dark:hidden")} />
      <img
        src={darkSrc}
        alt={alt}
        draggable={false}
        className={cn(className, "hidden dark:block")}
      />
    </>
  );
}

/** IJAARO emblem (house + water drop + energy leaf). Size with height classes. */
export function IjaaroMark({
  className,
  title = "IJAARO",
  tone = "auto",
}: {
  className?: string;
  title?: string;
  tone?: Tone;
}) {
  return themed(
    "/brand/ijaaro-mark.png",
    "/brand/ijaaro-mark-dark.png",
    tone,
    title,
    cn("h-10 w-auto object-contain select-none", className),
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
  tone?: Tone;
}) {
  return (
    <span className="inline-flex items-center">
      {themed(
        "/brand/ijaaro-logo.png",
        "/brand/ijaaro-logo-dark.png",
        tone,
        "IJAARO",
        cn("w-auto object-contain select-none", className ?? "h-9"),
      )}
    </span>
  );
}
