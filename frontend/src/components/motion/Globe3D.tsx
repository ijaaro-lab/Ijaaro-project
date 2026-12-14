import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "teal" | "night";

const TONES: Record<
  Tone,
  { body: string; rim: string; line: string; node: string; accent: string; dots: string }
> = {
  // Brand teal planet (light & dark pages)
  teal: {
    body: "#012f2a",
    rim: "rgba(214,255,247,0.9)",
    line: "214,255,247",
    node: "#e9fffb",
    accent: "#fd8901",
    dots: "214,255,247",
  },
  // Near-black planet like a night-side earth
  night: {
    body: "#040b0a",
    rim: "rgba(255,255,255,0.85)",
    line: "255,255,255",
    node: "#ffffff",
    accent: "#fd8901",
    dots: "255,255,255",
  },
};

type V3 = { x: number; y: number; z: number };

function fibonacciSphere(n: number): V3[] {
  const pts: V3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    pts.push({ x: Math.cos(t) * r, y, z: Math.sin(t) * r });
  }
  return pts;
}

/** Deterministic pseudo-random so the network looks the same every render. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildNetwork() {
  const rand = rng(7);
  const nodes = fibonacciSphere(46).map((p) => {
    // jitter so it reads as a constellation, then re-normalise
    const q = {
      x: p.x + (rand() - 0.5) * 0.35,
      y: p.y + (rand() - 0.5) * 0.35,
      z: p.z + (rand() - 0.5) * 0.35,
    };
    const l = Math.hypot(q.x, q.y, q.z);
    return { x: q.x / l, y: q.y / l, z: q.z / l };
  });
  const edges: [number, number][] = [];
  const seen = new Set<string>();
  nodes.forEach((a, i) => {
    const near = nodes
      .map((b, j) => ({ j, d: (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2 }))
      .filter((o) => o.j !== i)
      .sort((p, q) => p.d - q.d)
      .slice(0, rand() > 0.55 ? 3 : 2);
    for (const { j } of near) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push([i, j]);
      }
    }
  });
  // dot-matrix "land" texture
  const dots = fibonacciSphere(900).filter(() => rand() > 0.45);
  const stars = Array.from({ length: 70 }, () => ({
    x: rand(),
    y: rand(),
    r: 0.4 + rand() * 1.2,
    p: rand() * Math.PI * 2,
  }));
  return { nodes, edges, dots, stars };
}

/** Canvas planet with a rotating constellation network (brand reference). */
function NetworkPlanet({
  tone,
  tilt,
  stars,
}: {
  tone: Tone;
  tilt: { x: number; y: number };
  stars: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tiltRef = useRef(tilt);

  useEffect(() => {
    tiltRef.current = tilt;
  }, [tilt]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const t = TONES[tone];
    const net = buildNetwork();
    const reduce =
      typeof window !== "undefined" &&
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

    let w = 0;
    let h = 0;
    let dpr = 1;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
    };
    resize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    let visible = true;
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((e) => {
            visible = e.some((x) => x.isIntersecting);
          })
        : null;
    io?.observe(canvas);

    let angle = 0.6;
    let raf = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!reduce) angle += dt * 0.00012;
      if (!visible) {
        raf = requestAnimationFrame(draw);
        return;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w, h) * 0.4;

      // twinkling stars around the planet
      if (stars) {
        for (const s of net.stars) {
          const a = reduce ? 0.6 : 0.35 + 0.65 * Math.abs(Math.sin(now * 0.0012 + s.p));
          ctx.fillStyle = `rgba(${t.dots},${a * 0.8})`;
          ctx.beginPath();
          ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // planet body (solid) + glowing rim
      ctx.save();
      ctx.shadowColor = t.rim;
      ctx.shadowBlur = 38;
      ctx.fillStyle = t.body;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const tx = -0.42 + tiltRef.current.x;
      const ty = angle + tiltRef.current.y;
      const cosY = Math.cos(ty);
      const sinY = Math.sin(ty);
      const cosX = Math.cos(tx);
      const sinX = Math.sin(tx);
      const project = (p: V3) => {
        const x1 = p.x * cosY + p.z * sinY;
        const z1 = -p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;
        return { x: cx + x1 * R, y: cy + y2 * R, z: z2 };
      };

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      // dot-matrix texture on the facing hemisphere
      for (const d of net.dots) {
        const p = project(d);
        if (p.z <= 0.05) continue;
        ctx.fillStyle = `rgba(${t.dots},${0.05 + p.z * 0.16})`;
        ctx.fillRect(p.x, p.y, 1.3, 1.3);
      }

      // constellation lines
      const proj = net.nodes.map(project);
      for (const [a, b] of net.edges) {
        const pa = proj[a];
        const pb = proj[b];
        const z = (pa.z + pb.z) / 2;
        const alpha = z > 0 ? 0.25 + z * 0.6 : 0.06;
        ctx.strokeStyle = `rgba(${t.line},${alpha})`;
        ctx.lineWidth = z > 0 ? 1.1 : 0.6;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }
      ctx.restore();

      // nodes (front side glow, every 7th is brand orange)
      proj.forEach((p, i) => {
        if (p.z <= 0) return;
        const accent = i % 7 === 0;
        ctx.save();
        ctx.shadowColor = accent ? t.accent : t.node;
        ctx.shadowBlur = 10;
        ctx.fillStyle = accent ? t.accent : t.node;
        ctx.globalAlpha = 0.4 + p.z * 0.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, accent ? 2.8 : 1.6 + p.z * 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // bright upper rim highlight
      ctx.save();
      ctx.strokeStyle = t.rim;
      ctx.lineWidth = 2;
      ctx.shadowColor = t.rim;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(cx, cy, R - 1, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R - 1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // keep looping (static when reduced motion) so resizes always repaint
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
    };
  }, [tone, stars]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}

/**
 * Large interactive 3D globe: a rotating network planet (canvas) inside a CSS
 * 3D stage, so floating satellite cards keep depth and follow the pointer.
 */
export function Globe3D({
  tone = "teal",
  className,
  center,
  children,
  interactive = true,
  stars = true,
}: {
  tone?: Tone;
  /** Size the globe with width classes, e.g. `w-[520px]`. */
  className?: string;
  /** Optional content floating at the globe's centre. */
  center?: ReactNode;
  /** Satellites (floating cards) placed in the same 3D stage. */
  children?: ReactNode;
  interactive?: boolean;
  stars?: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!interactive || e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: py * 0.5, y: px * 0.9 });
  };

  return (
    <div
      ref={ref}
      className={cn("globe-scene relative aspect-square select-none", className)}
      onPointerMove={onMove}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      aria-hidden
    >
      <div
        className="globe-stage absolute inset-0"
        style={{ transform: `rotateX(${-tilt.x * 14}deg) rotateY(${tilt.y * 12}deg)` }}
      >
        <NetworkPlanet tone={tone} tilt={tilt} stars={stars} />

        {center ? (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ transform: "translateZ(90px)" }}
          >
            <div className="animate-float flex h-[30%] w-[30%] items-center justify-center">
              {center}
            </div>
          </div>
        ) : null}

        {children}
      </div>
    </div>
  );
}

/** Floating stat card for orbiting the globe. */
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
    <div className={cn("absolute", className)} style={{ transform: `translateZ(${depth}px)` }}>
      <div className="animate-float-x" style={{ animationDelay: `${delay}ms` }}>
        <div
          className="animate-pop rounded-2xl border border-border bg-card px-4 py-3 shadow-[0_24px_50px_-20px_rgba(2,20,18,0.55)] dark:border-white/10 dark:bg-[#08201c]"
          style={{ animationDelay: `${400 + delay}ms` }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
