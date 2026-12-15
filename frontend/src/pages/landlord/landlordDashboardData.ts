import { prefetchQuery } from "@/lib/queryCache";
import { supabase } from "@/lib/supabase";
import type {
  LandlordRentalApplicationRow,
  Property,
  RentCharge,
  RentPayment,
} from "@/types/database";

export type RenterRow = { user_id: string; full_name: string | null; email: string | null };
export type PaidRow = Pick<RentPayment, "amount" | "reviewed_at" | "submitted_at">;
export type ChargeRow = Pick<RentCharge, "amount_due" | "due_date" | "status">;

export type LandlordDashboardData = {
  properties: Property[];
  pending: RentPayment[];
  applications: LandlordRentalApplicationRow[];
  paid: PaidRow[];
  charges: ChargeRow[];
  renters: Record<string, RenterRow>;
};

/** Cache key is per user AND per workspace, so data never crosses accounts or tenants. */
export function landlordDashboardKey(userId: string, tenantId: string) {
  return `landlord-dashboard:${userId}:${tenantId}`;
}

export async function loadLandlordDashboard(tenantId: string): Promise<LandlordDashboardData> {
  const since = new Date();
  since.setMonth(since.getMonth() - 12);
  since.setDate(1);
  const sinceIso = since.toISOString();

  const [propsRes, payRes, appRes, paidRes, chargeRes, renterRes] = await Promise.all([
    supabase
      .from("properties")
      .select("*")
      .eq("tenant_id", tenantId)
      .order("created_at", { ascending: false }),
    supabase
      .from("rent_payments")
      .select("*")
      .eq("tenant_id", tenantId)
      .eq("status", "pending")
      .order("submitted_at", { ascending: false }),
    supabase.rpc("list_landlord_rental_applications", { p_status: null }),
    supabase
      .from("rent_payments")
      .select("amount, reviewed_at, submitted_at")
      .eq("tenant_id", tenantId)
      .eq("status", "paid")
      .gte("submitted_at", sinceIso),
    supabase
      .from("rent_charges")
      .select("amount_due, due_date, status")
      .eq("tenant_id", tenantId)
      .gte("due_date", sinceIso.slice(0, 10)),
    supabase.rpc("list_same_tenant_member_profiles", { p_tenant_id: tenantId }),
  ]);

  const firstError =
    propsRes.error || payRes.error || appRes.error || paidRes.error || chargeRes.error;
  if (firstError) throw new Error(firstError.message || "Failed to load");

  const all = (appRes.data as LandlordRentalApplicationRow[] | null) ?? [];
  // Names are a nice-to-have: a failure here must not hide the dashboard.
  const renters: Record<string, RenterRow> = {};
  for (const r of (renterRes.data ?? []) as RenterRow[]) renters[r.user_id] = r;

  return {
    properties: (propsRes.data ?? []) as Property[],
    pending: (payRes.data ?? []) as RentPayment[],
    applications: all.filter((r) => r.tenant_id === tenantId),
    paid: (paidRes.data ?? []) as PaidRow[],
    charges: (chargeRes.data ?? []) as ChargeRow[],
    renters,
  };
}

/** Fetch the dashboard in the background right after sign-in, before it is opened. */
export function prefetchLandlordDashboard(userId: string, tenantId: string) {
  prefetchQuery(landlordDashboardKey(userId, tenantId), () => loadLandlordDashboard(tenantId));
}
