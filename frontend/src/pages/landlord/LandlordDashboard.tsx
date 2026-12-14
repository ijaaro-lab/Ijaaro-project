import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ClipboardList,
  CreditCard,
  Home,
  MoreHorizontal,
  PieChart,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import { IjaaroMark } from "@/components/brand/BrandMark";
import { CountUp, Reveal, useInView } from "@/components/motion/motion";
import { money } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import { tenantSearchSuffix } from "@/lib/tenant";
import { brandingString } from "@/lib/uploadImage";
import { cn } from "@/lib/utils";
import type {
  LandlordRentalApplicationRow,
  Property,
  RentCharge,
  RentPayment,
} from "@/types/database";

type RenterRow = { user_id: string; full_name: string | null; email: string | null };
type PaidRow = Pick<RentPayment, "amount" | "reviewed_at" | "submitted_at">;
type ChargeRow = Pick<RentCharge, "amount_due" | "due_date" | "status">;

const card =
  "rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(2,73,66,0.04)] dark:border-white/[0.07] dark:bg-[#08201c] dark:shadow-none";

const METHOD_LABEL: Record<string, string> = {
  cash: "Cash",
  bank_transfer: "Bank",
  mobile_money: "Mobile money",
  card: "Card",
  other: "Other",
  api_provider: "API",
};

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function lastMonths(n: number): { key: string; label: string }[] {
  const out: { key: string; label: string }[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({ key: monthKey(d), label: d.toLocaleDateString("en-US", { month: "short" }) });
  }
  return out;
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") || "?"
  );
}

/** Tiny animated line (solid stroke, no gradient fill). */
function Sparkline({ values, color }: { values: number[]; color: string }) {
  const [ref, shown] = useInView<SVGSVGElement>();
  const max = Math.max(...values, 1);
  const pts = values
    .map((v, i) => `${(i / Math.max(values.length - 1, 1)) * 100},${28 - (v / max) * 24}`)
    .join(" ");
  return (
    <svg
      ref={ref}
      data-shown={shown}
      viewBox="0 0 100 30"
      preserveAspectRatio="none"
      className="h-8 w-24"
      aria-hidden
    >
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className="draw-line"
        style={{ "--len": 260 } as CSSProperties}
      />
    </svg>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  hint,
  hintTone,
  color,
  spark,
  delay,
}: {
  icon: typeof Home;
  label: string;
  value: ReactNode;
  hint: string;
  hintTone: "good" | "warn" | "bad" | "muted";
  color: string;
  spark: number[];
  delay: number;
}) {
  return (
    <Reveal delay={delay} className={cn(card, "group p-4 transition hover:-translate-y-1")}>
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2.5 text-[12px] font-medium text-muted-foreground">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg transition-transform group-hover:scale-110"
            style={{ background: `${color}1f`, color }}
          >
            <Icon className="h-4 w-4" />
          </span>
          {label}
        </span>
        <MoreHorizontal className="h-4 w-4 text-muted-foreground/60" aria-hidden />
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <div>
          <p className="font-display text-[1.7rem] font-bold leading-none tracking-tight text-foreground">
            {value}
          </p>
          <p
            className={cn(
              "mt-2 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold",
              hintTone === "good" && "bg-brand-green/10 text-brand-green dark:text-brand-lime",
              hintTone === "warn" && "bg-brand-power/15 text-[#c96a00] dark:text-brand-power",
              hintTone === "bad" && "bg-red-500/10 text-red-500",
              hintTone === "muted" && "bg-muted text-muted-foreground",
            )}
          >
            {hint}
          </p>
        </div>
        <Sparkline values={spark} color={color} />
      </div>
    </Reveal>
  );
}

function RentCollectionChart({
  months,
  collected,
  expected,
}: {
  months: { key: string; label: string }[];
  collected: Record<string, number>;
  expected: Record<string, number>;
}) {
  const [range, setRange] = useState<6 | 12>(12);
  const [ref, shown] = useInView<HTMLDivElement>();
  const view = months.slice(-range);
  const max = Math.max(...view.map((m) => Math.max(collected[m.key] ?? 0, expected[m.key] ?? 0)), 1);
  const ticks = [1, 0.75, 0.5, 0.25, 0];
  const total = view.reduce((s, m) => s + (collected[m.key] ?? 0), 0);

  return (
    <Reveal className={cn(card, "p-5 lg:col-span-2")}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold text-foreground">Rent collection</h3>
          <p className="text-[12px] text-muted-foreground">
            Collected vs expected · {money(total)} in the last {range} months
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-brand-green dark:bg-brand-lime" /> Collected
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-muted-foreground/40" /> Expected
          </span>
          <div className="flex rounded-full border border-border p-0.5 dark:border-white/10">
            {([6, 12] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                aria-pressed={range === r}
                className={cn(
                  "rounded-full px-2.5 py-0.5 font-semibold transition",
                  range === r ? "bg-foreground text-background" : "hover:text-foreground",
                )}
              >
                {r}M
              </button>
            ))}
          </div>
        </div>
      </div>

      <div ref={ref} data-shown={shown} className="mt-5 flex gap-3">
        <div className="flex h-56 flex-col justify-between pb-6 text-right text-[10px] text-muted-foreground">
          {ticks.map((t) => (
            <span key={t} className="font-mono-num">
              {max * t >= 1000 ? `${((max * t) / 1000).toFixed(1)}k` : Math.round(max * t)}
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          <div className="absolute inset-x-0 top-0 flex h-[calc(100%-1.5rem)] flex-col justify-between">
            {ticks.map((t) => (
              <span key={t} className="h-px bg-border dark:bg-white/[0.06]" />
            ))}
          </div>
          <div key={range} className="relative flex h-56 items-end gap-1.5 sm:gap-3">
            {view.map((m, i) => {
              const c = collected[m.key] ?? 0;
              const e = expected[m.key] ?? 0;
              const isLast = i === view.length - 1;
              return (
                <div key={m.key} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                  <div className="relative flex h-[calc(100%-1.5rem)] w-full items-end justify-center gap-1">
                    <span className="pointer-events-none absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-[10px] font-semibold text-background opacity-0 transition group-hover:opacity-100">
                      {money(c)} / {money(e)}
                    </span>
                    <span
                      className="grow-bar w-2.5 rounded-t-md bg-muted-foreground/25 sm:w-3"
                      style={{ height: `${(e / max) * 100}%`, "--bar-delay": `${i * 50}ms` } as CSSProperties}
                    />
                    <span
                      className={cn(
                        "grow-bar w-2.5 rounded-t-md sm:w-3",
                        isLast ? "bg-brand-lime" : "bg-brand-green",
                      )}
                      style={{ height: `${(c / max) * 100}%`, "--bar-delay": `${i * 50 + 80}ms` } as CSSProperties}
                    />
                  </div>
                  <span
                    className={cn(
                      "mt-2 h-4 text-[10px]",
                      isLast ? "font-bold text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {m.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function OccupancyDonut({
  occupied,
  available,
  other,
}: {
  occupied: number;
  available: number;
  other: number;
}) {
  const [ref, shown] = useInView<HTMLDivElement>();
  const total = occupied + available + other;
  const pct = total ? Math.round((occupied / total) * 100) : 0;
  const r = 62;
  const c = 2 * Math.PI * r;
  const segments = [
    { label: "Occupied", value: occupied, color: "#14a08b" },
    { label: "Available", value: available, color: "#fd8901" },
    { label: "Other status", value: other, color: "#94a3b8" },
  ];
  let offset = 0;

  return (
    <Reveal delay={120} className={cn(card, "p-5")}>
      <h3 className="font-display text-base font-bold text-foreground">Occupancy</h3>
      <p className="text-[12px] text-muted-foreground">{total} properties in this workspace</p>
      <div ref={ref} className="relative mx-auto mt-4 h-44 w-44">
        <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
          <circle cx="80" cy="80" r={r} fill="none" strokeWidth="16" className="stroke-muted dark:stroke-white/[0.06]" />
          {total > 0 &&
            segments.map((s) => {
              const len = (s.value / total) * c;
              const el = (
                <circle
                  key={s.label}
                  cx="80"
                  cy="80"
                  r={r}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="16"
                  strokeDasharray={`${shown ? len : 0} ${c}`}
                  strokeDashoffset={-offset}
                  style={{ transition: "stroke-dasharray 1.4s cubic-bezier(0.2,0.8,0.2,1)" }}
                />
              );
              offset += len;
              return el;
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-3xl font-extrabold text-foreground">
            <CountUp value={pct} suffix="%" />
          </span>
          <span className="text-[11px] text-muted-foreground">occupied</span>
        </div>
      </div>
      <ul className="mt-4 space-y-2 text-[12px]">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} />
              {s.label}
            </span>
            <span className="font-semibold text-foreground">
              {s.value} {s.value === 1 ? "unit" : "units"}
            </span>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

export function LandlordDashboard() {
  const { activeMembership, profile } = useAuth();
  const tenantId = activeMembership?.tenant_id;
  const branding = (activeMembership?.tenant.branding ?? {}) as Record<string, unknown>;
  const workspaceName =
    brandingString(branding, "display_name") || activeMembership?.tenant.name || "Workspace";
  const search = tenantSearchSuffix(activeMembership?.tenant.slug);

  const [properties, setProperties] = useState<Property[]>([]);
  const [pending, setPending] = useState<RentPayment[]>([]);
  const [applications, setApplications] = useState<LandlordRentalApplicationRow[]>([]);
  const [paid, setPaid] = useState<PaidRow[]>([]);
  const [charges, setCharges] = useState<ChargeRow[]>([]);
  const [renters, setRenters] = useState<Record<string, RenterRow>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tenantId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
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
      if (cancelled) return;

      const firstError =
        propsRes.error || payRes.error || appRes.error || paidRes.error || chargeRes.error;
      if (firstError) {
        setError(firstError.message || "Failed to load");
        setLoading(false);
        return;
      }

      setError(null);
      setProperties(propsRes.data ?? []);
      setPending(payRes.data ?? []);
      const all = (appRes.data as LandlordRentalApplicationRow[] | null) ?? [];
      setApplications(all.filter((r) => r.tenant_id === tenantId));
      setPaid((paidRes.data ?? []) as PaidRow[]);
      setCharges((chargeRes.data ?? []) as ChargeRow[]);
      // Names are a nice-to-have: a failure here must not hide the dashboard.
      const map: Record<string, RenterRow> = {};
      for (const r of ((renterRes.data ?? []) as RenterRow[])) map[r.user_id] = r;
      setRenters(map);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [tenantId]);

  const months = useMemo(() => lastMonths(12), []);

  const { collected, expected } = useMemo(() => {
    const col: Record<string, number> = {};
    const exp: Record<string, number> = {};
    for (const p of paid) {
      const k = monthKey(new Date(p.reviewed_at ?? p.submitted_at));
      col[k] = (col[k] ?? 0) + Number(p.amount || 0);
    }
    for (const ch of charges) {
      if (ch.status === "cancelled") continue;
      const k = monthKey(new Date(`${ch.due_date}T00:00:00`));
      exp[k] = (exp[k] ?? 0) + Number(ch.amount_due || 0);
    }
    return { collected: col, expected: exp };
  }, [paid, charges]);

  const propertyNames = useMemo(() => {
    const m: Record<string, string> = {};
    for (const p of properties) m[p.id] = p.name ?? "Untitled property";
    return m;
  }, [properties]);

  if (!tenantId || activeMembership?.tenant.tenant_type !== "landlord") {
    return (
      <div className={cn(card, "p-8 text-sm text-muted-foreground")}>
        Switch to a landlord workspace membership to manage rental properties.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-36 animate-pulse rounded-3xl bg-muted dark:bg-white/[0.04]" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted dark:bg-white/[0.04]" />
          ))}
        </div>
        <p className="text-sm text-muted-foreground">Loading dashboard…</p>
      </div>
    );
  }

  const available = properties.filter((p) => p.status === "available").length;
  const occupied = properties.filter((p) => p.status === "occupied").length;
  const otherStatus = properties.length - available - occupied;
  const occupancyPct = properties.length ? Math.round((occupied / properties.length) * 100) : 0;
  const pendingApps = applications.filter((a) => a.status === "pending");

  const thisMonth = months[months.length - 1].key;
  const prevMonth = months[months.length - 2].key;
  const collectedNow = collected[thisMonth] ?? 0;
  const collectedPrev = collected[prevMonth] ?? 0;
  const change =
    collectedPrev > 0 ? Math.round(((collectedNow - collectedPrev) / collectedPrev) * 100) : null;
  const spark = months.slice(-6).map((m) => collected[m.key] ?? 0);
  const firstName = (profile?.full_name || "").trim().split(/\s+/)[0];

  return (
    <div className="space-y-5">
      {/* Greeting banner — solid colour + blueprint grid, no gradient */}
      <Reveal
        variant="zoom"
        className="relative overflow-hidden rounded-3xl bg-[#024942] p-6 text-white sm:p-7 dark:border dark:border-brand-lime/20 dark:bg-[#03302b]"
      >
        <div className="bg-grid-on-dark pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative flex items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-lime">
              {workspaceName}
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-[1.9rem]">
              {greeting()}
              {firstName ? `, ${firstName}` : ""}{" "}
              <span className="inline-block origin-[70%_70%] animate-[ij-wiggle_1.2s_ease-in-out_2]">👋</span>
            </h2>
            <p className="mt-2 text-[14px] text-white/75">
              {pending.length} rent {pending.length === 1 ? "payment is" : "payments are"} waiting
              for your review and {pendingApps.length}{" "}
              {pendingApps.length === 1 ? "application is" : "applications are"} pending.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                to={`/app/landlord/payments${search}`}
                className="group inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-lime px-4 text-[13px] font-bold text-[#04120a] transition hover:-translate-y-0.5"
              >
                Review payments
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </Link>
              <Link
                to={`/app/landlord/applications${search}`}
                className="inline-flex h-9 items-center rounded-full border border-white/25 px-4 text-[13px] font-semibold text-white transition hover:bg-white/10"
              >
                View applications
              </Link>
            </div>
          </div>
          <div className="hidden shrink-0 sm:block">
            <div className="animate-float relative flex h-28 w-28 items-center justify-center rounded-full border border-white/15 bg-white/[0.06]">
              <span className="animate-pulse-ring absolute inset-0 rounded-full border-2 border-brand-lime/60" />
              <IjaaroMark tone="light" className="h-16" />
            </div>
          </div>
        </div>
      </Reveal>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          delay={0}
          icon={Wallet}
          label="Rent collected"
          color="#1fbfa6"
          value={<CountUp value={collectedNow} prefix="$" decimals={collectedNow % 1 ? 2 : 0} />}
          hint={
            change == null
              ? "This month"
              : `${change >= 0 ? "↑" : "↓"} ${Math.abs(change)}% vs last month`
          }
          hintTone={change == null ? "muted" : change >= 0 ? "good" : "bad"}
          spark={spark}
        />
        <KpiCard
          delay={80}
          icon={PieChart}
          label="Occupancy"
          color="#14a08b"
          value={<CountUp value={occupancyPct} suffix="%" />}
          hint={`${occupied} of ${properties.length} occupied`}
          hintTone="good"
          spark={months.slice(-6).map(
            (m) => properties.filter((p) => p.created_at.slice(0, 7) <= m.key).length,
          )}
        />
        <KpiCard
          delay={160}
          icon={CreditCard}
          label="Pending approvals"
          color="#fd8901"
          value={<CountUp value={pending.length} />}
          hint={pending.length ? `${money(pending.reduce((s, p) => s + Number(p.amount || 0), 0))} to review` : "All caught up"}
          hintTone={pending.length ? "warn" : "good"}
          spark={pending.slice(0, 6).map((p) => Number(p.amount || 0)).reverse()}
        />
        <KpiCard
          delay={240}
          icon={ClipboardList}
          label="Open applications"
          color="#ef4444"
          value={<CountUp value={pendingApps.length} />}
          hint={pendingApps.length ? `${pendingApps.length} awaiting decision` : "None pending"}
          hintTone={pendingApps.length ? "bad" : "good"}
          spark={months.slice(-6).map(
            (m) => applications.filter((a) => a.created_at.startsWith(m.key)).length,
          )}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <RentCollectionChart months={months} collected={collected} expected={expected} />
        <OccupancyDonut occupied={occupied} available={available} other={otherStatus} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Reveal className={cn(card, "overflow-hidden lg:col-span-2")}>
          <div className="flex items-center justify-between px-5 pt-5">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-foreground">
              Payments to review
              {pending.length > 0 && (
                <span className="rounded-full bg-brand-power/15 px-2 py-0.5 text-[10px] font-bold text-[#c96a00] dark:text-brand-power">
                  {pending.length} pending
                </span>
              )}
            </h3>
            <Link
              to={`/app/landlord/payments${search}`}
              className="group inline-flex items-center gap-1 text-[12px] font-semibold text-brand-green dark:text-brand-lime"
            >
              View all <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
          {pending.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">
              No payments are waiting for review.
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-[13px]">
                <thead>
                  <tr className="border-y border-border text-[10px] uppercase tracking-[0.12em] text-muted-foreground dark:border-white/[0.06]">
                    <th className="px-5 py-2.5 font-semibold">Tenant</th>
                    <th className="px-3 py-2.5 font-semibold">Unit</th>
                    <th className="px-3 py-2.5 font-semibold">Amount</th>
                    <th className="px-3 py-2.5 font-semibold">Method</th>
                    <th className="px-5 py-2.5 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pending.slice(0, 5).map((p, i) => {
                    const renter = renters[p.payer_id];
                    const name = renter?.full_name || renter?.email || "Renter";
                    return (
                      <tr
                        key={p.id}
                        className="animate-fade-up border-b border-border transition hover:bg-muted/60 dark:border-white/[0.05] dark:hover:bg-white/[0.03]"
                        style={{ animationDelay: `${i * 80}ms` }}
                      >
                        <td className="px-5 py-3">
                          <span className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-green/15 text-[11px] font-bold text-brand-green dark:text-brand-lime">
                              {initials(name)}
                            </span>
                            <span>
                              <span className="block font-semibold text-foreground">{name}</span>
                              <span className="block text-[11px] text-muted-foreground">
                                {new Date(p.submitted_at).toLocaleDateString()}
                              </span>
                            </span>
                          </span>
                        </td>
                        <td className="px-3 py-3 text-muted-foreground">
                          {propertyNames[p.property_id] ?? "—"}
                        </td>
                        <td className="font-mono-num px-3 py-3 font-semibold text-foreground">
                          {money(p.amount, p.currency)}
                        </td>
                        <td className="px-3 py-3">
                          <span className="rounded-full bg-brand-water/10 px-2 py-0.5 text-[11px] font-semibold text-brand-water">
                            {METHOD_LABEL[p.method] ?? p.method}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <Link
                            to={`/app/landlord/payments${search}`}
                            className="inline-flex h-8 items-center rounded-full bg-brand-green px-3 text-[12px] font-bold text-white transition hover:-translate-y-0.5 dark:bg-brand-lime dark:text-[#04120a]"
                          >
                            Review
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Reveal>

        <Reveal delay={120} className={cn(card, "p-5")}>
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-foreground">Applications</h3>
            <Link
              to={`/app/landlord/applications${search}`}
              className="text-[12px] font-semibold text-brand-green dark:text-brand-lime"
            >
              All →
            </Link>
          </div>
          {applications.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No applications yet.</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {applications.slice(0, 4).map((a, i) => {
                const tone =
                  a.status === "pending"
                    ? "bg-brand-power/15 text-[#c96a00] dark:text-brand-power"
                    : a.status === "accepted"
                      ? "bg-brand-green/10 text-brand-green dark:text-brand-lime"
                      : "bg-red-500/10 text-red-500";
                return (
                  <li
                    key={a.id}
                    className="animate-fade-up flex items-center gap-3 rounded-xl border border-border px-3 py-2.5 transition hover:translate-x-1 dark:border-white/[0.06]"
                    style={{ animationDelay: `${i * 90}ms` }}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-power/15 text-[#c96a00] dark:text-brand-power">
                      <Home className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-foreground">
                        {a.applicant_full_name || a.applicant_email || a.requested_username}
                      </span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {a.property_name ?? "Property"} ·{" "}
                        {new Date(a.created_at).toLocaleDateString()}
                      </span>
                    </span>
                    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold capitalize", tone)}>
                      {a.status}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Reveal>
      </div>
    </div>
  );
}
