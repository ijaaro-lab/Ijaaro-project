import { useState } from "react";
import { ArrowUpRight, Building2, Droplets, MapPin, Zap } from "lucide-react";
import { PropertyCoverImage } from "@/components/listings/PropertyCoverImage";
import { Reveal, TiltCard } from "@/components/motion/motion";
import { tr, type Lang } from "@/lib/i18n";
import { formatPropertyTypeLabel } from "@/lib/propertyPhotos";
import { fetchPublicListingCovers } from "@/lib/publicListingPhotos";
import { prefetchQuery, useCachedQuery } from "@/lib/queryCache";
import { supabase } from "@/lib/supabase";
import { tenantWorkspaceUrl, usesTenantSearchParam, withTenantSearch } from "@/lib/tenant";
import { cn } from "@/lib/utils";
import type { PropertyType, TenantType } from "@/types/database";

/** Row of `list_public_workspaces` (anon-safe allowlist). */
export type PublicWorkspace = {
  name: string;
  tenant_key: string;
  tenant_type: TenantType;
  logo_url: string | null;
  accent_color: string | null;
  listing_count: number;
};

/** Row of `list_public_featured_listings` (anon-safe allowlist). */
export type FeaturedListing = {
  id: string;
  name: string | null;
  district: string | null;
  city: string | null;
  property_type: PropertyType;
  rent_amount: number | null;
  currency: string | null;
  tenant_key: string;
  tenant_name: string;
  tenant_logo_url: string | null;
};

const TYPE_META: Record<
  Exclude<TenantType, "platform">,
  { en: string; so: string; icon: typeof Building2; color: string }
> = {
  landlord: { en: "Landlord", so: "Mulkiile", icon: Building2, color: "#024942" },
  water_company: { en: "Water", so: "Biyo", icon: Droplets, color: "#14a08b" },
  electricity_company: { en: "Electricity", so: "Koronto", icon: Zap, color: "#fd8901" },
};

function typeMeta(t: TenantType) {
  return t === "platform" ? TYPE_META.landlord : TYPE_META[t];
}

function rent(amount: number | null, currency: string | null) {
  if (amount == null || Number.isNaN(Number(amount))) return "—";
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 0,
    }).format(Number(amount));
  } catch {
    return `${Math.round(Number(amount))} ${currency ?? ""}`.trim();
  }
}

function isHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

function isHexColor(c: string | null | undefined): c is string {
  return Boolean(c && /^#[0-9a-f]{3,8}$/i.test(c));
}

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

/** Public site of a workspace (subdomain in production, ?tenant= locally). */
function workspaceHref(key: string) {
  return tenantWorkspaceUrl(key);
}

/** Public listing detail on the owning landlord's site. */
function listingHref(key: string, id: string) {
  if (usesTenantSearchParam()) return withTenantSearch(`/listings/${id}`, key);
  return `${tenantWorkspaceUrl(key).replace(/\/$/, "")}/listings/${id}`;
}

type ShowcaseData = { workspaces: PublicWorkspace[]; listings: FeaturedListing[] };

async function loadShowcase(): Promise<ShowcaseData> {
  const [ws, ls] = await Promise.all([
    supabase.rpc("list_public_workspaces", { p_limit: 24 }),
    supabase.rpc("list_public_featured_listings", { p_limit: 8 }),
  ]);
  return {
    workspaces: ws.error ? [] : ((ws.data as PublicWorkspace[] | null) ?? []),
    listings: ls.error ? [] : ((ls.data as FeaturedListing[] | null) ?? []),
  };
}

/** Cover photos come from the existing per-landlord public photo function (signed URLs: memory only). */
async function loadCovers(listings: FeaturedListing[]): Promise<Record<string, string>> {
  const byTenant = new Map<string, string[]>();
  for (const row of listings) {
    byTenant.set(row.tenant_key, [...(byTenant.get(row.tenant_key) ?? []), row.id]);
  }
  const parts = await Promise.all(
    [...byTenant].map(([key, ids]) => fetchPublicListingCovers(key, ids).catch(() => ({}))),
  );
  return Object.assign({}, ...parts) as Record<string, string>;
}

/** Start the public showcase request as early as possible (called before React mounts). */
export function prefetchPlatformShowcase() {
  prefetchQuery("public:showcase", loadShowcase, { persist: true, staleMs: 60_000 });
}

/**
 * Public showcase data. Public-only, so it is kept in localStorage: repeat visits paint
 * instantly and refresh in the background. Sections hide quietly if the RPCs fail.
 */
export function usePlatformShowcase() {
  const main = useCachedQuery("public:showcase", loadShowcase, { persist: true, staleMs: 60_000 });
  const workspaces = main.data?.workspaces ?? NONE_WS;
  const listings = main.data?.listings ?? NONE_LS;
  const coverKey = listings.length ? `public:covers:${listings.map((l) => l.id).join(",")}` : null;
  const covers = useCachedQuery(coverKey, () => loadCovers(listings), { staleMs: 10 * 60_000 });
  return { workspaces, listings, covers: covers.data ?? NO_COVERS, loading: main.loading };
}

const NONE_WS: PublicWorkspace[] = [];
const NONE_LS: FeaturedListing[] = [];
const NO_COVERS: Record<string, string> = {};

function WorkspaceLogo({ ws, className }: { ws: Pick<PublicWorkspace, "name" | "logo_url" | "accent_color">; className?: string }) {
  const [broken, setBroken] = useState(false);
  if (isHttpUrl(ws.logo_url) && !broken) {
    return (
      <span className={cn("flex items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 ring-1 ring-black/5", className)}>
        <img
          src={ws.logo_url}
          alt=""
          decoding="async"
          onError={() => setBroken(true)}
          className="h-full w-full object-contain"
        />
      </span>
    );
  }
  const bg = isHexColor(ws.accent_color) ? ws.accent_color : "#024942";
  return (
    <span
      className={cn("flex items-center justify-center rounded-xl font-display text-sm font-extrabold text-white", className)}
      style={{ backgroundColor: bg }}
      aria-hidden
    >
      {initials(ws.name)}
    </span>
  );
}

function WorkspaceChip({ ws, lang }: { ws: PublicWorkspace; lang: Lang }) {
  const meta = typeMeta(ws.tenant_type);
  const Icon = meta.icon;
  return (
    <a
      href={workspaceHref(ws.tenant_key)}
      className="group/chip flex shrink-0 items-center gap-3 rounded-2xl border border-border bg-card py-2.5 pl-2.5 pr-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-power/50 hover:shadow-lg dark:border-white/10 dark:bg-[#08201c]"
    >
      <WorkspaceLogo ws={ws} className="h-11 w-11" />
      <span className="flex flex-col leading-tight">
        <span className="max-w-[180px] truncate font-display text-[14px] font-bold text-foreground">{ws.name}</span>
        <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold" style={{ color: meta.color }}>
          <Icon className="h-3 w-3" />
          {tr(lang, meta.en, meta.so)}
          {ws.tenant_type === "landlord" && ws.listing_count > 0 ? (
            <span className="text-muted-foreground">
              {" · "}
              {ws.listing_count} {tr(lang, ws.listing_count === 1 ? "home" : "homes", "guri")}
            </span>
          ) : null}
        </span>
      </span>
      <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 transition group-hover/chip:opacity-100" />
    </a>
  );
}

/** "Trusted by" strip: registered, active workspaces with their names and logos. */
export function WorkspaceShowcase({ lang, workspaces }: { lang: Lang; workspaces: PublicWorkspace[] }) {
  if (workspaces.length === 0) return null;
  const counts = {
    landlord: workspaces.filter((w) => w.tenant_type === "landlord").length,
    utility: workspaces.filter((w) => w.tenant_type !== "landlord").length,
  };
  const scroll = workspaces.length >= 5;

  return (
    <section id="workspaces" className="scroll-mt-24 py-16 sm:py-20">
      <Reveal className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-power">
          {tr(lang, "Live on IJAARO", "Ku shaqeeya IJAARO")}
        </p>
        <h2 className="mt-3 font-display text-3xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-[2.5rem]">
          {tr(lang, "Organisations already using ", "Hay'adaha horey u isticmaala ")}
          <span className="text-brand-teal dark:text-brand-lime">IJAARO</span>
        </h2>
        <p className="mt-4 text-[15px] text-muted-foreground">
          {tr(
            lang,
            `${counts.landlord} landlord and ${counts.utility} utility workspaces run their operations here — each in its own secure, branded space.`,
            `${counts.landlord} mulkiile iyo ${counts.utility} shirkadood oo adeeg ayaa halkan ka maamula hawlahooda — mid walba meel u gaar ah oo ammaan ah.`,
          )}
        </p>
      </Reveal>

      {scroll ? (
        <div className="group relative mt-10 overflow-hidden">
          <div className="animate-marquee-right flex w-max gap-4 py-3 group-hover:[animation-play-state:paused]">
            {[...workspaces, ...workspaces].map((ws, i) => (
              <div key={`${ws.tenant_key}-${i}`} aria-hidden={i >= workspaces.length || undefined}>
                <WorkspaceChip ws={ws} lang={lang} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mx-auto mt-10 flex max-w-5xl flex-wrap justify-center gap-4 px-4 sm:px-6">
          {workspaces.map((ws, i) => (
            <Reveal key={ws.tenant_key} delay={i * 80} variant="zoom">
              <WorkspaceChip ws={ws} lang={lang} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}

/** Listed + available homes across active landlord workspaces. */
export function FeaturedListings({
  lang,
  listings,
  covers,
}: {
  lang: Lang;
  listings: FeaturedListing[];
  covers: Record<string, string>;
}) {
  if (listings.length === 0) return null;
  return (
    <section id="listings" className="scroll-mt-24 bg-muted/60 py-20 dark:bg-white/[0.02] sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-power">
              {tr(lang, "Available now", "Hadda diyaar ah")}
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-[2.5rem]">
              {tr(lang, "Homes listed by our landlords", "Guryaha ay soo bandhigeen mulkiilayaashayada")}
            </h2>
            <p className="mt-3 text-[15px] text-muted-foreground">
              {tr(
                lang,
                "Open a listing on the landlord's own site to see details and apply.",
                "Fur guri si aad u aragto faahfaahinta oo aad u codsato bogga mulkiilaha.",
              )}
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-power/10 px-3.5 py-1.5 text-[13px] font-bold text-[#c96a00] dark:text-brand-power">
            <span className="h-2 w-2 rounded-full bg-brand-power animate-blink" />
            {listings.length} {tr(lang, listings.length === 1 ? "home available" : "homes available", "guri oo bannaan")}
          </span>
        </Reveal>

        <div className="-mx-4 mt-10 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
          {listings.map((p, i) => {
            const title = p.name?.trim() || formatPropertyTypeLabel(p.property_type);
            const place = [p.district, p.city].filter(Boolean).join(", ");
            return (
              <Reveal key={p.id} delay={(i % 4) * 90} className="w-[80%] shrink-0 snap-start sm:w-auto">
                <TiltCard max={5} className="h-full">
                  <a
                    href={listingHref(p.tenant_key, p.id)}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow duration-300 hover:shadow-xl dark:border-white/10 dark:bg-[#08201c]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <PropertyCoverImage
                        url={covers[p.id] ?? null}
                        alt={`${title} cover photo`}
                        className="h-full w-full"
                        imgClassName="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-brand-teal shadow">
                        {formatPropertyTypeLabel(p.property_type)}
                      </span>
                      <span className="absolute bottom-3 right-3 rounded-xl bg-brand-power px-3 py-1.5 font-display text-[14px] font-extrabold text-white shadow-lg">
                        {rent(p.rent_amount, p.currency)}
                        <span className="text-[11px] font-semibold opacity-85">/{tr(lang, "mo", "bil")}</span>
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="line-clamp-1 font-display text-[16px] font-bold text-foreground">{title}</h3>
                      {place ? (
                        <p className="mt-1 inline-flex items-center gap-1 text-[13px] text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-power" />
                          <span className="line-clamp-1">{place}</span>
                        </p>
                      ) : null}
                      <div className="mt-auto flex items-center gap-2 border-t border-border pt-3 dark:border-white/10">
                        <WorkspaceLogo
                          ws={{ name: p.tenant_name, logo_url: p.tenant_logo_url, accent_color: null }}
                          className="h-7 w-7 rounded-lg text-[10px]"
                        />
                        <span className="line-clamp-1 flex-1 text-[12px] font-semibold text-muted-foreground">
                          {p.tenant_name}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-brand-teal transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 dark:text-brand-lime" />
                      </div>
                    </div>
                  </a>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
