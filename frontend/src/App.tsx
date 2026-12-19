import { Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "@/auth/AuthProvider";
import {
  ProtectedRoute,
  RoleRoute,
  SuperAdminRoute,
} from "@/auth/ProtectedRoute";
import { AppShell } from "@/components/layout/AppShell";
import { TenantSlugSync } from "@/components/TenantSlugSync";
import { workspaceAppHomePath } from "@/lib/roles";
import { resolveTenantKeyFromLocation } from "@/lib/tenant";
import { lazyPage, preloadPages, whenIdle, type PageGroup } from "@/lib/lazyPage";
import { prefetchLandlordDashboard } from "@/pages/landlord/landlordDashboardData";
import { LandingPage } from "@/pages/LandingPage";
import { LoginPage } from "@/pages/LoginPage";

/* Every page below is its own chunk, downloaded in the background (see PagePreloader). */
const SignupPage = lazyPage("public", () => import("@/pages/SignupPage"), "SignupPage");
const CreateWorkspacePage = lazyPage("public", () => import("@/pages/CreateWorkspacePage"), "CreateWorkspacePage");
const TenantLandingPage = lazyPage("public", () => import("@/pages/TenantLandingPage"), "TenantLandingPage");
const OverviewPage = lazyPage("common", () => import("@/pages/OverviewPage"), "OverviewPage");
const SuperAdminDashboard = lazyPage("admin", () => import("@/pages/admin/SuperAdminDashboard"), "SuperAdminDashboard");
const TenantsPage = lazyPage("admin", () => import("@/pages/admin/TenantsPage"), "TenantsPage");
const TenantDetailPage = lazyPage("admin", () => import("@/pages/admin/TenantDetailPage"), "TenantDetailPage");
const AdminPropertiesPage = lazyPage("admin", () => import("@/pages/admin/AdminPropertiesPage"), "AdminPropertiesPage");
const AdminUtilityOpsPage = lazyPage("admin", () => import("@/pages/admin/AdminUtilityOpsPage"), "AdminUtilityOpsPage");
const AdminPaymentsPage = lazyPage("admin", () => import("@/pages/admin/AdminPaymentsPage"), "AdminPaymentsPage");
const AdminReportsPage = lazyPage("admin", () => import("@/pages/admin/AdminReportsPage"), "AdminReportsPage");
const PlatformVideosPage = lazyPage("admin", () => import("@/pages/admin/PlatformVideosPage"), "PlatformVideosPage");
const AuditPage = lazyPage("admin", () => import("@/pages/admin/AuditPage"), "AuditPage");
const LandlordHome = lazyPage("landlord", () => import("@/pages/landlord/LandlordHome"), "LandlordHome");
const PropertiesPage = lazyPage("landlord", () => import("@/pages/landlord/PropertiesPage"), "PropertiesPage");
const PropertyFormPage = lazyPage("landlord", () => import("@/pages/landlord/PropertyFormPage"), "PropertyFormPage");
const PropertyDetailPage = lazyPage("landlord", () => import("@/pages/landlord/PropertyDetailPage"), "PropertyDetailPage");
const TenanciesPage = lazyPage("landlord", () => import("@/pages/landlord/TenanciesPage"), "TenanciesPage");
const TenancyDetailPage = lazyPage("landlord", () => import("@/pages/landlord/TenancyDetailPage"), "TenancyDetailPage");
const TenanciesRentLayout = lazyPage("landlord", () => import("@/pages/landlord/TenanciesRentLayout"), "TenanciesRentLayout");
const PaymentsReviewPage = lazyPage("landlord", () => import("@/pages/landlord/PaymentsReviewPage"), "PaymentsReviewPage");
const InviteRenterPage = lazyPage("landlord", () => import("@/pages/landlord/InviteRenterPage"), "InviteRenterPage");
const ApplicationsPage = lazyPage("landlord", () => import("@/pages/landlord/ApplicationsPage"), "ApplicationsPage");
const StaffMembersPage = lazyPage("landlord", () => import("@/pages/landlord/StaffMembersPage"), "StaffMembersPage");
const ApplyToRentPage = lazyPage("public", () => import("@/pages/ApplyToRentPage"), "ApplyToRentPage");
const MyApplicationsPage = lazyPage("public", () => import("@/pages/MyApplicationsPage"), "MyApplicationsPage");
const PublicListingDetailPage = lazyPage("public", () => import("@/pages/PublicListingDetailPage"), "PublicListingDetailPage");
const RenterDashboard = lazyPage("renter", () => import("@/pages/renter/RenterDashboard"), "RenterDashboard");
const BrowseListingsPage = lazyPage("renter", () => import("@/pages/renter/BrowseListingsPage"), "BrowseListingsPage");
const ListingDetailPage = lazyPage("renter", () => import("@/pages/renter/ListingDetailPage"), "ListingDetailPage");
const RenterPaymentsPage = lazyPage("renter", () => import("@/pages/renter/RenterPaymentsPage"), "RenterPaymentsPage");
const RenterTenancyPage = lazyPage("renter", () => import("@/pages/renter/RenterTenancyPage"), "RenterTenancyPage");
const UtilityDashboard = lazyPage("utility", () => import("@/pages/utility/UtilityDashboard"), "UtilityDashboard");
const CustomersPage = lazyPage("utility", () => import("@/pages/utility/CustomersPage"), "CustomersPage");
const CustomerDetailPage = lazyPage("utility", () => import("@/pages/utility/CustomerDetailPage"), "CustomerDetailPage");
const FinancePaymentsLayout = lazyPage("utility", () => import("@/pages/utility/FinancePaymentsLayout"), "FinancePaymentsLayout");
const MetersPage = lazyPage("utility", () => import("@/pages/utility/MetersPage"), "MetersPage");
const ReadingsPage = lazyPage("utility", () => import("@/pages/utility/ReadingsPage"), "ReadingsPage");
const BillsPage = lazyPage("utility", () => import("@/pages/utility/BillsPage"), "BillsPage");
const UtilityPaymentsReviewPage = lazyPage("utility", () => import("@/pages/utility/PaymentsReviewPage"), "PaymentsReviewPage");
const ReportsPage = lazyPage("utility", () => import("@/pages/utility/ReportsPage"), "ReportsPage");
const UtilityStaffPage = lazyPage("utility", () => import("@/pages/utility/StaffPage"), "StaffPage");
const CustomerBillsPage = lazyPage("utility", () => import("@/pages/utility/CustomerBillsPage"), "CustomerBillsPage");
const CustomerPaymentsPage = lazyPage("utility", () => import("@/pages/utility/CustomerPaymentsPage"), "CustomerPaymentsPage");
const AccountPage = lazyPage("common", () => import("@/pages/AccountPage"), "AccountPage");
const SetPasswordPage = lazyPage("public", () => import("@/pages/SetPasswordPage"), "SetPasswordPage");
const WorkspaceBrandingPage = lazyPage("common", () => import("@/pages/WorkspaceBrandingPage"), "WorkspaceBrandingPage");

/** Start the chunk for the page being opened right away, in parallel with auth. */
function preloadForCurrentPath() {
  if (typeof window === "undefined") return;
  if (resolveTenantKeyFromLocation()) void TenantLandingPage.preload();
  const path = window.location.pathname;
  const groups: PageGroup[] = [];
  if (path.startsWith("/app")) groups.push("common");
  if (path.startsWith("/app/landlord")) groups.push("landlord");
  if (path.startsWith("/app/renter")) groups.push("renter");
  if (/^\/app\/(water|electricity)/.test(path)) groups.push("utility");
  if (path.startsWith("/app/admin")) groups.push("admin");
  if (groups.length) preloadPages(...groups);
}
preloadForCurrentPath();

/**
 * Warms what the signed-in user (or visitor) will open next: page code for their roles,
 * and the landlord dashboard data, so screens open without a loading state.
 */
function PagePreloader() {
  const { session, loading, isSuperAdmin, memberships, activeMembership, user } = useAuth();

  useEffect(() => whenIdle(() => preloadPages("public")), []);

  useEffect(() => {
    if (loading || !session) return;
    const groups: PageGroup[] = ["common"];
    if (isSuperAdmin) groups.push("admin");
    const types = new Set(memberships.map((m) => m.tenant.tenant_type));
    if (types.has("landlord")) groups.push("landlord", "renter");
    if (types.has("water_company") || types.has("electricity_company")) groups.push("utility");
    return whenIdle(() => preloadPages(...groups));
  }, [loading, session, isSuperAdmin, memberships]);

  useEffect(() => {
    if (loading || !user || !activeMembership) return;
    const m = activeMembership;
    if (m.tenant.tenant_type !== "landlord") return;
    if (m.role !== "landlord_admin" && m.role !== "landlord_staff") return;
    return whenIdle(() => prefetchLandlordDashboard(user.id, m.tenant_id), 800);
  }, [loading, user, activeMembership]);

  return null;
}

function PageFallback() {
  return <div className="min-h-screen bg-background" aria-busy="true" />;
}

function HomeEntry() {
  const { session, loading, isSuperAdmin, memberships } = useAuth();
  const tenantSlug = resolveTenantKeyFromLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background" aria-busy="true">
        <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-brand-teal/15 border-t-brand-power" />
      </div>
    );
  }

  // Workspace portal: `/?tenant=<slug>` or `slug.localhost` / `slug.<base>`.
  // Always show the public landing (with login). Do NOT skip to dashboard —
  // that was hiding the tenant landing right after create.
  if (tenantSlug) {
    return <TenantLandingPage tenantKey={tenantSlug} />;
  }

  if (session) {
    if (isSuperAdmin) return <Navigate to="/app/admin" replace />;
    const first = memberships[0];
    if (first) return <Navigate to={workspaceAppHomePath(first)} replace />;
    return <Navigate to="/app" replace />;
  }
  return <LandingPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <TenantSlugSync />
        <PagePreloader />
        <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<HomeEntry />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/set-password" element={<SetPasswordPage />} />
          <Route path="/create-workspace" element={<CreateWorkspacePage />} />
          <Route path="/listings/:id" element={<PublicListingDetailPage />} />
          <Route path="/apply" element={<ApplyToRentPage />} />
          <Route path="/my-applications" element={<MyApplicationsPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/app" element={<AppShell />}>
              <Route index element={<OverviewPage />} />
              <Route path="account" element={<AccountPage />} />
              <Route path="branding" element={<WorkspaceBrandingPage />} />
              <Route
                element={
                  <RoleRoute
                    allow={["landlord_admin", "landlord_staff"]}
                    tenantTypes={["landlord"]}
                    message="Landlord tools require an active landlord admin or staff membership."
                  />
                }
              >
                <Route path="landlord" element={<LandlordHome />} />
                <Route path="landlord/properties" element={<PropertiesPage />} />
                <Route path="landlord/properties/new" element={<PropertyFormPage />} />
                <Route path="landlord/properties/:id" element={<PropertyDetailPage />} />
                <Route path="landlord/properties/:id/edit" element={<PropertyFormPage />} />
              </Route>

              <Route
                element={
                  <RoleRoute
                    allow={["landlord_admin"]}
                    tenantTypes={["landlord"]}
                    message="This landlord admin tool requires an active landlord admin membership."
                  />
                }
              >
                <Route path="landlord/staff" element={<StaffMembersPage />} />
                <Route path="landlord/applications" element={<ApplicationsPage />} />
                <Route element={<TenanciesRentLayout />}>
                  <Route path="landlord/tenancies" element={<TenanciesPage />} />
                  <Route path="landlord/tenancies/:id" element={<TenancyDetailPage />} />
                  <Route path="landlord/payments" element={<PaymentsReviewPage />} />
                  <Route path="landlord/renters" element={<InviteRenterPage />} />
                </Route>
              </Route>

              <Route
                element={
                  <RoleRoute
                    allow={["renter", "landlord_admin"]}
                    tenantTypes={["landlord"]}
                    message="Renter tools require an active renter or landlord admin membership."
                  />
                }
              >
                <Route path="renter" element={<RenterDashboard />} />
                <Route path="renter/browse" element={<BrowseListingsPage />} />
                <Route path="renter/browse/:id" element={<ListingDetailPage />} />
                <Route path="renter/payments" element={<RenterPaymentsPage />} />
                <Route path="renter/tenancy/:id" element={<RenterTenancyPage />} />
              </Route>

              <Route
                element={
                  <RoleRoute
                    allow={[
                      "utility_admin",
                      "utility_staff",
                      "utility_customer",
                    ]}
                    tenantTypes={["water_company"]}
                    message="Water company tools require an active membership on a water workspace."
                  />
                }
              >
                <Route path="water" element={<UtilityDashboard kind="water" />} />
                <Route path="water/customers" element={<CustomersPage kind="water" />} />
                <Route path="water/customers/:id" element={<CustomerDetailPage kind="water" />} />
                <Route path="water/staff" element={<UtilityStaffPage kind="water" />} />
                <Route path="water/finance" element={<FinancePaymentsLayout kind="water" />} />
                <Route element={<FinancePaymentsLayout kind="water" />}>
                  <Route path="water/meters" element={<MetersPage kind="water" />} />
                  <Route path="water/readings" element={<ReadingsPage kind="water" />} />
                  <Route path="water/bills" element={<BillsPage kind="water" />} />
                  <Route path="water/payments" element={<UtilityPaymentsReviewPage kind="water" />} />
                  <Route path="water/reports" element={<ReportsPage kind="water" />} />
                </Route>
                <Route path="water/my-bills" element={<CustomerBillsPage kind="water" />} />
                <Route path="water/my-payments" element={<CustomerPaymentsPage kind="water" />} />
              </Route>

              <Route
                element={
                  <RoleRoute
                    allow={[
                      "utility_admin",
                      "utility_staff",
                      "utility_customer",
                    ]}
                    tenantTypes={["electricity_company"]}
                    message="Electricity company tools require an active membership on an electricity workspace."
                  />
                }
              >
                <Route path="electricity" element={<UtilityDashboard kind="electricity" />} />
                <Route path="electricity/customers" element={<CustomersPage kind="electricity" />} />
                <Route path="electricity/customers/:id" element={<CustomerDetailPage kind="electricity" />} />
                <Route path="electricity/staff" element={<UtilityStaffPage kind="electricity" />} />
                <Route path="electricity/finance" element={<FinancePaymentsLayout kind="electricity" />} />
                <Route element={<FinancePaymentsLayout kind="electricity" />}>
                  <Route path="electricity/meters" element={<MetersPage kind="electricity" />} />
                  <Route path="electricity/readings" element={<ReadingsPage kind="electricity" />} />
                  <Route path="electricity/bills" element={<BillsPage kind="electricity" />} />
                  <Route path="electricity/payments" element={<UtilityPaymentsReviewPage kind="electricity" />} />
                  <Route path="electricity/reports" element={<ReportsPage kind="electricity" />} />
                </Route>
                <Route path="electricity/my-bills" element={<CustomerBillsPage kind="electricity" />} />
                <Route path="electricity/my-payments" element={<CustomerPaymentsPage kind="electricity" />} />
              </Route>

              <Route element={<SuperAdminRoute />}>
                <Route path="admin" element={<SuperAdminDashboard />} />
                <Route path="admin/tenants" element={<TenantsPage />} />
                <Route path="admin/tenants/:tenantId" element={<TenantDetailPage />} />
                <Route path="admin/properties" element={<AdminPropertiesPage />} />
                <Route path="admin/water" element={<AdminUtilityOpsPage kind="water" />} />
                <Route
                  path="admin/electricity"
                  element={<AdminUtilityOpsPage kind="electricity" />}
                />
                <Route path="admin/payments" element={<AdminPaymentsPage />} />
                <Route path="admin/reports" element={<AdminReportsPage />} />
                <Route path="admin/videos" element={<PlatformVideosPage />} />
                <Route path="admin/audit" element={<AuditPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
