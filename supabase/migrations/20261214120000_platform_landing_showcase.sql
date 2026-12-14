-- Platform landing showcase (ijaaro.online home page, anonymous visitors).
--
-- Adds two read-only, anon-callable functions:
--   * list_public_workspaces        - active landlord / water / electricity workspaces:
--                                     display name, slug/subdomain, type, logo URL, accent colour.
--   * list_public_featured_listings - listed + available properties of active landlord
--                                     workspaces, with the same card fields that
--                                     list_landlord_public_listings already exposes per landlord.
--
-- Field allowlist only: no tenant/owner/renter ids, no emails, phones, addresses,
-- settings, or the raw branding object. Platform and pending/suspended workspaces
-- are never returned. Results are capped server-side.

CREATE OR REPLACE FUNCTION public.list_public_workspaces(p_limit integer DEFAULT 24)
RETURNS TABLE (
  name text,
  tenant_key text,
  tenant_type public.tenant_type,
  logo_url text,
  accent_color text,
  listing_count integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    COALESCE(NULLIF(btrim(t.branding ->> 'display_name'), ''), t.name) AS name,
    COALESCE(NULLIF(t.subdomain, ''), t.slug) AS tenant_key,
    t.tenant_type,
    NULLIF(btrim(t.branding ->> 'logo_url'), '') AS logo_url,
    NULLIF(btrim(t.branding ->> 'accent_color'), '') AS accent_color,
    (
      SELECT count(*)::integer
      FROM public.properties AS p
      WHERE p.tenant_id = t.id
        AND p.is_listed = true
        AND p.status = 'available'::public.property_status
    ) AS listing_count
  FROM public.tenants AS t
  WHERE t.status = 'active'
    AND t.tenant_type <> 'platform'
  ORDER BY t.created_at ASC
  LIMIT LEAST(GREATEST(COALESCE(p_limit, 24), 1), 48);
$$;

COMMENT ON FUNCTION public.list_public_workspaces(integer) IS
  'Anon-safe platform showcase: display name, key, type, logo and accent of active non-platform workspaces.';

CREATE OR REPLACE FUNCTION public.list_public_featured_listings(p_limit integer DEFAULT 8)
RETURNS TABLE (
  id uuid,
  name text,
  district text,
  city text,
  property_type public.property_type,
  rent_amount numeric,
  currency text,
  tenant_key text,
  tenant_name text,
  tenant_logo_url text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    p.id,
    p.name,
    p.district,
    p.city,
    p.property_type,
    p.rent_amount,
    p.currency,
    COALESCE(NULLIF(t.subdomain, ''), t.slug) AS tenant_key,
    COALESCE(NULLIF(btrim(t.branding ->> 'display_name'), ''), t.name) AS tenant_name,
    NULLIF(btrim(t.branding ->> 'logo_url'), '') AS tenant_logo_url
  FROM public.properties AS p
  JOIN public.tenants AS t ON t.id = p.tenant_id
  WHERE p.is_listed = true
    AND p.status = 'available'::public.property_status
    AND t.tenant_type = 'landlord'
    AND t.status = 'active'
  ORDER BY p.created_at DESC
  LIMIT LEAST(GREATEST(COALESCE(p_limit, 8), 1), 24);
$$;

COMMENT ON FUNCTION public.list_public_featured_listings(integer) IS
  'Anon-safe platform showcase: card fields of listed+available properties across active landlord workspaces.';

REVOKE ALL ON FUNCTION public.list_public_workspaces(integer) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.list_public_featured_listings(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_public_workspaces(integer) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.list_public_featured_listings(integer) TO anon, authenticated;
