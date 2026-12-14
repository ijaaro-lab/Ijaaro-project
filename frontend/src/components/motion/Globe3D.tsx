import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { IjaaroMark } from "@/components/brand/BrandMark";
import { cn } from "@/lib/utils";

const TONES = {
  blue: {
    sphere: "#1d6fe0",
    glow: "rgba(43,140,255,0.38)",
    orbitA: "#22c55e",
    orbitB: "#2b8cff",
    dotA: "#22c55e",
    dotB: "#f5c400",
  },
  green: {
    sphere: "#16a34a",
    glow: "rgba(34,197,94,0.38)",
    orbitA: "#22c55e",
    orbitB: "#2b8cff",
    dotA: "#2b8cff",
    dotB: "#f5c400",
  },
} as const;

/**
 * Large interactive 3D globe built with CSS 3D transforms.
 * Solid colours only — depth comes from rotating meridians, orbit planes that
 * pass in front of / behind the sphere, and pointer parallax.
 */
export function Globe3D({
  tone = "blue",
  className,
  center,
  children,
  interactive = true,
}: {
  tone?: keyof typeof TONES;
  /** Size the globe with width classes, e.g. `w-[520px]`. */
  className?: string;
  /** Content floating at the globe's centre (defaults to the IJAARO mark). */
  center?: ReactNode;
  /** Satellites (floating cards) placed in the same 3D stage. */
  children?: ReactNode;
  interactive?: boolean;
}) {
  const t = TONES[tone];
  const ref = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ x: -8, y: 0 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!interactive || e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: -8 - py * 16, y: px * 22 });
  };

  const meridians = [0, 30, 60, 90, 120, 150];
  const parallels = [-0.66, -0.33, 0, 0.33, 0.66];

  return (
    <div
      ref={ref}
      className={cn("globe-scene relative aspect-square select-none", className)}
      onPointerMove={onMove}
      onPointerLeave={() => setTilt({ x: -8, y: 0 })}
      aria-hidden
    >
      <div
        className="globe-stage absolute inset-0"
        style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
      >
        {/* Pulse halo (solid ring that expands and fades) */}
        <div
          className="animate-pulse-ring absolute inset-[16%] rounded-full border-2"
          style={{ borderColor: t.orbitB }}
        />

        {/* Sphere */}
        <div
          className="absolute inset-[16%] rounded-full"
          style={{
            background: t.sphere,
            transformStyle: "preserve-3d",
            boxShadow: `inset -34px -44px 80px rgba(2,8,23,0.62), inset 22px 26px 50px rgba(255,255,255,0.20), 0 30px 90px ${t.glow}`,
          }}
        >
          {/* Rotating wireframe */}
          <div className="globe-mesh">
            {meridians.map((deg) => (
              <span key={`m${deg}`} style={{ transform: `rotateY(${deg}deg)` }} />
            ))}
            {parallels.map((p) => {
              const scale = Math.sqrt(1 - p * p);
              return (
                <span
                  key={`p${p}`}
                  style={{
                    transform: `translateY(${p * 50}%) rotateX(90deg) scale(${scale})`,
                  }}
                />
              );
            })}
          </div>
          {/* Specular highlight — a solid translucent disc, not a gradient */}
          <div
            className="absolute left-[20%] top-[14%] h-[18%] w-[26%] rotate-[-30deg] rounded-full bg-white/15"
            style={{ filter: "blur(6px)" }}
          />
        </div>

        {/* Orbit A */}
        <div
          className="globe-orbit inset-[2%]"
          style={{ transform: "rotateX(76deg) rotateY(-14deg)" }}
        >
          <div
            className="absolute inset-0 rounded-full border-2 opacity-70"
            style={{ borderColor: t.orbitA }}
          />
          <div className="globe-orbit-spin">
            <span
              className="absolute left-1/2 top-0 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ background: t.dotA, boxShadow: `0 0 18px ${t.dotA}` }}
            />
          </div>
        </div>

        {/* Orbit B */}
        <div
          className="globe-orbit inset-[8%]"
          style={{ transform: "rotateX(70deg) rotateY(22deg)" }}
        >
          <div
            className="absolute inset-0 rounded-full border opacity-60"
            style={{ borderColor: t.orbitB }}
          />
          <div className="globe-orbit-spin reverse">
            <span
              className="absolute bottom-0 left-1/2 h-3 w-3 -translate-x-1/2 translate-y-1/2 rounded-full"
              style={{ background: t.dotB, boxShadow: `0 0 16px ${t.dotB}` }}
            />
          </div>
        </div>

        {/* Centre emblem floats toward the viewer */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ transform: "translateZ(90px)" }}
        >
          <div className="animate-float flex h-[34%] w-[34%] items-center justify-center">
            {center ?? (
              <IjaaroMark className="h-full w-full drop-shadow-[0_18px_24px_rgba(2,8,23,0.45)]" />
            )}
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}

/** Glass-free floating stat card for orbiting the globe. */
export function GlobeSatellite({
  className,
  depth = 120,
  delay = 0,
  children,
}: {
  className?: string;
  depth?: number;
  delay?: number;
  children: ReactNode;
}) {
  return (
    <div
      className={cn("absolute", className)}
      style={{ transform: `translateZ(${depth}px)` }}
    >
      <div className="animate-float-x" style={{ animationDelay: `${delay}ms` }}>
        <div
          className="animate-pop rounded-2xl border border-border bg-card/95 px-4 py-3 shadow-[0_20px_50px_-20px_rgba(2,8,23,0.45)] dark:border-white/10 dark:bg-[#0b1526]/95"
          style={{ animationDelay: `${400 + delay}ms` }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
