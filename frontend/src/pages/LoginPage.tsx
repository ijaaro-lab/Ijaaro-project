import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowRight,
  Building2,
  Droplets,
  Eye,
  EyeOff,
  Globe,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { BrandLockup } from "@/components/brand/BrandMark";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LangToggle, tr, useLang } from "@/lib/i18n";
import { brandingString } from "@/lib/landingTemplates";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import {
  hasPlatformAdminAccess,
  hasTenantWorkspaceAccess,
  isPlatformSuperAdmin,
  tenantPortalAccessDenial,
  workspaceAppHomePath,
} from "@/lib/roles";
import {
  readTenantSlugFromHost,
  slugifyTenantName,
  tenantBaseDomain,
  tenantSearchSuffix,
  tenantSubdomainLabel,
  tenantWorkspaceUrl,
  usesTenantSearchParam,
} from "@/lib/tenant";
import { cn } from "@/lib/utils";
import type { AppRole, Tenant, TenantMembership, TenantType } from "@/types/database";

const SLIDES = [
  {
    en: ["One login.", "Every workspace you belong to."],
    so: ["Hal gelitaan.", "Workspace kasta oo aad ka tirsan tahay."],
    bodyEn:
      "Membership — not the URL — decides what you can see. Switch between landlord and utility workspaces in one tap.",
    bodySo:
      "Xubinnimada — ma aha URL-ka — ayaa go'aamisa waxaad aragto. U kala gudub workspace-yada hal taabasho.",
  },
  {
    en: ["Rent, water & power.", "Reviewed in one place."],
    so: ["Kiro, biyo & koronto.", "Hal meel lagu hubiyo."],
    bodyEn: "Approve rent, capture meter readings and review payments without switching tools.",
    bodySo: "Ansixi kirada, qor akhrinta mitirka oo hubi lacag-bixinta adigoon qalab kale isticmaalin.",
  },
  {
    en: ["Your data stays yours.", "Isolated by design."],
    so: ["Xogtaadu adigaa iska leh.", "Go'doon laga bilaabo naqshadda."],
    bodyEn: "Row-level security and role checks keep every company's records separate.",
    bodySo: "Row-level security iyo hubinta doorka ayaa kala ilaaliya xogta shirkad kasta.",
  },
];

function WorkspaceChip({
  icon: Icon,
  color,
  name,
  kind,
}: {
  icon: typeof Building2;
  color: string;
  name: string;
  kind: string;
}) {
  return (
    <span className="flex items-center gap-2.5 text-left">
      <span
        className="flex h-8 w-8 items-center justify-center rounded-lg"
        style={{ background: `${color}22`, color }}
      >
        <Icon className="h-4 w-4" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[10px] text-muted-foreground">{name}</span>
        <span className="text-[13px] font-semibold text-foreground">{kind}</span>
      </span>
    </span>
  );
}

/** Google "G" mark in its official four brand colours. */
function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}

/** Set before leaving for Google so the return trip re-runs the membership check. */
const OAUTH_RETURN_KEY = "ijaaro-oauth-return";

function FieldLabel({ htmlFor, children, aside }: { htmlFor: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-1.5 flex items-center justify-between">
      <label htmlFor={htmlFor} className="text-[12px] font-semibold text-foreground">
        {children}
      </label>
      {aside}
    </div>
  );
}

type WorkspacePreview = {
  name: string;
  slug: string;
  tenant_type: TenantType;
  branding: Record<string, unknown>;
};

export function LoginPage() {
  const {
    signIn,
    signOut,
    session,
    loading,
    isSuperAdmin,
    memberships,
    setActiveMembershipId,
    refreshMemberships,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const tenantSlug =
    params.get("tenant")?.trim().toLowerCase() || readTenantSlugFromHost() || null;
  const isPlatformLogin = !tenantSlug;
  const [lang] = useLang();
  const [audience, setAudience] = useState<"staff" | "renter">("staff");
  const [workspaceInput, setWorkspaceInput] = useState("");
  const [slide, setSlide] = useState(0);
  const [email, setEmail] = useState(() => params.get("email")?.trim() ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [workspace, setWorkspace] = useState<WorkspacePreview | null>(null);
  const notice = (location.state as { notice?: string } | null)?.notice ?? null;

  useEffect(() => {
    if (!tenantSlug) {
      setWorkspace(null);
      return;
    }
    let cancelled = false;
    void (async () => {
      const { data } = await supabase.rpc("resolve_tenant_workspace", {
        p_key: tenantSlug,
      });
      if (!cancelled && data) {
        setWorkspace(data as WorkspacePreview);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [tenantSlug]);

  const destinationAfterAuth = (
    rows?: Array<TenantMembership & { tenant: Tenant }>,
    opts?: { superAdmin?: boolean },
  ) => {
    const next = params.get("next")?.trim();
    if (next && next.startsWith("/") && !next.startsWith("//")) return next;
    const from = (location.state as { from?: string } | null)?.from;
    if (from && from.startsWith("/") && !from.startsWith("//")) return from;
    const superAdmin = opts?.superAdmin ?? isSuperAdmin;
    if (superAdmin && !tenantSlug) return "/app/admin";

    const source = rows ?? memberships;
    if (tenantSlug) {
      const match = source.find(
        (m) => m.tenant.slug === tenantSlug || m.tenant.subdomain === tenantSlug,
      );
      if (match) return workspaceAppHomePath(match);
      return `/app${tenantSearchSuffix(tenantSlug)}`;
    }

    const first = source[0];
    if (first) return workspaceAppHomePath(first);
    return "/app";
  };

  useEffect(() => {
    if (!tenantSlug || memberships.length === 0) return;
    const match = memberships.find(
      (m) => m.tenant.slug === tenantSlug || m.tenant.subdomain === tenantSlug,
    );
    if (match) setActiveMembershipId(match.id);
  }, [tenantSlug, memberships, setActiveMembershipId]);

  useEffect(() => {
    if (loading || !session || !isPlatformLogin) return;
    if (memberships.length === 0) return;
    if (!hasPlatformAdminAccess(memberships, isSuperAdmin)) {
      void signOut();
      setError(
        "Platform login is only for Super Admin and tenant admins. Use your workspace URL for member access.",
      );
    }
  }, [
    loading,
    session,
    isPlatformLogin,
    memberships,
    isSuperAdmin,
    signOut,
  ]);

  const loadMembershipsNow = async () => {
    const { data } = await supabase
      .from("tenant_memberships")
      .select("*, tenant:tenants(*)")
      .eq("status", "active");

    return ((data ?? []) as Array<TenantMembership & { tenant: Tenant | Tenant[] | null }>)
      .map((row) => {
        const tenant = Array.isArray(row.tenant) ? row.tenant[0] : row.tenant;
        return { ...row, tenant } as TenantMembership & { tenant: Tenant };
      })
      .filter((r) => r.tenant);
  };

  const assertAllowed = (
    rows: Array<TenantMembership & { tenant: Tenant }>,
  ): string | null => {
    const superAdmin = rows.some(
      (m) =>
        m.role === "super_admin" &&
        m.tenant.tenant_type === "platform" &&
        m.tenant.status === "active",
    );

    if (isPlatformLogin) {
      if (!hasPlatformAdminAccess(rows, superAdmin)) {
        return "Platform login is only for Super Admin and tenant admins. Use your workspace URL for member access.";
      }
      return null;
    }

    // Tenant login: Super Admin must use /login (platform), never tenant portals.
    if (superAdmin || isPlatformSuperAdmin(rows)) {
      return "This account is not registered.";
    }

    if (!hasTenantWorkspaceAccess(rows, tenantSlug!)) {
      return (
        tenantPortalAccessDenial(rows, tenantSlug!, workspace?.name) ||
        "This account is not registered."
      );
    }
    return null;
  };

  useEffect(() => {
    const id = window.setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 5200);
    return () => window.clearInterval(id);
  }, []);

  /** Typed workspace on the platform login → open that workspace's own sign-in page. */
  const workspaceKey = (() => {
    const base = tenantBaseDomain();
    let raw = workspaceInput.trim().toLowerCase();
    if (base && raw.endsWith(`.${base}`)) raw = raw.slice(0, -(base.length + 1));
    if (raw.endsWith(".localhost")) raw = raw.slice(0, -".localhost".length);
    return raw ? slugifyTenantName(raw) : "";
  })();

  const goToWorkspaceLogin = (key: string) => {
    const emailPart = email.trim() ? `&email=${encodeURIComponent(email.trim())}` : "";
    if (usesTenantSearchParam()) {
      navigate(`/login?tenant=${encodeURIComponent(key)}${emailPart}`);
      return;
    }
    const root = tenantWorkspaceUrl(key).replace(/\/$/, "");
    window.location.assign(`${root}/login${emailPart ? `?${emailPart.slice(1)}` : ""}`);
  };

  const signInWithGoogle = async () => {
    setError(null);
    setGoogleBusy(true);
    try {
      window.sessionStorage.setItem(OAUTH_RETURN_KEY, "1");
    } catch {
      /* storage blocked: the platform membership check still runs */
    }
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        // Come back to this same login page (same workspace subdomain, same ?tenant / ?next).
        redirectTo: `${window.location.origin}/login${window.location.search}`,
        queryParams: { prompt: "select_account" },
      },
    });
    if (oauthError) {
      window.sessionStorage.removeItem(OAUTH_RETURN_KEY);
      setGoogleBusy(false);
      setError(oauthError.message);
    }
  };

  // Back from Google: apply the same membership rules as password sign-in.
  useEffect(() => {
    if (loading || !session) return;
    let pending = false;
    try {
      pending = window.sessionStorage.getItem(OAUTH_RETURN_KEY) === "1";
    } catch {
      pending = false;
    }
    if (!pending) return;
    window.sessionStorage.removeItem(OAUTH_RETURN_KEY);
    const denied = assertAllowed(memberships);
    if (denied) {
      void signOut();
      setError(denied);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, session, memberships]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isPlatformLogin && workspaceKey) {
      goToWorkspaceLogin(workspaceKey);
      return;
    }
    setSubmitting(true);
    setError(null);
    const result = await signIn(email.trim(), password);
    if (result.error) {
      setSubmitting(false);
      setError(result.error);
      return;
    }

    const rows = await loadMembershipsNow();
    await refreshMemberships();
    const denied = assertAllowed(rows);
    if (denied) {
      await signOut();
      setSubmitting(false);
      setError(denied);
      return;
    }

    const superAdmin = rows.some(
      (m) =>
        m.role === ("super_admin" as AppRole) &&
        m.tenant.tenant_type === "platform" &&
        m.tenant.status === "active",
    );
    if (tenantSlug) {
      const match = rows.find(
        (m) => m.tenant.slug === tenantSlug || m.tenant.subdomain === tenantSlug,
      );
      if (match) setActiveMembershipId(match.id);
    }

    setSubmitting(false);
    navigate(destinationAfterAuth(rows, { superAdmin }));
  };

  const sessionAllowedHere = isPlatformLogin
    ? hasPlatformAdminAccess(memberships, isSuperAdmin)
    : Boolean(tenantSlug && hasTenantWorkspaceAccess(memberships, tenantSlug));

  if (!loading && session && sessionAllowedHere) {
    return <Navigate to={destinationAfterAuth()} replace />;
  }


  const branding = workspace?.branding ?? {};
  const tenantDisplay =
    brandingString(branding, "display_name") || workspace?.name || tenantSlug;
  const tenantLogo = brandingString(branding, "logo_url");
  const accent = brandingString(branding, "accent_color");
  /** Tenant portals keep their brand accent; the platform uses IJAARO green. */
  const ctaStyle = tenantSlug && accent ? { backgroundColor: accent, color: "#ffffff" } : undefined;
  const homeHref = tenantSlug ? tenantWorkspaceUrl(tenantSlug) : "/";
  const current = SLIDES[slide];
  const typedWorkspace = isPlatformLogin && Boolean(workspaceKey);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* ---------- Left: brand panel with the hero scene ---------- */}
      <aside className="relative hidden w-[52%] shrink-0 flex-col overflow-hidden bg-brand-teal p-10 text-white lg:flex">
        <div className="bg-grid-on-dark pointer-events-none absolute inset-0" aria-hidden />
        <div
          className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-brand-power"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-10 -right-10 h-72 w-72 rounded-full border-2 border-dashed border-white/25 animate-spin-slow"
          aria-hidden
        />

        <Link to={homeHref} className="relative z-10 inline-flex w-fit">
          {tenantLogo ? (
            <img
              src={tenantLogo}
              alt={tenantDisplay || "Workspace"}
              className="h-10 w-auto max-w-[220px] object-contain"
            />
          ) : (
            <BrandLockup tone="light" className="h-14" />
          )}
        </Link>

        <div className="relative z-0 flex flex-1 items-center justify-center py-4">
          <div className="relative w-full max-w-[640px]">
            <img
              src="/brand/hero-scene.webp"
              width={1536}
              height={1024}
              alt=""
              decoding="async"
              draggable={false}
              className="animate-float-slow h-auto w-full select-none drop-shadow-[0_30px_40px_rgba(0,0,0,0.35)]"
            />
            <div className="animate-float absolute left-[-2%] top-[6%] rounded-2xl border border-border bg-card px-3 py-2 shadow-xl dark:border-white/10 dark:bg-[#08201c]">
              <WorkspaceChip
                icon={Building2}
                color="#0a6b5f"
                name={tenantSlug ? tenantDisplay || tenantSlug : "Hodan Properties"}
                kind={tenantSlug ? "Your workspace" : "Landlord"}
              />
            </div>
            <div
              className="animate-float absolute bottom-[8%] right-[-2%] rounded-2xl border border-border bg-card px-3 py-2 shadow-xl dark:border-white/10 dark:bg-[#08201c]"
              style={{ animationDelay: "1.2s" }}
            >
              <WorkspaceChip icon={Droplets} color="#14a08b" name="Banadir Water" kind="Water company" />
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <div key={slide} className="animate-fade-up">
            <h2 className="font-display text-[2rem] font-extrabold leading-[1.1] tracking-tight">
              {tr(lang, current.en[0], current.so[0])}
              <br />
              {tr(lang, current.en[1], current.so[1])}
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-white/65">
              {tr(lang, current.bodyEn, current.bodySo)}
            </p>
          </div>
          <div className="mt-6 flex gap-1.5" role="tablist" aria-label="Highlights">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={slide === i}
                aria-label={`Highlight ${i + 1}`}
                onClick={() => setSlide(i)}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-500",
                  slide === i ? "w-8 bg-brand-lime" : "w-2.5 bg-white/25 hover:bg-white/40",
                )}
              />
            ))}
          </div>
        </div>
      </aside>

      {/* ---------- Right: sign-in form ---------- */}
      <main className="relative flex min-h-screen flex-1 flex-col px-5 py-6 sm:px-10">
        <div className="bg-grid pointer-events-none absolute inset-0 lg:hidden" aria-hidden />
        <div className="relative flex items-center justify-between gap-3">
          <Link to={homeHref} className="lg:invisible">
            {tenantLogo ? (
              <img
                src={tenantLogo}
                alt={tenantDisplay || "Workspace"}
                className="h-9 w-auto max-w-[180px] object-contain"
              />
            ) : (
              <BrandLockup className="h-9" />
            )}
          </Link>
          <div className="flex items-center gap-2">
            <LangToggle />
            <ThemeToggle />
          </div>
        </div>

        <div className="relative flex flex-1 items-center justify-center py-8">
          <div className="animate-fade-up relative w-full max-w-[460px] overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-[0_24px_60px_-30px_rgba(2,73,66,0.45)] sm:p-8 dark:border-white/10 dark:bg-[#08201c]">
            <div className="absolute inset-x-0 top-0 flex h-1.5" aria-hidden>
              <span className="w-3/4 bg-brand-teal dark:bg-brand-lime" />
              <span className="w-1/4 bg-brand-power" />
            </div>
            <h1 className="font-display text-[2rem] font-extrabold tracking-tight text-foreground">
              {tr(lang, "Welcome back", "Ku soo dhowow")}{" "}
              <span className="inline-block origin-[70%_70%] animate-[ij-wiggle_1.2s_ease-in-out_2]">
                👋
              </span>
            </h1>
            <p className="mt-1.5 text-[14px] text-muted-foreground">
              {tenantSlug
                ? tr(
                    lang,
                    `Sign in to the ${tenantDisplay} workspace.`,
                    `Gal workspace-ka ${tenantDisplay}.`,
                  )
                : tr(
                    lang,
                    "Sign in to your IJAARO workspace to manage rent, readings and bills.",
                    "Gal workspace-kaaga IJAARO si aad u maamusho kirada, akhrinta iyo biilasha.",
                  )}
            </p>

            {tenantSlug ? (
              <div
                className="mt-6 grid grid-cols-2 rounded-xl border border-border bg-muted p-1 text-[13px] font-semibold dark:border-white/10 dark:bg-white/[0.04]"
                role="tablist"
                aria-label="Account type"
              >
                {(
                  [
                    ["staff", tr(lang, "Staff / Owner", "Shaqaale / Mulkiile")],
                    ["renter", tr(lang, "Renter / Customer", "Kireyste / Macmiil")],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={audience === key}
                    onClick={() => setAudience(key)}
                    className={cn(
                      "rounded-lg py-2 transition-all duration-300",
                      audience === key
                        ? "bg-card text-foreground shadow-sm dark:bg-white/10"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-brand-green/30 bg-brand-green/10 px-3 py-1 text-[12px] font-semibold text-brand-green dark:border-brand-lime/30 dark:text-brand-lime">
                <ShieldCheck className="h-3.5 w-3.5" />
                {tr(lang, "Platform admin sign in", "Gelitaanka maamulaha madasha")}
              </div>
            )}

            {!isSupabaseConfigured && (
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
                Configure Supabase environment variables before signing in.
              </div>
            )}

            {notice && (
              <p
                role="status"
                className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100"
              >
                {notice}
              </p>
            )}

            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              disabled={googleBusy || submitting || !isSupabaseConfigured}
              className="group mt-5 flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-border bg-card text-[14px] font-semibold text-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-teal/40 hover:shadow-md active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 dark:border-white/15 dark:bg-white/[0.04] dark:hover:border-brand-lime/50"
            >
              {googleBusy ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <GoogleIcon className="h-5 w-5 transition-transform group-hover:scale-110" />
              )}
              {tr(lang, "Continue with Google", "Ku gal Google")}
            </button>

            <div className="mt-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              <span className="h-px flex-1 bg-border dark:bg-white/10" />
              {tr(lang, "or with email", "ama iimayl")}
              <span className="h-px flex-1 bg-border dark:bg-white/10" />
            </div>

            <form className="mt-5 space-y-4" onSubmit={(e) => void onSubmit(e)}>
              <div>
                <FieldLabel htmlFor="login-workspace">
                  {tr(lang, "Workspace", "Workspace")}
                  {isPlatformLogin ? (
                    <span className="ml-1 font-normal text-muted-foreground">
                      {tr(lang, "(optional)", "(ikhtiyaari)")}
                    </span>
                  ) : null}
                </FieldLabel>
                <div className="flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-3 transition focus-within:border-brand-water focus-within:ring-2 focus-within:ring-brand-water/20 dark:border-white/10 dark:bg-white/[0.03]">
                  <Globe className="h-4 w-4 shrink-0 text-muted-foreground" />
                  {tenantSlug ? (
                    <input
                      id="login-workspace"
                      readOnly
                      value={tenantSubdomainLabel(tenantSlug)}
                      className="font-mono-num min-w-0 flex-1 bg-transparent text-[13px] text-foreground outline-none"
                    />
                  ) : (
                    <>
                      <input
                        id="login-workspace"
                        type="text"
                        autoComplete="off"
                        spellCheck={false}
                        placeholder="your-company"
                        value={workspaceInput}
                        onChange={(e) => setWorkspaceInput(e.target.value)}
                        disabled={submitting}
                        className="font-mono-num min-w-0 flex-1 bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground"
                      />
                      {tenantBaseDomain() ? (
                        <span className="font-mono-num shrink-0 rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground dark:bg-white/5">
                          .{tenantBaseDomain()}
                        </span>
                      ) : null}
                    </>
                  )}
                </div>
                {typedWorkspace ? (
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    {tr(
                      lang,
                      "We'll open that workspace's own sign-in page.",
                      "Waxaan furi doonnaa bogga gelitaanka workspace-kaas.",
                    )}
                  </p>
                ) : null}
              </div>

              <div>
                <FieldLabel htmlFor="login-email">
                  {isPlatformLogin
                    ? tr(lang, "Admin email", "Iimaylka maamulaha")
                    : tr(lang, "Email address", "Cinwaanka iimaylka")}
                </FieldLabel>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required={!typedWorkspace}
                    placeholder={
                      isPlatformLogin
                        ? "admin@example.com"
                        : audience === "renter"
                          ? "you@example.com"
                          : "name@company.so"
                    }
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={submitting}
                    className="h-11 rounded-xl pl-9 shadow-none focus-visible:ring-brand-water/40 dark:border-white/10 dark:bg-white/[0.03]"
                  />
                </div>
              </div>

              {!typedWorkspace && (
                <div>
                  <FieldLabel htmlFor="login-password">{tr(lang, "Password", "Furaha sirta")}</FieldLabel>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      placeholder={tr(lang, "Enter your password", "Geli furahaaga sirta")}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={submitting}
                      className="h-11 rounded-xl pl-9 pr-10 shadow-none focus-visible:ring-brand-water/40 dark:border-white/10 dark:bg-white/[0.03]"
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <p
                  role="alert"
                  className="animate-pop rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
                >
                  {error}
                </p>
              )}

              <Button
                className="group h-11 w-full rounded-xl text-sm font-bold"
                type="submit"
                disabled={submitting || loading}
                style={ctaStyle}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {tr(lang, "Signing in…", "Waa la galayaa…")}
                  </>
                ) : typedWorkspace ? (
                  <>
                    {tr(lang, "Continue to workspace", "U gudub workspace-ka")}
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </>
                ) : (
                  <>
                    {tr(lang, "Sign in", "Gal")}
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 text-center text-[13px] text-muted-foreground">
              {isPlatformLogin ? (
                <>
                  {tr(lang, "New to IJAARO?", "Ku cusub IJAARO?")}{" "}
                  <Link
                    to="/create-workspace"
                    className="font-semibold text-brand-green underline-offset-2 hover:underline dark:text-brand-lime"
                  >
                    {tr(lang, "Create a workspace →", "Samee workspace →")}
                  </Link>
                </>
              ) : (
                <>
                  <p className="text-[12px]">
                    {tr(
                      lang,
                      "Only active memberships can open this workspace.",
                      "Xubnaha firfircoon oo keliya ayaa furi kara workspace-kan.",
                    )}
                  </p>
                  <p className="mt-2">
                    {tr(lang, "Platform operators:", "Maamulayaasha madasha:")}{" "}
                    <Link
                      to="/login"
                      className="font-semibold text-brand-green underline-offset-2 hover:underline dark:text-brand-lime"
                    >
                      {tr(lang, "Admin sign in", "Gelitaanka maamulaha")}
                    </Link>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        <p className="relative flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-brand-green dark:text-brand-lime" />
          {tr(
            lang,
            "Protected by role-based access and row-level security",
            "Waxaa ilaaliya oggolaanshaha doorka iyo row-level security",
          )}
        </p>
      </main>
    </div>
  );
}
