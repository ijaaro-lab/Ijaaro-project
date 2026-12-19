import { prefetchQuery, useCachedQuery } from "@/lib/queryCache";
import { supabase } from "@/lib/supabase";

export const PLATFORM_MEDIA_BUCKET = "platform-media";
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
export const MAX_POSTER_BYTES = 3 * 1024 * 1024;
export const VIDEO_TYPES = ["video/mp4", "video/webm"];
export const POSTER_TYPES = ["image/jpeg", "image/png", "image/webp"];

export type VideoCategory = "platform" | "landlord" | "renter" | "water" | "electricity";

export const VIDEO_CATEGORIES: Array<{ value: VideoCategory; en: string; so: string }> = [
  { value: "platform", en: "Platform", so: "Madasha" },
  { value: "landlord", en: "Landlord", so: "Mulkiile" },
  { value: "renter", en: "Renter", so: "Kireyste" },
  { value: "water", en: "Water", so: "Biyo" },
  { value: "electricity", en: "Electricity", so: "Koronto" },
];

export type PlatformVideo = {
  id: string;
  title: string;
  description: string | null;
  category: VideoCategory;
  video_path: string;
  video_url: string;
  poster_path: string | null;
  poster_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
};

const PUBLIC_KEY = "public:platform-videos";

/** Active videos for the landing page (public data, cached in localStorage). */
async function loadActiveVideos(): Promise<PlatformVideo[]> {
  const { data, error } = await supabase
    .from("platform_videos")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  // Table missing (migration not applied yet) or any error → no section, no crash.
  if (error) return [];
  return ((data ?? []) as PlatformVideo[]).filter((v) => /^https?:\/\//.test(v.video_url));
}

export function prefetchPlatformVideos() {
  prefetchQuery(PUBLIC_KEY, loadActiveVideos, { persist: true, staleMs: 60_000 });
}

export function usePlatformVideos() {
  const q = useCachedQuery(PUBLIC_KEY, loadActiveVideos, { persist: true, staleMs: 60_000 });
  return q.data ?? NONE;
}
const NONE: PlatformVideo[] = [];

/** Super Admin: every video, including hidden ones. */
export async function listAllVideos(): Promise<PlatformVideo[]> {
  const { data, error } = await supabase
    .from("platform_videos")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as PlatformVideo[];
}

function extOf(file: File, fallback: string) {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && /^[a-z0-9]{2,5}$/.test(fromName)) return fromName;
  return fallback;
}

export function validateVideoFile(file: File): string | null {
  if (!VIDEO_TYPES.includes(file.type)) return "Choose an MP4 or WebM video.";
  if (file.size > MAX_VIDEO_BYTES) return "Video must be 50 MB or smaller.";
  return null;
}

export function validatePosterFile(file: File): string | null {
  if (!POSTER_TYPES.includes(file.type)) return "Cover image must be JPG, PNG or WebP.";
  if (file.size > MAX_POSTER_BYTES) return "Cover image must be 3 MB or smaller.";
  return null;
}

/** Uploads to `platform-media/videos/<uuid>.<ext>` and returns the path + public URL. */
export async function uploadPlatformMedia(
  file: File,
  kind: "videos" | "posters",
): Promise<{ path: string; url: string }> {
  const ext = extOf(file, kind === "videos" ? "mp4" : "jpg");
  const path = `${kind}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(PLATFORM_MEDIA_BUCKET).upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from(PLATFORM_MEDIA_BUCKET).getPublicUrl(path);
  return { path, url: data.publicUrl };
}

export async function removePlatformMedia(paths: Array<string | null | undefined>) {
  const list = paths.filter((p): p is string => Boolean(p));
  if (list.length === 0) return;
  await supabase.storage.from(PLATFORM_MEDIA_BUCKET).remove(list);
}
