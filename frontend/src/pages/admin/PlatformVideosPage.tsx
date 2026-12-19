import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Film,
  ImagePlus,
  Loader2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  listAllVideos,
  removePlatformMedia,
  uploadPlatformMedia,
  validatePosterFile,
  validateVideoFile,
  VIDEO_CATEGORIES,
  type PlatformVideo,
  type VideoCategory,
} from "@/lib/platformVideos";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { AdminEmpty, AdminError, AdminPageHeader } from "./shared";

const card =
  "rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(2,73,66,0.04)] dark:border-white/[0.07] dark:bg-[#08201c] dark:shadow-none";

function categoryLabel(c: VideoCategory) {
  return VIDEO_CATEGORIES.find((x) => x.value === c)?.en ?? c;
}

export function PlatformVideosPage() {
  const { user } = useAuth();
  const [videos, setVideos] = useState<PlatformVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<VideoCategory>("platform");
  const [active, setActive] = useState(true);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [step, setStep] = useState<null | "video" | "poster" | "saving">(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const videoInput = useRef<HTMLInputElement>(null);
  const posterInput = useRef<HTMLInputElement>(null);

  const reload = async () => {
    try {
      setVideos(await listAllVideos());
      setError(null);
    } catch (e) {
      setError(
        e instanceof Error && /platform_videos/.test(e.message)
          ? "The platform_videos table is missing. Apply migration 20261219120000_platform_videos.sql in Supabase first."
          : e instanceof Error
            ? e.message
            : "Failed to load videos",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void reload();
  }, []);

  useEffect(() => {
    if (!videoFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(videoFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [videoFile]);

  const pickVideo = (file: File | null) => {
    setFormError(null);
    if (!file) return setVideoFile(null);
    const err = validateVideoFile(file);
    if (err) return setFormError(err);
    setVideoFile(file);
    if (!title.trim()) setTitle(file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
  };

  const pickPoster = (file: File | null) => {
    setFormError(null);
    if (!file) return setPosterFile(null);
    const err = validatePosterFile(file);
    if (err) return setFormError(err);
    setPosterFile(file);
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCategory("platform");
    setActive(true);
    setVideoFile(null);
    setPosterFile(null);
    if (videoInput.current) videoInput.current.value = "";
    if (posterInput.current) posterInput.current.value = "";
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!videoFile) return setFormError("Choose a video to upload.");
    if (!title.trim()) return setFormError("Give the video a title.");
    setFormError(null);
    const uploaded: string[] = [];
    try {
      setStep("video");
      const video = await uploadPlatformMedia(videoFile, "videos");
      uploaded.push(video.path);
      let poster: { path: string; url: string } | null = null;
      if (posterFile) {
        setStep("poster");
        poster = await uploadPlatformMedia(posterFile, "posters");
        uploaded.push(poster.path);
      }
      setStep("saving");
      const nextOrder = videos.reduce((m, v) => Math.max(m, v.sort_order), 0) + 10;
      const { error: insErr } = await supabase.from("platform_videos").insert({
        title: title.trim(),
        description: description.trim() || null,
        category,
        video_path: video.path,
        video_url: video.url,
        poster_path: poster?.path ?? null,
        poster_url: poster?.url ?? null,
        sort_order: nextOrder,
        is_active: active,
        created_by: user?.id ?? null,
      });
      if (insErr) throw new Error(insErr.message);
      resetForm();
      await reload();
    } catch (err) {
      await removePlatformMedia(uploaded); // don't leave orphan files behind
      setFormError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setStep(null);
    }
  };

  const toggleActive = async (v: PlatformVideo) => {
    setBusyId(v.id);
    const { error: err } = await supabase
      .from("platform_videos")
      .update({ is_active: !v.is_active })
      .eq("id", v.id);
    if (err) setError(err.message);
    await reload();
    setBusyId(null);
  };

  const move = async (index: number, dir: -1 | 1) => {
    const a = videos[index];
    const b = videos[index + dir];
    if (!a || !b) return;
    setBusyId(a.id);
    // Distinct values even if two rows share a sort_order.
    const aOrder = b.sort_order === a.sort_order ? a.sort_order + dir : b.sort_order;
    const bOrder = a.sort_order;
    const [r1, r2] = await Promise.all([
      supabase.from("platform_videos").update({ sort_order: aOrder }).eq("id", a.id),
      supabase.from("platform_videos").update({ sort_order: bOrder }).eq("id", b.id),
    ]);
    if (r1.error || r2.error) setError((r1.error || r2.error)!.message);
    await reload();
    setBusyId(null);
  };

  const remove = async (v: PlatformVideo) => {
    if (!window.confirm(`Delete "${v.title}"? This removes the video file too.`)) return;
    setBusyId(v.id);
    const { error: err } = await supabase.from("platform_videos").delete().eq("id", v.id);
    if (err) setError(err.message);
    else await removePlatformMedia([v.video_path, v.poster_path]);
    await reload();
    setBusyId(null);
  };

  const uploading = step !== null;
  const stepLabel =
    step === "video" ? "Uploading video…" : step === "poster" ? "Uploading cover…" : "Saving…";

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Landing page"
        title="Platform videos"
        description="Upload short screen recordings of IJAARO dashboards. Active videos play on the ijaaro.online home page in this order."
      />

      {error ? <AdminError message={error} /> : null}

      <form onSubmit={(e) => void onSubmit(e)} className={cn(card, "overflow-hidden")}>
        <div className="flex h-1" aria-hidden>
          <span className="w-3/4 bg-brand-teal dark:bg-brand-lime" />
          <span className="w-1/4 bg-brand-power" />
        </div>
        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <button
              type="button"
              onClick={() => videoInput.current?.click()}
              disabled={uploading}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                pickVideo(e.dataTransfer.files?.[0] ?? null);
              }}
              className="group relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-brand-teal/30 bg-muted/50 transition hover:border-brand-power dark:border-white/15 dark:bg-white/[0.03]"
            >
              {previewUrl ? (
                <video src={previewUrl} className="h-full w-full bg-black object-contain" muted autoPlay loop playsInline />
              ) : (
                <span className="flex flex-col items-center gap-2 px-6 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-teal text-white transition group-hover:scale-110 dark:bg-brand-lime dark:text-[#03110f]">
                    <UploadCloud className="h-7 w-7" />
                  </span>
                  <span className="font-display text-[15px] font-bold text-foreground">
                    Drop a video or click to choose
                  </span>
                  <span className="text-xs text-muted-foreground">MP4 or WebM · up to 50 MB · 16:9 looks best</span>
                </span>
              )}
            </button>
            <input
              ref={videoInput}
              type="file"
              accept="video/mp4,video/webm"
              className="hidden"
              onChange={(e) => pickVideo(e.target.files?.[0] ?? null)}
            />
            {videoFile ? (
              <p className="mt-2 truncate text-xs text-muted-foreground">
                {videoFile.name} · {(videoFile.size / 1024 / 1024).toFixed(1)} MB
              </p>
            ) : null}
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="pv-title">Title</Label>
              <Input
                id="pv-title"
                className="mt-1"
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Landlord dashboard tour"
                disabled={uploading}
              />
            </div>
            <div>
              <Label htmlFor="pv-desc">Short description</Label>
              <Textarea
                id="pv-desc"
                className="mt-1"
                rows={2}
                maxLength={400}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Track rent, occupancy and payments in one view."
                disabled={uploading}
              />
            </div>
            <div>
              <Label>Category</Label>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {VIDEO_CATEGORIES.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    disabled={uploading}
                    onClick={() => setCategory(c.value)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                      category === c.value
                        ? "border-brand-teal bg-brand-teal text-white dark:border-brand-lime dark:bg-brand-lime dark:text-[#03110f]"
                        : "border-border text-muted-foreground hover:border-brand-teal/40 hover:text-foreground dark:border-white/10",
                    )}
                  >
                    {c.en}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline"
                className="h-9 rounded-xl"
                disabled={uploading}
                onClick={() => posterInput.current?.click()}
              >
                <ImagePlus className="h-4 w-4" />
                {posterFile ? "Change cover" : "Cover image (optional)"}
              </Button>
              {posterFile ? <span className="truncate text-xs text-muted-foreground">{posterFile.name}</span> : null}
              <input
                ref={posterInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => pickPoster(e.target.files?.[0] ?? null)}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                disabled={uploading}
                className="h-4 w-4 accent-[#fd8901]"
              />
              Show on the home page right away
            </label>

            {formError ? (
              <p role="alert" className="animate-pop rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
                {formError}
              </p>
            ) : null}

            <Button type="submit" className="h-11 w-full rounded-xl" disabled={uploading || !videoFile}>
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {stepLabel}
                </>
              ) : (
                <>
                  <UploadCloud className="h-4 w-4" />
                  Upload video
                </>
              )}
            </Button>
          </div>
        </div>
      </form>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl bg-muted dark:bg-white/[0.04]" />
          ))}
        </div>
      ) : videos.length === 0 && !error ? (
        <AdminEmpty>No videos yet. Upload the first one above.</AdminEmpty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {videos.map((v, i) => (
            <div key={v.id} className={cn(card, "group overflow-hidden", !v.is_active && "opacity-70")}>
              <div className="relative aspect-video bg-black">
                <video
                  src={v.video_url}
                  poster={v.poster_url ?? undefined}
                  className="h-full w-full object-cover"
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  onMouseEnter={(e) => void e.currentTarget.play().catch(() => {})}
                  onMouseLeave={(e) => e.currentTarget.pause()}
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-brand-teal shadow">
                  {categoryLabel(v.category)}
                </span>
                <span
                  className={cn(
                    "absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold shadow",
                    v.is_active ? "bg-brand-power text-white" : "bg-black/70 text-white",
                  )}
                >
                  {v.is_active ? "Live" : "Hidden"}
                </span>
              </div>
              <div className="p-4">
                <p className="flex items-center gap-2 font-display text-[15px] font-bold text-foreground">
                  <Film className="h-4 w-4 shrink-0 text-brand-power" />
                  <span className="truncate">{v.title}</span>
                </p>
                {v.description ? (
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{v.description}</p>
                ) : null}
                <div className="mt-3 flex items-center gap-1.5">
                  <IconBtn label="Move up" disabled={i === 0 || busyId !== null} onClick={() => void move(i, -1)}>
                    <ArrowUp className="h-4 w-4" />
                  </IconBtn>
                  <IconBtn
                    label="Move down"
                    disabled={i === videos.length - 1 || busyId !== null}
                    onClick={() => void move(i, 1)}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </IconBtn>
                  <IconBtn
                    label={v.is_active ? "Hide from home page" : "Show on home page"}
                    disabled={busyId !== null}
                    onClick={() => void toggleActive(v)}
                  >
                    {v.is_active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </IconBtn>
                  <span className="flex-1" />
                  <IconBtn label="Delete video" danger disabled={busyId !== null} onClick={() => void remove(v)}>
                    {busyId === v.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  </IconBtn>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function IconBtn({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:text-foreground disabled:opacity-40 dark:border-white/10",
        danger && "hover:border-red-300 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40",
      )}
    >
      {children}
    </button>
  );
}
