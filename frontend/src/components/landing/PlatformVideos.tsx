import { useEffect, useRef, useState } from "react";
import { Building2, Droplets, LayoutDashboard, Pause, Play, UserRound, Zap } from "lucide-react";
import { Reveal } from "@/components/motion/motion";
import { tr, type Lang } from "@/lib/i18n";
import {
  usePlatformVideos,
  VIDEO_CATEGORIES,
  type PlatformVideo,
  type VideoCategory,
} from "@/lib/platformVideos";
import { cn } from "@/lib/utils";

const CATEGORY_ICON: Record<VideoCategory, typeof Building2> = {
  platform: LayoutDashboard,
  landlord: Building2,
  renter: UserRound,
  water: Droplets,
  electricity: Zap,
};

const CATEGORY_PATH: Record<VideoCategory, string> = {
  platform: "app",
  landlord: "app/landlord",
  renter: "app/renter",
  water: "app/water",
  electricity: "app/electricity",
};

function catLabel(lang: Lang, c: VideoCategory) {
  const m = VIDEO_CATEGORIES.find((x) => x.value === c);
  return m ? tr(lang, m.en, m.so) : c;
}

/**
 * "See IJAARO in action": Super Admin–uploaded screen recordings, played inside a
 * dashboard frame in the brand colours. Autoplays (muted) only while on screen.
 * Hidden entirely when there are no active videos.
 */
export function PlatformVideos({ lang }: { lang: Lang }) {
  const videos = usePlatformVideos();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const current: PlatformVideo | undefined = videos[Math.min(index, videos.length - 1)];
  const many = videos.length > 1;

  // Play only while the frame is on screen (saves data and CPU).
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [current?.id]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (visible && playing && !reduce) void v.play().catch(() => setPlaying(false));
    else v.pause();
  }, [visible, playing, current?.id]);

  if (!current) return null;

  const select = (i: number) => {
    setIndex(i);
    setProgress(0);
    setPlaying(true);
  };

  return (
    <section id="tour" className="relative scroll-mt-24 overflow-hidden bg-[#01302b] py-20 text-white sm:py-24">
      <div className="bg-grid-on-dark pointer-events-none absolute inset-0" aria-hidden />
      <div className="pointer-events-none absolute -right-28 -top-28 h-72 w-72 rounded-full border-[14px] border-brand-power/80" aria-hidden />
      <div className="animate-spin-slow pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full border-2 border-dashed border-white/15" aria-hidden />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-power">
            {tr(lang, "Product tour", "Socdaal muuqaal ah")}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold leading-[1.1] tracking-tight sm:text-[2.6rem]">
            {tr(lang, "See IJAARO ", "Arag IJAARO ")}
            <span className="text-brand-power">{tr(lang, "in action", "oo shaqeynaya")}</span>
          </h2>
          <p className="mt-4 text-[15px] text-white/70">
            {tr(
              lang,
              "Real dashboards for landlords, renters, water and electricity companies.",
              "Dashboards dhab ah oo loogu talagalay mulkiilayaasha, kireystayaasha, shirkadaha biyaha iyo korontada.",
            )}
          </p>
        </Reveal>

        <div className={cn("mt-12 grid items-start gap-6", many && "lg:grid-cols-[1fr_340px]")}>
          {/* Dashboard frame */}
          <Reveal variant="zoom">
            <div
              ref={frameRef}
              className="overflow-hidden rounded-2xl border border-white/10 bg-[#03110f] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] ring-1 ring-brand-power/20"
            >
              <div className="flex items-center gap-3 border-b border-white/10 bg-[#052520] px-4 py-2.5">
                <span className="flex gap-1.5" aria-hidden>
                  <span className="h-3 w-3 rounded-full bg-brand-power" />
                  <span className="h-3 w-3 rounded-full bg-white/35" />
                  <span className="h-3 w-3 rounded-full bg-white/15" />
                </span>
                <span className="font-mono-num mx-auto truncate rounded-lg bg-white/[0.06] px-3 py-1 text-[11px] text-white/60">
                  ijaaro.online/{CATEGORY_PATH[current.category]}
                </span>
                <span className="hidden rounded-full bg-brand-power/15 px-2.5 py-0.5 text-[10px] font-bold text-brand-power sm:inline">
                  {catLabel(lang, current.category)}
                </span>
              </div>

              <div className="group relative aspect-video bg-black">
                <video
                  key={current.id}
                  ref={videoRef}
                  src={current.video_url}
                  poster={current.poster_url ?? undefined}
                  className="animate-fade-up h-full w-full object-cover"
                  muted
                  playsInline
                  preload="metadata"
                  loop={!many}
                  onTimeUpdate={(e) => {
                    const v = e.currentTarget;
                    if (v.duration) setProgress(v.currentTime / v.duration);
                  }}
                  onEnded={() => many && select((index + 1) % videos.length)}
                  aria-label={current.title}
                />
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-full bg-brand-power text-white shadow-lg transition hover:scale-110"
                  aria-label={playing ? tr(lang, "Pause video", "Jooji") : tr(lang, "Play video", "Daar")}
                >
                  {playing ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
                </button>
                <div className="absolute inset-x-0 bottom-0 h-1 bg-white/10" aria-hidden>
                  <div className="h-full bg-brand-power transition-[width] duration-200" style={{ width: `${progress * 100}%` }} />
                </div>
              </div>

              <div className="px-5 py-4">
                <p className="font-display text-lg font-bold">{current.title}</p>
                {current.description ? (
                  <p className="mt-1 text-sm text-white/65">{current.description}</p>
                ) : null}
              </div>
            </div>
          </Reveal>

          {/* Playlist */}
          {many ? (
            <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
              {videos.map((v, i) => {
                const Icon = CATEGORY_ICON[v.category];
                const on = i === index;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => select(i)}
                    className={cn(
                      "relative flex w-[260px] shrink-0 items-center gap-3 overflow-hidden rounded-2xl border p-3 text-left transition-all duration-300 lg:w-auto",
                      on
                        ? "border-brand-power bg-white/[0.08] shadow-lg"
                        : "border-white/10 bg-white/[0.03] hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.06]",
                    )}
                    aria-current={on || undefined}
                  >
                    <span className="relative h-14 w-24 shrink-0 overflow-hidden rounded-xl bg-[#052520]">
                      {v.poster_url ? (
                        <img src={v.poster_url} alt="" className="h-full w-full object-cover" loading="lazy" />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-brand-power">
                          <Icon className="h-6 w-6" />
                        </span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10px] font-bold uppercase tracking-wide text-brand-power">
                        {catLabel(lang, v.category)}
                      </span>
                      <span className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-snug text-white">
                        {v.title}
                      </span>
                    </span>
                    {on ? (
                      <span className="absolute inset-x-0 bottom-0 h-0.5 bg-white/10" aria-hidden>
                        <span className="block h-full bg-brand-power" style={{ width: `${progress * 100}%` }} />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
