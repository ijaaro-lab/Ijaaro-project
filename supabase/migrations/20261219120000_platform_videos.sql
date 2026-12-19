-- Platform showcase videos (uploaded by Super Admin, shown on the ijaaro.online landing page).
--
--   * storage bucket `platform-media` (public read; only Super Admin can write)
--   * table `platform_videos` (anyone reads ACTIVE rows; only Super Admin manages)

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'platform-media',
  'platform-media',
  true,
  52428800, -- 50 MB
  ARRAY['video/mp4', 'video/webm', 'image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS platform_media_select ON storage.objects;
CREATE POLICY platform_media_select ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'platform-media');

DROP POLICY IF EXISTS platform_media_insert ON storage.objects;
CREATE POLICY platform_media_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'platform-media' AND public.is_super_admin());

DROP POLICY IF EXISTS platform_media_update ON storage.objects;
CREATE POLICY platform_media_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'platform-media' AND public.is_super_admin())
  WITH CHECK (bucket_id = 'platform-media' AND public.is_super_admin());

DROP POLICY IF EXISTS platform_media_delete ON storage.objects;
CREATE POLICY platform_media_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'platform-media' AND public.is_super_admin());

CREATE TABLE IF NOT EXISTS public.platform_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 120),
  description text CHECK (description IS NULL OR char_length(description) <= 400),
  category text NOT NULL DEFAULT 'platform'
    CHECK (category IN ('platform', 'landlord', 'renter', 'water', 'electricity')),
  video_path text NOT NULL,
  video_url text NOT NULL CHECK (video_url ~ '^https?://'),
  poster_path text,
  poster_url text CHECK (poster_url IS NULL OR poster_url ~ '^https?://'),
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES public.profiles (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_platform_videos_active_order
  ON public.platform_videos (is_active, sort_order, created_at);

DROP TRIGGER IF EXISTS trg_platform_videos_updated_at ON public.platform_videos;
CREATE TRIGGER trg_platform_videos_updated_at
  BEFORE UPDATE ON public.platform_videos
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.platform_videos ENABLE ROW LEVEL SECURITY;

-- Visitors (not signed in) only ever see active videos.
DROP POLICY IF EXISTS platform_videos_select_anon ON public.platform_videos;
CREATE POLICY platform_videos_select_anon ON public.platform_videos
  FOR SELECT TO anon
  USING (is_active);

-- Signed-in users see active videos; Super Admin also sees hidden ones.
DROP POLICY IF EXISTS platform_videos_select_auth ON public.platform_videos;
CREATE POLICY platform_videos_select_auth ON public.platform_videos
  FOR SELECT TO authenticated
  USING (is_active OR public.is_super_admin());

DROP POLICY IF EXISTS platform_videos_insert ON public.platform_videos;
CREATE POLICY platform_videos_insert ON public.platform_videos
  FOR INSERT TO authenticated
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS platform_videos_update ON public.platform_videos;
CREATE POLICY platform_videos_update ON public.platform_videos
  FOR UPDATE TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS platform_videos_delete ON public.platform_videos;
CREATE POLICY platform_videos_delete ON public.platform_videos
  FOR DELETE TO authenticated
  USING (public.is_super_admin());

GRANT SELECT ON public.platform_videos TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.platform_videos TO authenticated;
