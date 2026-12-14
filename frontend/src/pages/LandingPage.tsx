import { useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  ChevronDown,
  Droplets,
  FileText,
  Gauge,
  Home,
  KeyRound,
  Layers,
  Lock,
  Mail,
  Menu,
  PlayCircle,
  Plus,
  ShieldCheck,
  Upload,
  UserCheck,
  UserRound,
  Users,
  Wallet,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { BrandLockup } from "@/components/brand/BrandMark";
import { CountUp, Reveal, TiltCard, useInView } from "@/components/motion/motion";
import { Globe3D, GlobeSatellite } from "@/components/motion/Globe3D";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/button";
import { LangToggle, tr, useLang, type Lang } from "@/lib/i18n";
import { tenantBaseDomain, tenantSubdomainLabel } from "@/lib/tenant";
import { cn } from "@/lib/utils";

/** Get Started → public multi-step workspace onboarding. */
const CREATE_WORKSPACE_PATH = "/create-workspace";

function workspaceEntryExample(slug = "your-company"): string {
  return tenantBaseDomain() ? tenantSubdomainLabel(slug) : `/?tenant=${slug}`;
}

/* ------------------------------------------------------------------ */
/* Copy                                                                */
/* ------------------------------------------------------------------ */

function navLinks(lang: Lang) {
  return [
    { href: "#features", label: tr(lang, "Features", "Astaamaha") },
    { href: "#how-it-works", label: tr(lang, "How it works", "Sida uu u shaqeeyo") },
    { href: "#capabilities", label: tr(lang, "Capabilities", "Awoodaha") },
    { href: "#security", label: tr(lang, "Security", "Amniga") },
  ];
}

const solutionsMenu = [
  { label: "Landlords", icon: Home, tone: "text-brand-green dark:text-brand-lime" },
  { label: "Renters / Tenants", icon: UserRound, tone: "text-brand-water" },
  { label: "Water companies", icon: Droplets, tone: "text-brand-water" },
  { label: "Electricity companies", icon: Zap, tone: "text-[#c99a00] dark:text-brand-power" },
];

type Accent = "green" | "blue" | "yellow" | "red";

const ACCENT = {
  green: {
    text: "text-brand-green dark:text-brand-lime",
    bg: "bg-brand-green/10 dark:bg-brand-lime/10",
    border: "border-brand-green/30 dark:border-brand-lime/30",
    solid: "#22c55e",
    hover: "hover:border-brand-green/50 dark:hover:border-brand-lime/40",
  },
  blue: {
    text: "text-brand-water",
    bg: "bg-brand-water/10",
    border: "border-brand-water/30",
    solid: "#2b8cff",
    hover: "hover:border-brand-water/50",
  },
  yellow: {
    text: "text-[#c99a00] dark:text-brand-power",
    bg: "bg-brand-power/15 dark:bg-brand-power/10",
    border: "border-brand-power/40 dark:border-brand-power/30",
    solid: "#f5c400",
    hover: "hover:border-brand-power/60",
  },
  red: {
    text: "text-red-500",
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    solid: "#ef4444",
    hover: "hover:border-red-500/50",
  },
} satisfies Record<Accent, Record<string, string>>;

function Pill({ tone, children }: { tone: Accent; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
        ACCENT[tone].text,
        ACCENT[tone].bg,
        ACCENT[tone].border,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: ACCENT[tone].solid }} />
      {children}
    </span>
  );
}

function SectionHeading({
  eyebrow,
  title,
  body,
  align = "center",
}: {
  eyebrow: string;
  title: ReactNode;
  body?: string;
  align?: "center" | "left";
}) {
  return (
    <Reveal className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-green dark:text-brand-lime">
        {eyebrow}
      </p>
      <h2 className="mt-3 font-display text-3xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-[2.75rem]">
        {title}
      </h2>
      {body ? (
        <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">{body}</p>
      ) : null}
    </Reveal>
  );
}

const cardBase =
  "rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(11,31,58,0.04)] dark:border-white/[0.07] dark:bg-[#0b1526] dark:shadow-none";

/* ------------------------------------------------------------------ */
/* Header                                                              */
/* ------------------------------------------------------------------ */

function SiteHeader({ lang }: { lang: Lang }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = navLinks(lang);

  return (
    <header className="sticky top-3 z-40 px-3 sm:px-6">
      <div
        className={cn(
          "animate-fade-up mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-2xl border border-border bg-card/85 px-3 py-2.5 shadow-[0_12px_40px_-24px_rgba(11,31,58,0.35)] backdrop-blur-md sm:px-4",
          "dark:border-white/10 dark:bg-[#0b1526]/85",
        )}
      >
        <a href="#top" className="flex items-center" aria-label="IJAARO home">
          <BrandLockup className="h-8 sm:h-9" />
        </a>

        <nav className="hidden items-center gap-1 text-[13px] font-medium text-muted-foreground lg:flex">
          <a href="#features" className="rounded-lg px-3 py-2 transition hover:text-foreground">
            {links[0].label}
          </a>
          <div className="group relative">
            <a
              href="#solutions"
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 transition hover:text-foreground"
            >
              {tr(lang, "Solutions", "Xalal")}
              <ChevronDown className="h-3.5 w-3.5 transition group-hover:rotate-180" />
            </a>
            <div className="invisible absolute left-0 top-full w-60 translate-y-2 pt-2 opacity-0 transition-all duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <div className={cn(cardBase, "p-1.5 shadow-xl")}>
                {solutionsMenu.map((s) => (
                  <a
                    key={s.label}
                    href="#solutions"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-foreground transition hover:bg-muted"
                  >
                    <s.icon className={cn("h-4 w-4", s.tone)} />
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
          {links.slice(1).map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 transition hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LangToggle className="hidden sm:inline-flex" />
          <ThemeToggle />
          <Link to="/login" className="hidden sm:inline-flex">
            <Button variant="outline" size="sm" className="h-9 rounded-full px-4">
              {tr(lang, "Login", "Gal")}
            </Button>
          </Link>
          <Link to={CREATE_WORKSPACE_PATH} className="hidden md:inline-flex">
            <Button size="sm" className="h-9 rounded-full px-4">
              {tr(lang, "Create workspace", "Samee workspace")}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border lg:hidden dark:border-white/10"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className={cn(cardBase, "animate-pop mx-auto mt-2 max-w-6xl p-3 lg:hidden")}>
          <ul className="space-y-1 text-sm">
            {[...links, { href: "#solutions", label: tr(lang, "Solutions", "Xalal") }].map(
              (link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="block rounded-lg px-3 py-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.label}
                  </a>
                </li>
              ),
            )}
            <li className="flex items-center gap-2 px-3 pt-2">
              <LangToggle />
              <Link to="/login" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" size="sm" className="rounded-full">
                  {tr(lang, "Login", "Gal")}
                </Button>
              </Link>
              <Link to={CREATE_WORKSPACE_PATH} onClick={() => setMobileOpen(false)}>
                <Button size="sm" className="rounded-full">
                  {tr(lang, "Create workspace", "Samee workspace")}
                </Button>
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

function SatelliteRow({
  icon: Icon,
  tone,
  label,
  value,
  hint,
}: {
  icon: typeof Home;
  tone: Accent;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-xl border",
          ACCENT[tone].bg,
          ACCENT[tone].border,
          ACCENT[tone].text,
        )}
      >
        <Icon className="h-4 w-4" />
      </span>
      <span className="flex flex-col">
        <span className="text-[10px] text-muted-foreground">{label}</span>
        <span className="font-display text-[17px] font-bold leading-tight text-foreground">
          {value}
        </span>
        <span className={cn("text-[10px] font-semibold", ACCENT[tone].text)}>{hint}</span>
      </span>
    </div>
  );
}

function Hero({ lang }: { lang: Lang }) {
  const checks = [
    tr(lang, "Your own subdomain", "Subdomain kuu gaar ah"),
    tr(lang, "Isolated tenant data", "Xog go'doonsan"),
    tr(lang, "Self-serve setup", "Is-diiwaangelin fudud"),
  ];

  return (
    <section className="relative overflow-x-clip pb-10 pt-14 sm:pt-20">
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-4 text-center sm:px-6">
        <a
          href="#capabilities"
          className="animate-fade-up group inline-flex items-center gap-2 rounded-full border border-border bg-card px-1.5 py-1 pr-3 text-[12px] text-muted-foreground transition hover:border-brand-green/50 dark:border-white/10 dark:bg-white/5"
        >
          <span className="rounded-full bg-brand-green px-2 py-0.5 text-[10px] font-bold text-white dark:bg-brand-lime dark:text-[#04120a]">
            {tr(lang, "NEW", "CUSUB")}
          </span>
          {tr(
            lang,
            "Meter readings, bills & payment review in one place",
            "Akhrinta mitirka, biilasha iyo lacag-bixinta hal meel",
          )}
          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
        </a>

        <h1
          className="animate-fade-up mx-auto mt-7 max-w-4xl font-display text-[2.6rem] font-extrabold leading-[1.04] tracking-[-0.03em] text-foreground sm:text-6xl lg:text-[4.4rem]"
          style={{ animationDelay: "120ms" }}
        >
          {tr(lang, "Rent, water & power —", "Kiro, biyo & koronto —")}
          <br />
          <span className="text-brand-water">{tr(lang, "one connected", "hal madal")}</span>{" "}
          <span className="text-brand-green dark:text-brand-lime">
            {tr(lang, "platform.", "isku xidhan.")}
          </span>
        </h1>

        <p
          className="animate-fade-up mx-auto mt-6 max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-base"
          style={{ animationDelay: "240ms" }}
        >
          {tr(
            lang,
            "IJAARO gives every landlord, water company and electricity company its own branded workspace — with meter readings, bills, rent and payments in one secure place.",
            "IJAARO waxay siisaa mulkiile kasta, shirkad biyo iyo shirkad koronto workspace u gaar ah — akhrinta mitirka, biilasha, kirada iyo lacag-bixinta hal meel oo ammaan ah.",
          )}
        </p>

        <div
          className="animate-fade-up mt-8 flex flex-wrap items-center justify-center gap-3"
          style={{ animationDelay: "360ms" }}
        >
          <Link to={CREATE_WORKSPACE_PATH}>
            <Button size="lg" className="h-12 rounded-full px-7">
              {tr(lang, "Create your workspace", "Samee workspace-kaaga")}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <a href="#how-it-works">
            <Button variant="outline" size="lg" className="h-12 rounded-full px-6">
              <PlayCircle className="h-4 w-4" />
              {tr(lang, "See how it works", "Eeg sida uu u shaqeeyo")}
            </Button>
          </a>
        </div>

        <ul
          className="animate-fade-up mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[12px] text-muted-foreground"
          style={{ animationDelay: "480ms" }}
        >
          {checks.map((c) => (
            <li key={c} className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-brand-green dark:text-brand-lime" />
              {c}
            </li>
          ))}
        </ul>

        {/* Big 3D globe with orbiting stat cards */}
        <div className="relative mx-auto mt-6 flex justify-center">
          <Globe3D className="w-[min(94vw,680px)]">
            <GlobeSatellite className="left-[-4%] top-[30%] hidden sm:block" depth={140}>
              <SatelliteRow
                icon={Home}
                tone="green"
                label="Rent collected"
                value="$48,200"
                hint="↑ 12% this month"
              />
            </GlobeSatellite>
            <GlobeSatellite className="right-[-4%] top-[22%] hidden sm:block" depth={110} delay={600}>
              <SatelliteRow
                icon={Zap}
                tone="yellow"
                label="Electricity bill"
                value="342 kWh"
                hint="Paid · $61.50"
              />
            </GlobeSatellite>
            <GlobeSatellite className="bottom-[16%] left-[2%] hidden sm:block" depth={170} delay={1200}>
              <SatelliteRow
                icon={Droplets}
                tone="blue"
                label="Water · Meter W-2041"
                value="18.4 m³"
                hint="Reading verified ✓"
              />
            </GlobeSatellite>
            <GlobeSatellite className="bottom-[22%] right-[0%] hidden sm:block" depth={130} delay={1800}>
              <SatelliteRow
                icon={Wrench}
                tone="green"
                label="Maintenance"
                value="Leak fixed"
                hint="Unit 4B · 2h ago"
              />
            </GlobeSatellite>
          </Globe3D>
        </div>

        <StatsStrip lang={lang} />
      </div>
    </section>
  );
}

function StatsStrip({ lang }: { lang: Lang }) {
  const stats: { value: ReactNode; label: string; tone: Accent }[] = [
    {
      value: (
        <>
          <CountUp value={3} />
          -in-1
        </>
      ),
      label: tr(lang, "Rent · Water · Power", "Kiro · Biyo · Koronto"),
      tone: "green",
    },
    {
      value: <CountUp value={4} />,
      label: tr(lang, "Role-based portals", "Portaal door-ku-salaysan"),
      tone: "blue",
    },
    {
      value: <CountUp value={5} />,
      label: tr(lang, "Landing templates", "Naqshadaha bogga"),
      tone: "yellow",
    },
    {
      value: <CountUp value={100} suffix="%" />,
      label: tr(lang, "Tenant-isolated data", "Xog go'doonsan"),
      tone: "green",
    },
  ];
  return (
    <Reveal
      variant="zoom"
      className={cn(cardBase, "relative z-10 mt-4 grid grid-cols-2 gap-6 px-6 py-7 text-left md:grid-cols-4 md:px-10")}
    >
      {stats.map((s) => (
        <div key={s.label}>
          <p className={cn("font-display text-3xl font-extrabold tracking-tight sm:text-4xl", ACCENT[s.tone].text)}>
            {s.value}
          </p>
          <p className="mt-1.5 text-[13px] text-muted-foreground">{s.label}</p>
        </div>
      ))}
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* Modules                                                             */
/* ------------------------------------------------------------------ */

function RentalVisual() {
  const rows = [
    { name: "Hodan Tower · 4B", status: "Occupied", tone: "green" as const },
    { name: "Jigjiga Yar · 12", status: "Vacant", tone: "yellow" as const },
    { name: "KM4 Villa · 2", status: "Occupied", tone: "green" as const },
  ];
  return (
    <div className="space-y-2">
      {rows.map((r, i) => (
        <Reveal
          key={r.name}
          variant="left"
          delay={150 + i * 140}
          className="flex items-center justify-between rounded-xl border border-border bg-background px-3 py-2.5 transition hover:translate-x-1 dark:border-white/[0.07] dark:bg-white/[0.03]"
        >
          <span className="flex items-center gap-2.5 text-[12px] font-medium text-foreground">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-green/10 text-brand-green dark:bg-brand-lime/10 dark:text-brand-lime">
              <Home className="h-3.5 w-3.5" />
            </span>
            {r.name}
          </span>
          <Pill tone={r.tone}>{r.status}</Pill>
        </Reveal>
      ))}
    </div>
  );
}

function WaterVisual() {
  const [ref, shown] = useInView<HTMLDivElement>();
  const bars = [34, 48, 40, 62, 52, 74, 66, 88, 78, 100];
  return (
    <div ref={ref} data-shown={shown}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        This month
      </p>
      <p className="font-mono-num mt-1 text-[1.75rem] font-bold text-foreground">
        <CountUp value={18.4} decimals={1} /> m³
      </p>
      <div className="mt-3 flex h-24 items-end gap-1.5">
        {bars.map((h, i) => (
          <div
            key={i}
            className="grow-bar flex-1 rounded-t-md bg-brand-water"
            style={
              {
                height: `${h}%`,
                opacity: 0.45 + (i / bars.length) * 0.55,
                "--bar-delay": `${i * 70}ms`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}

function PowerVisual() {
  const [ref, shown] = useInView<HTMLDivElement>();
  const line = "M0 70 C 30 60, 50 52, 80 58 S 130 72, 160 50 S 210 30, 240 38 S 280 20, 300 8";
  return (
    <div ref={ref} data-shown={shown}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        Consumption
      </p>
      <p className="font-mono-num mt-1 text-[1.75rem] font-bold text-foreground">
        <CountUp value={342} /> kWh
      </p>
      <svg viewBox="0 0 300 90" className="mt-3 h-24 w-full overflow-visible" preserveAspectRatio="none">
        <path
          d={`${line} L300 90 L0 90 Z`}
          fill="#f5c400"
          className="transition-opacity duration-1000"
          style={{ opacity: shown ? 0.14 : 0, transitionDelay: "700ms" }}
        />
        <path
          d={line}
          fill="none"
          stroke="#f5c400"
          strokeWidth="3"
          strokeLinecap="round"
          className="draw-line"
          style={{ "--len": 420 } as CSSProperties}
        />
        <circle
          cx="300"
          cy="8"
          r="5"
          fill="#f5c400"
          className="transition-opacity duration-500"
          style={{ opacity: shown ? 1 : 0, transitionDelay: "1.8s" }}
        />
      </svg>
    </div>
  );
}

function Modules({ lang }: { lang: Lang }) {
  const modules = [
    {
      title: "Rental Property",
      tone: "green" as const,
      visual: <RentalVisual />,
      bullets: ["Listings & availability", "Tenancies & move-outs", "Rent review & approvals"],
    },
    {
      title: "Water Management",
      tone: "blue" as const,
      visual: <WaterVisual />,
      bullets: ["Customer accounts", "Meter readings", "Water billing & payments"],
    },
    {
      title: "Electricity Management",
      tone: "yellow" as const,
      visual: <PowerVisual />,
      bullets: ["Electricity customers", "kWh meter readings", "Billing & payment review"],
    },
  ];

  return (
    <section id="features" className="scroll-mt-24 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow={tr(lang, "Everything connected", "Wax walba waa isku xidhan yihiin")}
          title={tr(lang, <>One workspace.<br />Three businesses.</>, <>Hal workspace.<br />Saddex ganacsi.</>)}
          body={tr(
            lang,
            "Run rental properties, water accounts and electricity customers side by side — each with its own data, staff and branding.",
            "Maamul guryaha kirada, xisaabaadka biyaha iyo macaamiisha korontada — mid walba xogtiisa, shaqaalihiisa iyo calaamaddiisa.",
          )}
        />
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {modules.map((m, i) => (
            <Reveal key={m.title} delay={i * 120}>
              <TiltCard className={cn(cardBase, "flex h-full flex-col p-5", ACCENT[m.tone].hover)}>
                <div className="tilt-pop min-h-[168px]">{m.visual}</div>
                <h3 className="mt-6 font-display text-lg font-bold text-foreground">{m.title}</h3>
                <ul className="mt-3 space-y-2 text-[13px] text-muted-foreground">
                  {m.bullets.map((b) => (
                    <li key={b} className="flex items-center gap-2">
                      <Check className={cn("h-3.5 w-3.5", ACCENT[m.tone].text)} />
                      {b}
                    </li>
                  ))}
                </ul>
                <Link
                  to={CREATE_WORKSPACE_PATH}
                  className={cn(
                    "group mt-5 inline-flex items-center gap-1 text-[13px] font-semibold",
                    ACCENT[m.tone].text,
                  )}
                >
                  Explore module
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                </Link>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* How it works                                                        */
/* ------------------------------------------------------------------ */

function HowItWorks({ lang }: { lang: Lang }) {
  const steps = [
    { num: "01", title: "Register", body: "Create an organisation or property workspace in minutes.", icon: FileText, tone: "green" as const },
    { num: "02", title: "Add records", body: "Add properties, customers, staff and service accounts.", icon: Plus, tone: "blue" as const },
    { num: "03", title: "Operate", body: "Capture meter readings, issue bills, review rent payments.", icon: Gauge, tone: "yellow" as const },
    { num: "04", title: "Review", body: "Track balances, account activity and monthly reports.", icon: BarChart3, tone: "green" as const },
  ];
  const [ref, shown] = useInView<HTMLDivElement>();

  return (
    <section id="how-it-works" className="scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow={tr(lang, "How it works", "Sida uu u shaqeeyo")}
          title={tr(
            lang,
            <>From sign-up to first bill<br />in four simple steps.</>,
            <>Laga bilaabo diiwaangelinta ilaa biilka<br />koowaad — afar tallaabo.</>,
          )}
        />

        <div ref={ref} className="relative mt-16">
          {/* connector line */}
          <div className="absolute left-[12.5%] right-[12.5%] top-10 hidden h-px overflow-hidden bg-border md:block dark:bg-white/10">
            <div
              className="h-full bg-brand-water transition-transform duration-[1600ms] ease-out"
              style={{ transform: shown ? "scaleX(1)" : "scaleX(0)", transformOrigin: "left" }}
            />
            <div className="absolute inset-y-0 left-0 w-1/5 bg-white/70 dark:bg-white/60" style={{ animation: "ij-shine-line 3.2s linear infinite" }} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-4">
            {steps.map((s, i) => (
              <Reveal key={s.num} delay={200 + i * 180} className="flex flex-col items-center">
                <div className="relative">
                  <span
                    className="animate-pulse-ring absolute inset-0 rounded-full border-2"
                    style={{ borderColor: ACCENT[s.tone].solid, animationDelay: `${i * 400}ms` }}
                  />
                  <div
                    className={cn(
                      "relative flex h-20 w-20 items-center justify-center rounded-full border-2 bg-card transition-transform duration-300 hover:scale-110 hover:rotate-6 dark:bg-[#0b1526]",
                      ACCENT[s.tone].text,
                    )}
                    style={{ borderColor: ACCENT[s.tone].solid, boxShadow: `0 0 0 6px ${ACCENT[s.tone].solid}1a` }}
                  >
                    <s.icon className="h-7 w-7" />
                  </div>
                </div>
                <div className={cn(cardBase, "mt-6 w-full p-5 text-center transition hover:-translate-y-1", ACCENT[s.tone].hover)}>
                  <p className={cn("font-mono-num text-[11px] font-bold", ACCENT[s.tone].text)}>{s.num}</p>
                  <h3 className="mt-1 font-display text-lg font-bold text-foreground">{s.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Roles                                                               */
/* ------------------------------------------------------------------ */

function Roles({ lang }: { lang: Lang }) {
  const roles = [
    {
      title: "Property Owners / Landlords",
      body: "Publish properties, manage tenancies and move-outs, track rent and approve or reject manual payments.",
      icon: Home,
      tone: "green" as const,
      tags: ["Approve rent", "Tenancies", "Move-outs"],
    },
    {
      title: "Renters / Tenants",
      body: "Browse listings, see tenancy obligations, pay rent with proof and open maintenance requests.",
      icon: UserRound,
      tone: "blue" as const,
      tags: ["Pay rent", "Upload proof", "Maintenance"],
    },
    {
      title: "Water Companies",
      body: "Operate customer accounts, link meters to properties, capture readings and issue water bills.",
      icon: Droplets,
      tone: "blue" as const,
      tags: ["Meters", "Readings", "Water bills"],
    },
    {
      title: "Electricity Companies",
      body: "Manage electricity customers, meters, kWh readings, bills and payment review — fully separate.",
      icon: Zap,
      tone: "yellow" as const,
      tags: ["kWh readings", "Billing", "Payments"],
    },
  ];

  return (
    <section id="solutions" className="scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow={tr(lang, "Built for every role", "Loo dhisay door kasta")}
          title={tr(lang, <>Everyone sees exactly<br />what they need.</>, <>Qof walba wuxuu arkaa<br />waxa uu u baahan yahay.</>)}
          body={tr(
            lang,
            "Each role only reaches the workspaces, records and actions its membership allows.",
            "Door kasta wuxuu gaadhaa oo keliya workspace-yada iyo xogta xubinnimadiisu ogolaato.",
          )}
        />
        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {roles.map((r, i) => (
            <Reveal key={r.title} delay={i * 100} variant={i % 2 === 0 ? "left" : "right"}>
              <TiltCard max={5} className={cn(cardBase, "flex h-full gap-4 p-6", ACCENT[r.tone].hover)}>
                <span
                  className={cn(
                    "animate-wiggle flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border",
                    ACCENT[r.tone].bg,
                    ACCENT[r.tone].border,
                    ACCENT[r.tone].text,
                  )}
                >
                  <r.icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-foreground">{r.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{r.body}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {r.tags.map((t) => (
                      <Pill key={t} tone={r.tone}>
                        {t}
                      </Pill>
                    ))}
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Capabilities                                                        */
/* ------------------------------------------------------------------ */

function Odometer({ value }: { value: string }) {
  const [ref, shown] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className="flex items-center gap-1">
      {value.split("").map((ch, i) =>
        /\d/.test(ch) ? (
          <span
            key={i}
            className="relative h-9 w-7 overflow-hidden rounded-md border border-border bg-background dark:border-white/10 dark:bg-white/[0.04]"
          >
            <span
              className="font-mono-num absolute inset-x-0 top-0 flex flex-col items-center text-lg font-bold text-foreground transition-transform duration-[1600ms] ease-out"
              style={{
                transform: `translateY(-${shown ? Number(ch) * 10 : 0}%)`,
                transitionDelay: `${i * 120}ms`,
              }}
            >
              {Array.from({ length: 10 }).map((_, d) => (
                <span key={d} className="flex h-9 items-center">
                  {d}
                </span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} className="font-mono-num px-0.5 text-lg font-bold text-muted-foreground">
            {ch}
          </span>
        ),
      )}
    </div>
  );
}

function Capabilities({ lang }: { lang: Lang }) {
  const payments = [
    { initials: "AH", name: "Amina Hassan", sub: "Rent · Unit 4B", amount: "$350.00", status: "Approved", tone: "green" as const, color: "#22c55e" },
    { initials: "MO", name: "Mohamed Ali", sub: "Water · W-2041", amount: "$18.40", status: "Pending", tone: "yellow" as const, color: "#2b8cff" },
    { initials: "FA", name: "Fartun Abdi", sub: "Electricity · E-118", amount: "$61.50", status: "Verified API", tone: "blue" as const, color: "#f5c400" },
    { initials: "YU", name: "Yusuf Omar", sub: "Rent · KM4-2", amount: "$420.00", status: "Rejected", tone: "red" as const, color: "#ef4444" },
  ];
  const requests = [
    { title: "Leaking kitchen tap", status: "Open", tone: "red" as const },
    { title: "Broken window lock", status: "In progress", tone: "yellow" as const },
    { title: "Water heater", status: "Completed", tone: "green" as const },
  ];
  const [barsRef, barsShown] = useInView<HTMLDivElement>();
  const reportBars = [44, 62, 58, 80, 66, 96];

  return (
    <section id="capabilities" className="scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow={tr(lang, "Capabilities", "Awoodaha")}
          title={tr(lang, <>Workflows that match<br />real operations.</>, <>Hawlo ku habboon<br />shaqada dhabta ah.</>)}
          body={tr(
            lang,
            "Core features drawn straight from IJAARO requirements — not vague marketing claims.",
            "Astaamo laga soo qaatay shuruudaha IJAARO — ma aha sheegasho suuq-geyn.",
          )}
        />

        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <TiltCard max={3} className={cn(cardBase, "h-full p-6", ACCENT.green.hover)}>
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-green/30 bg-brand-green/10 text-brand-green dark:text-brand-lime">
                  <Wallet className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-foreground">Payment status tracking</h3>
                  <p className="text-[13px] text-muted-foreground">
                    Follow every payment from submission to approval — or verified by API.
                  </p>
                </div>
              </div>
              <div className="mt-5 divide-y divide-border overflow-hidden rounded-xl border border-border dark:divide-white/[0.06] dark:border-white/[0.07]">
                {payments.map((p, i) => (
                  <Reveal
                    key={p.name}
                    variant="left"
                    delay={150 + i * 120}
                    className="flex items-center gap-3 bg-background px-4 py-3 transition hover:bg-muted dark:bg-white/[0.02] dark:hover:bg-white/[0.05]"
                  >
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold text-[#04120a]"
                      style={{ background: p.color }}
                    >
                      {p.initials}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-semibold text-foreground">{p.name}</span>
                      <span className="block text-[11px] text-muted-foreground">{p.sub}</span>
                    </span>
                    <span className="font-mono-num text-[13px] font-semibold text-foreground">{p.amount}</span>
                    <span className="hidden w-24 justify-end sm:flex">
                      <Pill tone={p.tone}>{p.status}</Pill>
                    </span>
                  </Reveal>
                ))}
              </div>
            </TiltCard>
          </Reveal>

          <Reveal delay={120}>
            <TiltCard max={5} className={cn(cardBase, "h-full p-6", ACCENT.blue.hover)}>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-water/30 bg-brand-water/10 text-brand-water">
                <Gauge className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-foreground">Meter reading & billing</h3>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Capture readings, generate bills and keep full billing history.
              </p>
              <div className="mt-5 rounded-xl border border-border bg-background p-4 dark:border-white/[0.07] dark:bg-white/[0.02]">
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>W-2041 · Hodan</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-green/10 px-2 py-0.5 font-semibold text-brand-green dark:text-brand-lime">
                    <span className="animate-blink h-1.5 w-1.5 rounded-full bg-brand-lime" />
                    Live
                  </span>
                </div>
                <div className="mt-3">
                  <Odometer value="01842.6" />
                </div>
                <p className="font-mono-num mt-3 text-[10px] text-brand-water">
                  Prev 01824.2 m³ · Usage 18.4 m³
                </p>
              </div>
            </TiltCard>
          </Reveal>

          <Reveal delay={0}>
            <TiltCard max={5} className={cn(cardBase, "h-full p-6", ACCENT.yellow.hover)}>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-power/40 bg-brand-power/10 text-[#c99a00] dark:text-brand-power">
                <Wrench className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-foreground">Maintenance requests</h3>
              <p className="mt-1 text-[13px] text-muted-foreground">Renters submit, landlords resolve.</p>
              <div className="mt-4 space-y-2">
                {requests.map((r, i) => (
                  <Reveal
                    key={r.title}
                    variant="right"
                    delay={200 + i * 120}
                    className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2 text-[12px] text-foreground dark:border-white/[0.07] dark:bg-white/[0.02]"
                  >
                    {r.title}
                    <Pill tone={r.tone}>{r.status}</Pill>
                  </Reveal>
                ))}
              </div>
            </TiltCard>
          </Reveal>

          <Reveal delay={120}>
            <TiltCard max={5} className={cn(cardBase, "h-full p-6", ACCENT.green.hover)}>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-green/30 bg-brand-green/10 text-brand-green dark:text-brand-lime">
                <BarChart3 className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-foreground">Reports & account history</h3>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Balances, activity and history — scoped to your tenant.
              </p>
              <div ref={barsRef} data-shown={barsShown} className="mt-5 flex h-24 items-end gap-2">
                {reportBars.map((h, i) => (
                  <div
                    key={i}
                    className={cn(
                      "grow-bar flex-1 rounded-t-md",
                      i === reportBars.length - 1 ? "bg-brand-lime" : "bg-brand-water",
                    )}
                    style={{ height: `${h}%`, "--bar-delay": `${i * 110}ms` } as CSSProperties}
                  />
                ))}
              </div>
            </TiltCard>
          </Reveal>

          <Reveal delay={240}>
            <TiltCard max={5} className={cn(cardBase, "relative h-full overflow-hidden p-6", ACCENT.green.hover)}>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-green/30 bg-brand-green/10 text-brand-green dark:text-brand-lime">
                <Lock className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-foreground">Role-based access & isolation</h3>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Membership checks + row-level security on every query.
              </p>
              <div className="mt-6 flex justify-center">
                <div className="relative flex h-24 w-24 items-center justify-center">
                  <span className="animate-pulse-ring absolute inset-0 rounded-full border-2 border-brand-lime" />
                  <span className="animate-pulse-ring absolute inset-0 rounded-full border-2 border-brand-lime" style={{ animationDelay: "1.2s" }} />
                  <span className="animate-float flex h-20 w-20 items-center justify-center rounded-full bg-brand-green text-white shadow-[0_18px_40px_-12px_rgba(34,197,94,0.7)]">
                    <ShieldCheck className="h-9 w-9" />
                  </span>
                </div>
              </div>
            </TiltCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Security                                                            */
/* ------------------------------------------------------------------ */

function Security({ lang }: { lang: Lang }) {
  const points = [
    {
      title: "Role boundaries",
      body: "Landlords approve rent only. Utility staff approve payments for their own service.",
      icon: Users,
      tone: "green" as const,
    },
    {
      title: "Tenant isolation",
      body: "Water Company A can never read Water Company B. Cross-tenant access is denied by policy.",
      icon: Layers,
      tone: "blue" as const,
    },
    {
      title: "Least privilege",
      body: "Renters and customers see only their own tenancy, bills and payment history.",
      icon: UserCheck,
      tone: "yellow" as const,
    },
  ];

  return (
    <section id="security" className="scroll-mt-24 overflow-x-clip py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <SectionHeading
            align="left"
            eyebrow={tr(lang, "Security by design", "Amni laga bilaabo naqshadda")}
            title={tr(
              lang,
              <>Your workspace.<br />Your data. Your rules.</>,
              <>Workspace-kaaga.<br />Xogtaada. Xeerarkaaga.</>,
            )}
            body={tr(
              lang,
              "Tenant-scoped data is isolated with membership checks, role-based authorisation and database Row-Level Security.",
              "Xogta tenant kasta waa go'doonsan tahay — hubinta xubinnimada, oggolaanshaha doorka iyo Row-Level Security.",
            )}
          />
          <div className="mt-8 space-y-4">
            {points.map((p, i) => (
              <Reveal key={p.title} delay={150 + i * 130} variant="left" className="flex gap-4">
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
                    ACCENT[p.tone].bg,
                    ACCENT[p.tone].border,
                    ACCENT[p.tone].text,
                  )}
                >
                  <p.icon className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h3 className="font-display font-bold text-foreground">{p.title}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{p.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal variant="zoom" className="flex justify-center">
          <Globe3D
            tone="green"
            className="w-[min(92vw,560px)]"
            center={
              <span className="flex h-full w-full items-center justify-center rounded-full border-2 border-white/40 text-white">
                <Lock className="h-1/2 w-1/2" strokeWidth={1.75} />
              </span>
            }
          >
            <GlobeSatellite className="left-[6%] top-[4%]" depth={120}>
              <span className="flex items-center gap-2 text-[12px] text-foreground">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-water/15 text-brand-water">
                  <KeyRound className="h-3.5 w-3.5" />
                </span>
                <span className="font-mono-num">{workspaceEntryExample("hodan-properties")}</span>
                <Pill tone="green">Isolated</Pill>
              </span>
            </GlobeSatellite>
            <GlobeSatellite className="bottom-[2%] right-[-2%] hidden sm:block" depth={160} delay={900}>
              <div className="font-mono-num text-left text-[11px] leading-relaxed">
                <div className="mb-2 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  <span className="h-2 w-2 rounded-full bg-brand-power" />
                  <span className="h-2 w-2 rounded-full bg-brand-lime" />
                  <span className="ml-2 text-[10px] text-muted-foreground">policy.sql</span>
                </div>
                <p className="text-brand-water">create policy tenant_isolation</p>
                <p className="pl-3 text-foreground">on bills for select using (</p>
                <p className="pl-6 text-brand-green dark:text-brand-lime">tenant_id = auth.tenant_id()</p>
                <p className="pl-3 text-foreground">);</p>
              </div>
            </GlobeSatellite>
          </Globe3D>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Onboarding                                                          */
/* ------------------------------------------------------------------ */

function Onboarding({ lang }: { lang: Lang }) {
  const [tenantType, setTenantType] = useState("landlord");
  const [colour, setColour] = useState("#22c55e");
  const [template, setTemplate] = useState(1);
  const types = [
    { key: "landlord", label: "Landlord", icon: Home, tone: "green" as const },
    { key: "water", label: "Water company", icon: Droplets, tone: "blue" as const },
    { key: "electricity", label: "Electricity company", icon: Zap, tone: "yellow" as const },
  ];
  const colours = ["#0b1f3a", "#2b8cff", "#22c55e", "#f5c400", "#f87171"];

  return (
    <section id="onboarding" className="scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow={tr(lang, "Company onboarding", "Diiwaangelinta shirkadda")}
          title={tr(lang, <>Live on your own portal<br />in minutes.</>, <>Portaal kuu gaar ah<br />daqiiqado gudahood.</>)}
          body={tr(
            lang,
            "Pick a tenant type, brand your portal and invite your team — without ever mixing data with other companies.",
            "Dooro nooca, calaamadee portaalkaaga oo ku casuun kooxdaada — iyadoo aan xogta lagu qasin shirkado kale.",
          )}
        />

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          <Reveal>
            <TiltCard max={4} className={cn(cardBase, "h-full p-6")}>
              <Pill tone="green">STEP 1</Pill>
              <h3 className="mt-3 font-display text-lg font-bold text-foreground">Choose tenant type</h3>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Landlord, water company or electricity company.
              </p>
              <div className="mt-4 space-y-2" role="radiogroup" aria-label="Tenant type">
                {types.map((t) => {
                  const active = tenantType === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setTenantType(t.key)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-[13px] transition-all",
                        active
                          ? "scale-[1.02] border-brand-green bg-brand-green/10 text-foreground dark:border-brand-lime"
                          : "border-border bg-background text-muted-foreground hover:border-brand-green/40 dark:border-white/[0.07] dark:bg-white/[0.02]",
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <t.icon className={cn("h-4 w-4", ACCENT[t.tone].text)} />
                        {t.label}
                      </span>
                      <span
                        className={cn(
                          "flex h-4 w-4 items-center justify-center rounded-full border-2",
                          active ? "border-brand-lime" : "border-muted-foreground/40",
                        )}
                      >
                        {active && <span className="h-1.5 w-1.5 rounded-full bg-brand-lime" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </TiltCard>
          </Reveal>

          <Reveal delay={130}>
            <TiltCard max={4} className={cn(cardBase, "h-full p-6")}>
              <Pill tone="green">STEP 2</Pill>
              <h3 className="mt-3 font-display text-lg font-bold text-foreground">Brand your portal</h3>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Upload a logo, set colours and pick one of five landing templates.
              </p>
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-dashed border-border bg-background px-3 py-3 dark:border-white/15 dark:bg-white/[0.02]">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-water/10 text-brand-water">
                  <Upload className="h-4 w-4" />
                </span>
                <span className="text-[12px]">
                  <span className="block font-semibold text-foreground">Drop your logo</span>
                  <span className="text-muted-foreground">SVG, PNG · max 2 MB</span>
                </span>
              </div>
              <div className="mt-4 flex items-center gap-2 text-[12px] text-muted-foreground">
                Brand colour
                {colours.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Brand colour ${c}`}
                    onClick={() => setColour(c)}
                    className={cn(
                      "h-5 w-5 rounded-full transition-transform hover:scale-125",
                      colour === c && "ring-2 ring-foreground ring-offset-2 ring-offset-card",
                    )}
                    style={{ background: c }}
                  />
                ))}
              </div>
              <div className="mt-4 grid grid-cols-5 gap-1.5">
                {[0, 1, 2, 3, 4].map((i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Template ${i + 1}`}
                    onClick={() => setTemplate(i)}
                    className={cn(
                      "h-10 rounded-md border transition-all",
                      template === i
                        ? "-translate-y-1 border-2"
                        : "border-border bg-muted dark:border-white/10 dark:bg-white/[0.04]",
                    )}
                    style={template === i ? { borderColor: colour, background: `${colour}22` } : undefined}
                  />
                ))}
              </div>
            </TiltCard>
          </Reveal>

          <Reveal delay={260}>
            <TiltCard max={4} className={cn(cardBase, "h-full p-6")}>
              <Pill tone="green">STEP 3</Pill>
              <h3 className="mt-3 font-display text-lg font-bold text-foreground">Invite your team</h3>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Members sign in on your workspace URL. Membership — not the URL — grants access.
              </p>
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-background py-1.5 pl-3 pr-1.5 dark:border-white/[0.07] dark:bg-white/[0.02]">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="flex-1 text-[12px] text-muted-foreground">staff@hodan.so</span>
                <span className="rounded-lg bg-brand-green px-3 py-1 text-[11px] font-bold text-white dark:bg-brand-lime dark:text-[#04120a]">
                  Invite
                </span>
              </div>
              <div className="mt-4 flex -space-x-2">
                {[
                  ["AH", "#22c55e"],
                  ["MA", "#2b8cff"],
                  ["FO", "#f5c400"],
                ].map(([t, c], i) => (
                  <span
                    key={t}
                    className="animate-pop flex h-8 w-8 items-center justify-center rounded-full border-2 border-card text-[10px] font-bold text-[#04120a]"
                    style={{ background: c, animationDelay: `${i * 150}ms` }}
                  >
                    {t}
                  </span>
                ))}
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-muted text-muted-foreground">
                  <Plus className="h-3.5 w-3.5" />
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <Pill tone="blue">Admin</Pill>
                <Pill tone="blue">Accountant</Pill>
                <Pill tone="blue">Meter reader</Pill>
                <Pill tone="blue">Support</Pill>
              </div>
            </TiltCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* CTA + footer                                                        */
/* ------------------------------------------------------------------ */

function CallToAction({ lang }: { lang: Lang }) {
  return (
    <section id="cta" className="px-4 py-16 sm:px-6">
      <Reveal variant="zoom" className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-[28px] bg-[#0b2a5b] px-6 py-14 sm:px-12 dark:bg-[#0c2350]">
          <div className="bg-grid-on-dark pointer-events-none absolute inset-0" aria-hidden />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-[2.6rem]">
                {tr(
                  lang,
                  <>Bring property & utility<br />operations together.</>,
                  <>Isku keen hawlaha guryaha<br />iyo adeegyada.</>,
                )}
              </h2>
              <p className="mt-4 max-w-xl text-[15px] text-white/75">
                Choose type → admin account → subdomain → branding. Your portal at{" "}
                <code className="font-mono-num text-white">{workspaceEntryExample("slug")}</code> is
                ready today.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={CREATE_WORKSPACE_PATH}>
                  <Button size="lg" className="h-12 rounded-full bg-brand-lime px-7 text-[#04120a] hover:bg-[#2fd46b]">
                    {tr(lang, "Create workspace", "Samee workspace")}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button
                    size="lg"
                    variant="ghost"
                    className="h-12 rounded-full border border-white/25 px-7 text-white hover:bg-white/10 dark:text-white"
                  >
                    {tr(lang, "Login", "Gal")}
                  </Button>
                </Link>
              </div>
            </div>
            <div className="hidden justify-end lg:flex">
              <div className="space-y-3">
                {[
                  { label: "Workspace created", tone: "#22c55e", icon: Building2 },
                  { label: "Branding published", tone: "#f5c400", icon: Layers },
                  { label: "Team invited", tone: "#2b8cff", icon: Users },
                ].map((s, i) => (
                  <Reveal
                    key={s.label}
                    variant="right"
                    delay={200 + i * 180}
                    className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3 text-[13px] font-semibold text-white"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: s.tone }}>
                      <s.icon className="h-4 w-4 text-[#04120a]" />
                    </span>
                    {s.label}
                    <Check className="ml-4 h-4 w-4 text-brand-lime" />
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function SiteFooter({ lang }: { lang: Lang }) {
  const columns = [
    {
      title: "Product",
      links: [
        { label: "Rental", href: "#features" },
        { label: "Water", href: "#features" },
        { label: "Electricity", href: "#features" },
      ],
    },
    {
      title: "Platform",
      links: [
        { label: "Security", href: "#security" },
        { label: "Onboarding", href: "#onboarding" },
        { label: "Capabilities", href: "#capabilities" },
      ],
    },
  ];

  return (
    <footer className="border-t border-border dark:border-white/[0.06]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <BrandLockup className="h-10" />
          <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-muted-foreground">
            {tr(
              lang,
              "Integrated Rental Property and Utility Management System.",
              "Nidaam isku dhafan oo lagu maamulo guryaha kirada iyo adeegyada.",
            )}
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <p className="mb-3 text-[13px] font-bold text-foreground">{col.title}</p>
            <ul className="space-y-2 text-[13px] text-muted-foreground">
              {col.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="transition hover:text-foreground">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <p className="mb-3 text-[13px] font-bold text-foreground">Account</p>
          <ul className="space-y-2 text-[13px] text-muted-foreground">
            <li>
              <Link to="/login" className="transition hover:text-foreground">
                {tr(lang, "Login", "Gal")}
              </Link>
            </li>
            <li>
              <Link to={CREATE_WORKSPACE_PATH} className="transition hover:text-foreground">
                {tr(lang, "Create workspace", "Samee workspace")}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-6 text-[12px] text-muted-foreground sm:px-6 dark:border-white/[0.06]">
        <span>© {new Date().getFullYear()} IJAARO. All rights reserved.</span>
        <span className="font-mono-num">{tenantBaseDomain() ?? "ijaaro.online"}</span>
      </div>
    </footer>
  );
}

export function LandingPage() {
  const [lang] = useLang();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader lang={lang} />
      <main id="top" className="-mt-[68px] pt-[68px]">
        <Hero lang={lang} />
        <Modules lang={lang} />
        <HowItWorks lang={lang} />
        <Roles lang={lang} />
        <Capabilities lang={lang} />
        <Security lang={lang} />
        <Onboarding lang={lang} />
        <CallToAction lang={lang} />
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
