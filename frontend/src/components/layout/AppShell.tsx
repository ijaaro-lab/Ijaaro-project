import { Suspense, useEffect, useId, useState } from "react";
import { NavLink, Outlet, useLocation, Link, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronsUpDown,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import { BrandLockup } from "@/components/brand/BrandMark";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { UserAvatar } from "@/components/ui/user-avatar";
import {
  navForRole,
  navItemIsActive,
  navLinkUsesExactEnd,
  type NavItem,
} from "@/components/layout/appShellNav";
import {
  readTenantSlugFromHost,
  readTenantSlugFromSearch,
  tenantSearchSuffix,
  tenantWorkspacePath,
} from "@/lib/tenant";
import { brandingString } from "@/lib/uploadImage";
import { cn } from "@/lib/utils";
import type { AppRole } from "@/types/database";
import type { UtilityKind } from "@/pages/utility/shared";

function utilityPageTitle(pathname: string, kind: UtilityKind): string | null {
  const base = `/app/${kind}`;
  if (pathname !== base && !pathname.startsWith(`${base}/`)) return null;
  const label = kind === "water" ? "Water" : "Electricity";
  if (pathname.startsWith(`${base}/customers`)) return "Customers";
  if (pathname.startsWith(`${base}/staff`)) return "Staff";
  if (pathname.startsWith(`${base}/finance`)) return "Finance & Payments";
  if (pathname.startsWith(`${base}/meters`)) return "Finance & Payments";
  if (pathname.startsWith(`${base}/readings`)) return "Finance & Payments";
  if (pathname.startsWith(`${base}/bills`)) return "Finance & Payments";
  if (pathname.startsWith(`${base}/payments`)) return "Finance & Payments";
  if (pathname.startsWith(`${base}/reports`)) return "Finance & Payments";
  if (pathname.startsWith(`${base}/my-bills`)) return `My ${label.toLowerCase()} bills`;
  if (pathname.startsWith(`${base}/my-payments`)) return `My ${label.toLowerCase()} payments`;
  return "Overview";
}

function pageTitle(pathname: string, isSuperAdmin: boolean) {
  if (pathname.startsWith("/app/account")) return "Account";
  if (pathname.startsWith("/app/branding")) return "Company Settings";
  if (pathname.startsWith("/app/admin/tenants")) return "Tenants";
  if (pathname.startsWith("/app/admin/properties")) return "Properties";
  if (pathname.startsWith("/app/admin/water")) return "Water";
  if (pathname.startsWith("/app/admin/electricity")) return "Electricity";
  if (pathname.startsWith("/app/admin/payments")) return "Payments";
  if (pathname.startsWith("/app/admin/reports")) return "Reports";
  if (pathname.startsWith("/app/admin/audit")) return "Audit history";
  if (pathname === "/app/admin" || pathname === "/app/admin/") return "Overview";
  if (pathname.startsWith("/app/admin")) return "Platform dashboard";
  if (pathname.startsWith("/app/landlord/properties")) return "Properties";
  if (pathname.startsWith("/app/landlord/staff")) return "Staff";
  if (pathname.startsWith("/app/landlord/tenancies")) return "Tenancies & Rent";
  if (pathname.startsWith("/app/landlord/renters")) return "Tenancies & Rent";
  if (pathname.startsWith("/app/landlord/applications")) return "Applications";
  if (pathname.startsWith("/app/landlord/payments")) return "Tenancies & Rent";
  if (pathname.startsWith("/app/landlord")) return "Overview";
  if (pathname.startsWith("/app/renter/browse")) return "Browse listings";
  if (pathname.startsWith("/app/renter/payments")) return "Rent payments";
  if (pathname.startsWith("/app/renter")) return "Overview";
  const waterTitle = utilityPageTitle(pathname, "water");
  if (waterTitle) return waterTitle;
  const electricityTitle = utilityPageTitle(pathname, "electricity");
  if (electricityTitle) return electricityTitle;
  if (isSuperAdmin) return "Platform console";
  return "Workspace";
}

function roleDisplay(isSuperAdmin: boolean, role: AppRole | null): string {
  if (isSuperAdmin) return "Super Admin";
  if (!role) return "Member";
  if (role === "utility_admin" || role === "landlord_admin") return "Admin";
  return role.replace(/_/g, " ");
}

/** Shown only if a page chunk was not preloaded yet (rare: chunks warm up on idle). */
function OutletFallback() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-32 animate-pulse rounded-3xl bg-muted dark:bg-white/[0.04]" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-muted dark:bg-white/[0.04]" />
        ))}
      </div>
    </div>
  );
}

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const mobileNavId = useId();
  const {
    profile,
    primaryRole,
    isSuperAdmin,
    activeMembership,
    signOut,
    memberships,
    setActiveMembershipId,
    refreshMemberships,
    refreshProfile,
  } = useAuth();
  const nav = navForRole(primaryRole, isSuperAdmin, activeMembership);
  const title = pageTitle(location.pathname, isSuperAdmin);
  const displayName = profile?.full_name || profile?.email || "User";
  const roleLabel = roleDisplay(isSuperAdmin, primaryRole);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileNavOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileNavOpen]);

  const handleSignOut = async () => {
    const slug =
      activeMembership?.tenant.slug ||
      activeMembership?.tenant.subdomain ||
      readTenantSlugFromSearch(location.search) ||
      readTenantSlugFromHost() ||
      "";
    const hostSlug = readTenantSlugFromHost();
    await signOut();
    if (hostSlug) {
      navigate("/", { replace: true });
      return;
    }
    if (slug && !isSuperAdmin) {
      navigate(tenantWorkspacePath(slug), { replace: true });
      return;
    }
    navigate("/", { replace: true });
  };

  const branding = (activeMembership?.tenant.branding ?? {}) as Record<string, unknown>;
  const tenantLogo = brandingString(branding, "logo_url");
  const tenantDisplay =
    brandingString(branding, "display_name") || activeMembership?.tenant.name || "";

  const tenantSearch = tenantSearchSuffix(activeMembership?.tenant.slug);
  const tenantType = activeMembership?.tenant.tenant_type;
  const workspaceKindLabel =
    tenantType === "landlord"
      ? "Landlord workspace"
      : tenantType === "water_company"
        ? "Water company"
        : tenantType === "electricity_company"
          ? "Electricity company"
          : roleLabel;
  const canAddProperty =
    !isSuperAdmin &&
    tenantType === "landlord" &&
    (activeMembership?.role === "landlord_admin" || activeMembership?.role === "landlord_staff");
  const todayLabel = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([refreshMemberships(), refreshProfile()]);
    } finally {
      setRefreshing(false);
    }
  };

  const navClass = (isActive: boolean) =>
    cn(
      "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium text-muted-foreground transition-all duration-200 hover:translate-x-0.5 hover:bg-muted hover:text-foreground dark:hover:bg-white/5",
      isActive &&
        "bg-brand-green/10 font-semibold text-brand-green hover:translate-x-0 hover:bg-brand-green/10 hover:text-brand-green before:absolute before:-left-3 before:top-1/2 before:h-5 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-brand-power dark:bg-brand-lime/10 dark:text-brand-lime dark:hover:bg-brand-lime/10 dark:hover:text-brand-lime dark:before:bg-brand-power",
    );

  const mainNav = nav.filter(
    (item) => item.to !== "/app/account" && item.to !== "/app/branding",
  );
  const navSections = isSuperAdmin
    ? mainNav.reduce<{ section: string; items: NavItem[] }[]>((acc, item) => {
        const section = item.section ?? "Menu";
        const last = acc[acc.length - 1];
        if (last && last.section === section) last.items.push(item);
        else acc.push({ section, items: [item] });
        return acc;
      }, [])
    : [{ section: "", items: mainNav }];

  const showBranding = nav.some((item) => item.to === "/app/branding");

  const sidebarBody = (
    <>
      <div className="relative shrink-0 px-4 pb-3 pt-4">
        {tenantLogo && !isSuperAdmin ? (
          <img
            src={tenantLogo}
            alt={tenantDisplay || "Workspace"}
            className="h-9 w-auto max-w-full object-contain object-left"
          />
        ) : (
          <BrandLockup className="h-9" />
        )}
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-sidebar-border bg-background px-2.5 py-2 dark:bg-white/[0.03]">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-green text-[11px] font-bold text-white dark:bg-brand-lime dark:text-[#04120a]">
            {(isSuperAdmin ? "IJ" : (tenantDisplay || "WS")).slice(0, 2).toUpperCase()}
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[12px] font-semibold text-foreground">
              {isSuperAdmin ? "IJAARO Platform" : tenantDisplay || "Workspace"}
            </span>
            <span className="block truncate text-[10px] text-muted-foreground">
              {isSuperAdmin ? "Super Admin console" : workspaceKindLabel}
            </span>
          </span>
          {memberships.length > 1 && !isSuperAdmin ? (
            <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />
          ) : null}
        </div>
      </div>

      <nav
        className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden px-3 py-2"
        aria-label="Primary"
      >
        {!isSuperAdmin ? (
          <p className="-mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/70">
            Main
          </p>
        ) : null}
        {navSections.map((group) => (
          <div key={group.section || "main"} className="space-y-1">
            {group.section ? (
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/70">
                {group.section}
              </p>
            ) : null}
            {group.items.map((item) => {
              const active = navItemIsActive(item, location.pathname);
              return (
                <NavLink
                  key={item.to}
                  to={`${item.to}${tenantSearch}`}
                  end={navLinkUsesExactEnd(item.to) && !item.activePrefixes?.length}
                  aria-current={active ? "page" : undefined}
                  className={() => navClass(active)}
                  onClick={() => setMobileNavOpen(false)}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="relative shrink-0 space-y-1 border-t border-sidebar-border p-3">
        {showBranding && (
          <NavLink
            to={`/app/branding${tenantSearch}`}
            className={() =>
              navClass(navItemIsActive({ to: "/app/branding", label: "Company Settings", icon: Settings }, location.pathname))
            }
            onClick={() => setMobileNavOpen(false)}
          >
            <Settings className="h-4 w-4 shrink-0" />
            Company Settings
          </NavLink>
        )}
        <NavLink
          to={`/app/account${tenantSearch}`}
          className={() =>
            navClass(navItemIsActive({ to: "/app/account", label: "Account", icon: UserRound }, location.pathname))
          }
          onClick={() => setMobileNavOpen(false)}
        >
          <UserRound className="h-4 w-4 shrink-0" />
          Account
        </NavLink>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-500"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Sign out
        </button>
      </div>
    </>
  );

  const sidebarSurface = sidebarBody;

  return (
    <div className="flex h-svh overflow-hidden bg-background">
      {/* Desktop sidebar (hidden only under md via max-md) */}
      <aside className="relative hidden h-full w-[248px] shrink-0 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex">
        {sidebarSurface}
      </aside>

      {/* Mobile drawer */}
      {mobileNavOpen ? (
        <div className="fixed inset-0 z-40 md:hidden" role="presentation">
          <button
            type="button"
            className="absolute inset-0 bg-[#020817]/60 backdrop-blur-sm"
            aria-label="Close navigation menu"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside
            id={mobileNavId}
            className="animate-fade-up relative flex h-full w-[min(264px,85vw)] flex-col overflow-hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-xl"
            aria-label="Workspace navigation"
          >
            {sidebarSurface}
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/90 px-3 backdrop-blur-md sm:gap-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground md:hidden"
              aria-expanded={mobileNavOpen}
              aria-controls={mobileNavId}
              aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMobileNavOpen((o) => !o)}
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg font-bold tracking-tight text-foreground">{title}</h1>
              <p className="truncate text-[11px] text-muted-foreground">
                {todayLabel}
                {isSuperAdmin
                  ? " · Secure tenant provisioning & audit oversight"
                  : activeMembership
                    ? ` · ${tenantDisplay || activeMembership.tenant.name}`
                    : ""}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {memberships.length > 1 && !isSuperAdmin && (
              <select
                className="h-9 max-w-[9.5rem] rounded-full border border-border bg-card px-3 text-[13px] sm:max-w-[14rem] dark:border-white/10"
                value={activeMembership?.id ?? ""}
                onChange={(e) => setActiveMembershipId(e.target.value || null)}
                aria-label="Switch workspace membership"
              >
                {memberships.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.tenant.name} ({m.role})
                  </option>
                ))}
              </select>
            )}

            {canAddProperty ? (
              <Link to={`/app/landlord/properties/new${tenantSearch}`} className="hidden sm:inline-flex">
                <Button size="sm" className="h-9 rounded-full px-4">
                  <Plus className="h-4 w-4" />
                  Add property
                </Button>
              </Link>
            ) : null}

            <div className="flex items-center gap-1.5">
              <ThemeToggle />
              <button
                type="button"
                onClick={() => void onRefresh()}
                disabled={refreshing}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:text-foreground disabled:opacity-60 dark:border-white/10 dark:bg-white/5"
                title="Refresh"
                aria-label="Refresh"
              >
                <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
              </button>
              <button
                type="button"
                className="relative hidden h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:text-foreground sm:flex dark:border-white/10 dark:bg-white/5"
                title="Notifications"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                <span className="animate-blink absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-red-500" />
              </button>
            </div>

            <div className="hidden h-8 w-px bg-border sm:block" />

            <Link
              to={`/app/account${tenantSearch}`}
              className="flex items-center gap-3 rounded-xl py-1.5 pl-1 pr-1.5 transition hover:bg-muted/60"
            >
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold leading-tight text-foreground">
                  {displayName}
                </p>
                <p className="text-[11px] capitalize leading-tight text-muted-foreground">
                  {roleLabel}
                </p>
              </div>
              <UserAvatar
                name={profile?.full_name}
                email={profile?.email}
                avatarUrl={profile?.avatar_url}
                size="md"
                className="ring-border"
              />
            </Link>
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-background p-4 sm:p-6">
          <div key={location.pathname} className="animate-fade-up mx-auto w-full max-w-6xl">
            <Suspense fallback={<OutletFallback />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
