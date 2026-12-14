import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Cloud,
  Droplets,
  FileText,
  Gauge,
  Home,
  KeyRound,
  Layers,
  Lock,
  Menu,
  MonitorSmartphone,
  PlayCircle,
  Plus,
  ShieldCheck,
  UserCheck,
  Users,
  Wallet,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { BrandLockup, IjaaroMark } from "@/components/brand/BrandMark";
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

type Accent = "green" | "blue" | "yellow" | "red";

const ACCENT = {
  green: {
    text: "text-brand-green dark:text-brand-lime",
    bg: "bg-brand-green/10 dark:bg-brand-lime/10",
    border: "border-brand-green/30 dark:border-brand-lime/30",
    solid: "#1fbfa6",
    hover: "hover:border-brand-green/50 dark:hover:border-brand-lime/40",
  },
  blue: {
    text: "text-brand-water",
    bg: "bg-brand-water/10",
    border: "border-brand-water/30",
    solid: "#14a08b",
    hover: "hover:border-brand-water/50",
  },
  yellow: {
    text: "text-[#c96a00] dark:text-brand-power",
    bg: "bg-brand-power/15 dark:bg-brand-power/10",
    border: "border-brand-power/40 dark:border-brand-power/30",
    solid: "#fd8901",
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
  "rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(2,73,66,0.04)] dark:border-white/[0.07] dark:bg-[#08201c] dark:shadow-none";


/* ------------------------------------------------------------------ */
/* Header                                                              */
/* ------------------------------------------------------------------ */

const SECTION_IDS = ["top", "features", "how-it-works", "capabilities", "security"] as const;

function navLinks(lang: Lang) {
  return [
    { id: "top", label: tr(lang, "Home", "Hoyga") },
    { id: "features", label: tr(lang, "Features", "Astaamaha") },
    { id: "how-it-works", label: tr(lang, "How It Works", "Sida uu u shaqeeyo") },
    { id: "capabilities", label: tr(lang, "Capabilities", "Awoodaha") },
    { id: "security", label: tr(lang, "Security", "Amniga") },
  ];
}

/** Tracks scroll position (for the header) and which section is in view. */
function useScrollSpy() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("top");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      let current = "top";
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 120) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return { scrolled, active };
}

function SiteHeader({ lang }: { lang: Lang }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrolled, active } = useScrollSpy();
  const links = navLinks(lang);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-all duration-300",
        scrolled
          ? "border-border bg-card/95 shadow-[0_10px_30px_-18px_rgba(2,73,66,0.45)] backdrop-blur-md dark:border-white/10 dark:bg-[#05201c]/95"
          : "border-transparent bg-card dark:bg-[#05201c]",
      )}
    >
      {/* thin brand bar */}
      <div className="flex h-1">
        <span className="flex-[3] bg-brand-teal" />
        <span className="flex-1 bg-brand-power" />
      </div>
      <div
        className={cn(
          "mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 transition-all duration-300 sm:px-6",
          scrolled ? "h-16" : "h-[76px]",
        )}
      >
        <a href="#top" className="flex shrink-0 items-center" aria-label="IJAARO home">
          <BrandLockup
            className={cn("transition-all duration-300", scrolled ? "h-10" : "h-12")}
          />
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((link) => {
            const isActive = active === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "group relative rounded-lg px-3.5 py-2 text-[14px] font-medium transition-colors",
                  isActive
                    ? "font-semibold text-brand-teal dark:text-white"
                    : "text-muted-foreground hover:text-brand-teal dark:hover:text-white",
                )}
              >
                {link.label}
                <span
                  className={cn(
                    "absolute inset-x-3.5 -bottom-0.5 h-[3px] origin-left rounded-full bg-brand-power transition-transform duration-300",
                    isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                  )}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <LangToggle className="hidden sm:inline-flex" />
          <ThemeToggle />
          <Link to="/login" className="hidden sm:inline-flex">
            <Button variant="outline" className="h-10 rounded-xl px-5">
              {tr(lang, "Log In", "Gal")}
            </Button>
          </Link>
          <Link to={CREATE_WORKSPACE_PATH} className="hidden md:inline-flex">
            <Button className="h-10 rounded-xl px-5">
              {tr(lang, "Get Started", "Bilow")}
            </Button>
          </Link>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-brand-teal lg:hidden dark:border-white/10 dark:text-white"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="animate-fade-up border-t border-border bg-card px-4 pb-4 pt-2 lg:hidden dark:border-white/10 dark:bg-[#05201c]">
          <ul className="space-y-1">
            {links.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-3 py-2.5 text-[15px]",
                    active === link.id
                      ? "bg-brand-teal/10 font-semibold text-brand-teal dark:text-white"
                      : "text-muted-foreground hover:bg-muted",
                  )}
                >
                  {link.label}
                  {active === link.id && <span className="h-2 w-2 rounded-full bg-brand-power" />}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center gap-2 px-1">
            <LangToggle />
            <Link to="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
              <Button variant="outline" className="h-10 w-full rounded-xl">
                {tr(lang, "Log In", "Gal")}
              </Button>
            </Link>
            <Link to={CREATE_WORKSPACE_PATH} className="flex-1" onClick={() => setMobileOpen(false)}>
              <Button className="h-10 w-full rounded-xl">{tr(lang, "Get Started", "Bilow")}</Button>
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  iconClass,
}: {
  icon: typeof Home;
  label: string;
  value: ReactNode;
  hint: string;
  iconClass: string;
}) {
  return (
    <div className="flex items-center gap-3 text-left">
      <span className={cn("flex h-11 w-11 items-center justify-center rounded-xl", iconClass)}>
        <Icon className="h-5 w-5" />
      </span>
      <span className="flex flex-col">
        <span className="text-[11px] font-semibold text-muted-foreground">{label}</span>
        <span className="font-display text-xl font-extrabold leading-tight text-foreground">
          {value}
        </span>
        <span className="text-[10px] font-semibold text-brand-green dark:text-brand-lime">{hint}</span>
      </span>
    </div>
  );
}

function Hero({ lang }: { lang: Lang }) {
  const checks = [
    tr(lang, "Property Management", "Maamulka guryaha"),
    tr(lang, "Rent & Payments", "Kirada & lacag-bixinta"),
    tr(lang, "Utility Billing", "Biilasha adeegyada"),
    tr(lang, "Multi-Tenant (SaaS)", "Multi-Tenant (SaaS)"),
  ];

  return (
    <section id="top" className="relative overflow-hidden bg-brand-teal pb-32 text-white sm:pb-36">
      <div className="bg-grid-on-dark pointer-events-none absolute inset-0" aria-hidden />
      {/* solid orange brand sweep (no gradient) */}
      <div
        className="pointer-events-none absolute -right-40 top-1/2 hidden h-[760px] w-[760px] -translate-y-1/2 rounded-full border-[18px] border-brand-power/90 lg:block"
        aria-hidden
      />
      <div
        className="animate-spin-slow pointer-events-none absolute -right-24 top-1/2 hidden h-[620px] w-[620px] -translate-y-1/2 rounded-full border border-dashed border-white/20 lg:block"
        aria-hidden
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-4 pt-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
        <div>
          <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[12px] font-semibold">
            <span className="h-2 w-2 rounded-full bg-brand-power animate-blink" />
            {tr(lang, "Integrated Management Platform", "Madal maamul oo isku dhafan")}
          </span>

          <h1
            className="animate-fade-up mt-6 font-display text-[2.5rem] font-extrabold leading-[1.08] tracking-tight sm:text-[3.2rem] lg:text-[3.1rem] xl:text-[3.5rem]"
            style={{ animationDelay: "120ms" }}
          >
            {tr(lang, "Rental Property &", "Maamulka Guryaha &")}
            <br />
            {tr(lang, "Utility Management", "Adeegyada")}
            <br />
            <span className="text-brand-power">
              {tr(lang, "All in One Platform", "Hal Madal oo Dhan")}
            </span>
          </h1>

          <p
            className="animate-fade-up mt-6 max-w-xl text-[16px] leading-relaxed text-white/80"
            style={{ animationDelay: "240ms" }}
          >
            {tr(
              lang,
              "Manage your properties, tenants, rent payments, water and electricity billing — each organisation in its own secure, branded workspace.",
              "Maamul guryahaaga, kireystayaasha, lacag-bixinta kirada, biilasha biyaha iyo korontada — urur kasta workspace u gaar ah oo ammaan ah.",
            )}
          </p>

          <div
            className="animate-fade-up mt-8 flex flex-wrap gap-3"
            style={{ animationDelay: "360ms" }}
          >
            <Link to={CREATE_WORKSPACE_PATH}>
              <Button className="group h-12 rounded-xl px-7 text-[15px]">
                {tr(lang, "Get Started", "Bilow hadda")}
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </Button>
            </Link>
            <a href="#how-it-works">
              <Button
                variant="ghost"
                className="h-12 rounded-xl border-2 border-white/80 px-6 text-[15px] text-white hover:bg-white hover:text-brand-teal dark:text-white"
              >
                <PlayCircle className="h-4 w-4" />
                {tr(lang, "See How It Works", "Eeg sida uu u shaqeeyo")}
              </Button>
            </a>
          </div>

          <ul
            className="animate-fade-up mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-medium text-white/90"
            style={{ animationDelay: "480ms" }}
          >
            {checks.map((c) => (
              <li key={c} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-brand-power" />
                {c}
              </li>
            ))}
          </ul>
        </div>

        {/* Big 3D network globe */}
        <div className="relative flex justify-center lg:justify-end">
          <Globe3D tone="night" className="w-[min(92vw,560px)]">
            <GlobeSatellite className="right-[-2%] top-[6%] hidden sm:block" depth={150}>
              <StatCard
                icon={Wallet}
                label="Rent Collection"
                value={<CountUp value={12400} prefix="$" />}
                hint="↑ +8% this month"
                iconClass="bg-brand-teal text-white"
              />
            </GlobeSatellite>
            <GlobeSatellite className="left-[2%] top-[24%] hidden sm:block" depth={120} delay={500}>
              <StatCard
                icon={Home}
                label="Properties"
                value={<CountUp value={24} />}
                hint="Active properties"
                iconClass="bg-brand-teal/10 text-brand-teal dark:bg-white/10 dark:text-white"
              />
            </GlobeSatellite>
            <GlobeSatellite className="bottom-[18%] left-[4%] hidden sm:block" depth={170} delay={1000}>
              <StatCard
                icon={Users}
                label="Tenants"
                value={<CountUp value={186} />}
                hint="Active tenants"
                iconClass="bg-brand-teal/10 text-brand-teal dark:bg-white/10 dark:text-white"
              />
            </GlobeSatellite>
            <GlobeSatellite className="bottom-[10%] right-[0%] hidden sm:block" depth={130} delay={1500}>
              <StatCard
                icon={Zap}
                label="Utility Bills"
                value={<CountUp value={3620} prefix="$" />}
                hint="Water & Electricity"
                iconClass="bg-brand-power/15 text-brand-power"
              />
            </GlobeSatellite>
          </Globe3D>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Who it's for — strip overlapping the hero                           */
/* ------------------------------------------------------------------ */

function AudienceStrip({ lang }: { lang: Lang }) {
  const items = [
    {
      icon: Home,
      title: tr(lang, "Landlords / Owners", "Mulkiilayaasha"),
      body: tr(lang, "Manage properties, tenants and rent easily.", "Si fudud u maamul guryaha, kireystayaasha iyo kirada."),
      color: "text-brand-power",
    },
    {
      icon: Users,
      title: tr(lang, "Tenants / Renters", "Kireystayaasha"),
      body: tr(lang, "View property, pay rent and utility bills online.", "Eeg gurigaaga, bixi kirada iyo biilasha online."),
      color: "text-brand-power",
    },
    {
      icon: Droplets,
      title: tr(lang, "Water Companies", "Shirkadaha Biyaha"),
      body: tr(lang, "Record usage, generate bills and collect payments.", "Diiwaangeli isticmaalka, samee biilal, ururi lacagaha."),
      color: "text-brand-green dark:text-brand-lime",
    },
    {
      icon: Zap,
      title: tr(lang, "Electricity Companies", "Shirkadaha Korontada"),
      body: tr(lang, "Manage meters, billing and payments efficiently.", "Si hufan u maamul mitirada, biilasha iyo lacagaha."),
      color: "text-brand-power",
    },
  ];

  return (
    <section id="features" className="relative z-10 -mt-20 scroll-mt-28 px-4 sm:px-6">
      <Reveal
        variant="zoom"
        className="mx-auto grid max-w-6xl gap-0 overflow-hidden rounded-3xl border border-border bg-card shadow-[0_30px_70px_-30px_rgba(2,73,66,0.45)] sm:grid-cols-2 lg:grid-cols-4 dark:border-white/10 dark:bg-[#08201c]"
      >
        {items.map((it, i) => (
          <div
            key={it.title}
            className={cn(
              "group flex gap-4 p-6 transition-colors hover:bg-muted/60 dark:hover:bg-white/[0.03]",
              i > 0 && "lg:border-l border-border dark:border-white/[0.07]",
              i % 2 === 1 && "sm:border-l lg:border-l",
              i >= 2 && "sm:border-t lg:border-t-0",
            )}
          >
            <it.icon
              className={cn("h-10 w-10 shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110", it.color)}
              strokeWidth={1.6}
            />
            <div>
              <h3 className="font-display text-[15px] font-bold text-foreground">{it.title}</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{it.body}</p>
            </div>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Why choose IJAARO                                                   */
/* ------------------------------------------------------------------ */

function WhyChoose({ lang }: { lang: Lang }) {
  const items = [
    {
      icon: Layers,
      title: tr(lang, "All in One", "Wax walba hal meel"),
      body: tr(lang, "Rental, water and electricity management in one platform.", "Kirada, biyaha iyo korontada hal madal."),
    },
    {
      icon: ShieldCheck,
      title: tr(lang, "Secure & Reliable", "Ammaan & lagu kalsoonaan karo"),
      body: tr(lang, "Role-based access with strong data security (RLS).", "Oggolaansho door-ku-salaysan iyo amni xog oo adag (RLS)."),
    },
    {
      icon: BarChart3,
      title: tr(lang, "Reports & Analytics", "Warbixinno & falanqayn"),
      body: tr(lang, "Track income, usage and property performance.", "La soco dakhliga, isticmaalka iyo waxqabadka guryaha."),
    },
    {
      icon: Cloud,
      title: tr(lang, "Multi-Tenant (SaaS)", "Multi-Tenant (SaaS)"),
      body: tr(lang, "Serve multiple landlords, companies and organisations.", "U adeeg mulkiilayaal, shirkado iyo ururo badan."),
    },
    {
      icon: MonitorSmartphone,
      title: tr(lang, "Works on Every Device", "Qalab kasta wuu ka shaqeeyaa"),
      body: tr(lang, "Fully responsive — desktop, tablet and phone browsers.", "Kumbiyuutar, tablet iyo telefoon — browser kasta."),
    },
  ];

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-brand-teal sm:text-[2.5rem] dark:text-white">
            {tr(lang, "Why Choose", "Maxaad u dooranaysaa")}{" "}
            <span className="text-brand-power">IJAARO?</span>
          </h2>
          <p className="mt-3 text-[15px] text-muted-foreground">
            {tr(
              lang,
              "A complete, secure and scalable solution for rental and utility operations.",
              "Xal dhammaystiran, ammaan ah oo kori kara oo loogu talagalay kirada iyo adeegyada.",
            )}
          </p>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {items.map((it, i) => (
            <Reveal key={it.title} delay={i * 90}>
              <TiltCard
                max={7}
                className="group h-full rounded-2xl border border-border bg-card p-6 text-center transition-shadow hover:border-brand-power/50 hover:shadow-[0_24px_50px_-28px_rgba(2,73,66,0.5)] dark:border-white/[0.07] dark:bg-[#08201c]"
              >
                <span className="tilt-pop mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-teal/[0.07] text-brand-teal transition-colors duration-300 group-hover:bg-brand-teal group-hover:text-white dark:bg-white/5 dark:text-brand-lime dark:group-hover:bg-brand-lime dark:group-hover:text-[#022420]">
                  <it.icon className="h-7 w-7" strokeWidth={1.6} />
                </span>
                <h3 className="mt-4 font-display text-[16px] font-bold text-foreground">{it.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{it.body}</p>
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
                      "relative flex h-20 w-20 items-center justify-center rounded-full border-2 bg-card transition-transform duration-300 hover:scale-110 hover:rotate-6 dark:bg-[#08201c]",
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
    { initials: "AH", name: "Amina Hassan", sub: "Rent · Unit 4B", amount: "$350.00", status: "Approved", tone: "green" as const, color: "#1fbfa6" },
    { initials: "MO", name: "Mohamed Ali", sub: "Water · W-2041", amount: "$18.40", status: "Pending", tone: "yellow" as const, color: "#14a08b" },
    { initials: "FA", name: "Fartun Abdi", sub: "Electricity · E-118", amount: "$61.50", status: "Verified API", tone: "blue" as const, color: "#fd8901" },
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
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-power/40 bg-brand-power/10 text-[#c96a00] dark:text-brand-power">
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
                  <span className="animate-float flex h-20 w-20 items-center justify-center rounded-full bg-brand-green text-white shadow-[0_18px_40px_-12px_rgba(31,191,166,0.7)]">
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
            tone="night"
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
/* CTA + footer                                                        */
/* ------------------------------------------------------------------ */

function DeviceMockup() {
  const [ref, shown] = useInView<HTMLDivElement>();
  const bars = [30, 42, 38, 55, 48, 64, 58, 72, 66, 84, 78, 96];
  return (
    <div ref={ref} data-shown={shown} className="relative mx-auto w-full max-w-[460px]">
      {/* laptop */}
      <div className="animate-float-slow">
        <div className="rounded-t-2xl border-[6px] border-[#0d1f1c] bg-[#0d1f1c] shadow-2xl">
          <div className="flex h-[230px] overflow-hidden rounded-t-lg bg-white dark:bg-[#0a1c19]">
            <div className="w-[26%] bg-brand-teal p-2.5">
              <IjaaroMark tone="light" className="h-6" />
              <div className="mt-3 space-y-1.5">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <span
                    key={i}
                    className={cn("block h-2 rounded-full", i === 0 ? "w-4/5 bg-brand-power" : "w-3/5 bg-white/25")}
                  />
                ))}
              </div>
            </div>
            <div className="flex-1 p-3">
              <div className="grid grid-cols-3 gap-2">
                {[
                  ["Properties", "24"],
                  ["Tenants", "186"],
                  ["Paid %", "88"],
                ].map(([l, v]) => (
                  <div key={l} className="rounded-md border border-border p-1.5 dark:border-white/10">
                    <p className="text-[7px] text-muted-foreground">{l}</p>
                    <p className="font-display text-[13px] font-extrabold text-foreground">{v}</p>
                  </div>
                ))}
              </div>
              <div className="mt-2 rounded-md border border-border p-2 dark:border-white/10">
                <p className="text-[7px] font-semibold text-muted-foreground">Rent collection</p>
                <div className="mt-1 flex h-[110px] items-end gap-1">
                  {bars.map((h, i) => (
                    <span
                      key={i}
                      className={cn("grow-bar flex-1 rounded-t-sm", i === bars.length - 1 ? "bg-brand-power" : "bg-brand-teal")}
                      style={{ height: `${h}%`, "--bar-delay": `${i * 60}ms` } as CSSProperties}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="mx-[-6%] h-3 rounded-b-2xl bg-[#c9d6d3] dark:bg-[#2a3f3b]" />
      </div>
      {/* phone */}
      <div className="animate-float absolute -bottom-6 right-[-4%] w-[118px]" style={{ animationDelay: "1.2s" }}>
        <div className="rounded-[22px] border-[5px] border-[#0d1f1c] bg-white p-2 shadow-2xl dark:bg-[#0a1c19]">
          <div className="flex h-[170px] flex-col items-center justify-center rounded-2xl">
            <IjaaroMark className="h-12" />
            <p className="mt-2 font-display text-[13px] font-extrabold text-brand-teal dark:text-white">IJAARO</p>
            <span className="mt-3 h-1.5 w-12 rounded-full bg-brand-power" />
          </div>
        </div>
      </div>
    </div>
  );
}

function CallToAction({ lang }: { lang: Lang }) {
  return (
    <section className="px-4 py-16 sm:px-6">
      <Reveal variant="zoom" className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-[28px] bg-brand-teal px-6 py-14 text-white sm:px-12">
          <div className="bg-grid-on-dark pointer-events-none absolute inset-0" aria-hidden />
          {/* solid orange corner sweep */}
          <div
            className="pointer-events-none absolute -bottom-44 -right-28 h-80 w-80 rounded-full bg-brand-power"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -bottom-56 -right-6 h-80 w-80 rounded-full border-[10px] border-[#ffb35c]"
            aria-hidden
          />
          <div className="relative grid items-center gap-12 lg:grid-cols-2">
            <DeviceMockup />
            <div>
              <h2 className="font-display text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-[2.4rem]">
                {tr(
                  lang,
                  "Ready to Digitize Your Property & Utility Operations?",
                  "Diyaar ma u tahay inaad dijitaal ka dhigto hawlaha guryaha iyo adeegyada?",
                )}
              </h2>
              <p className="mt-4 max-w-lg text-[15px] text-white/80">
                {tr(
                  lang,
                  "Join IJAARO today and manage your rentals, tenants, water and electricity — smarter, faster and more efficiently.",
                  "Ku biir IJAARO maanta oo maamul kirada, kireystayaasha, biyaha iyo korontada — si caqli badan oo dhakhso ah.",
                )}{" "}
                <span className="text-white/60">
                  {tr(lang, "Your portal:", "Portaalkaaga:")}{" "}
                  <code className="font-mono-num text-white">{workspaceEntryExample("slug")}</code>
                </span>
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={CREATE_WORKSPACE_PATH}>
                  <Button className="group h-12 rounded-xl px-7 text-[15px]">
                    {tr(lang, "Create Your Account", "Samee akoonkaaga")}
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button
                    variant="ghost"
                    className="h-12 rounded-xl border-2 border-white/80 px-7 text-[15px] text-white hover:bg-white hover:text-brand-teal dark:text-white"
                  >
                    {tr(lang, "Log In", "Gal")}
                  </Button>
                </Link>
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
      title: tr(lang, "Product", "Alaabta"),
      links: [
        { label: tr(lang, "Features", "Astaamaha"), href: "#features" },
        { label: tr(lang, "How It Works", "Sida uu u shaqeeyo"), href: "#how-it-works" },
        { label: tr(lang, "Capabilities", "Awoodaha"), href: "#capabilities" },
      ],
    },
    {
      title: tr(lang, "Platform", "Madasha"),
      links: [
        { label: tr(lang, "Security", "Amniga"), href: "#security" },
        { label: tr(lang, "Log In", "Gal"), to: "/login" },
        { label: tr(lang, "Create Workspace", "Samee workspace"), to: CREATE_WORKSPACE_PATH },
      ],
    },
  ];

  return (
    <footer className="bg-[#01302b] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <BrandLockup tone="light" className="h-12" />
          <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-white/70">
            {tr(
              lang,
              "Integrated Rental Property and Utility Management System.",
              "Nidaam isku dhafan oo lagu maamulo guryaha kirada iyo adeegyada.",
            )}
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title} className="md:border-l md:border-white/10 md:pl-8">
            <p className="mb-3 text-[14px] font-bold">{col.title}</p>
            <ul className="space-y-2 text-[13px] text-white/70">
              {col.links.map((l) => (
                <li key={l.label}>
                  {"to" in l && l.to ? (
                    <Link to={l.to} className="transition hover:text-brand-power">
                      {l.label}
                    </Link>
                  ) : (
                    <a href={"href" in l ? l.href : "#top"} className="transition hover:text-brand-power">
                      {l.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 border-t border-white/10 px-4 py-6 text-[12px] text-white/60 sm:px-6">
        <span>© {new Date().getFullYear()} IJAARO. All rights reserved.</span>
        <span className="flex items-center gap-2">
          Rental <span className="h-1 w-1 rounded-full bg-brand-power" /> Water{" "}
          <span className="h-1 w-1 rounded-full bg-brand-power" /> Electricity{" "}
          <span className="h-1 w-1 rounded-full bg-brand-power" /> Maintenance
        </span>
      </div>
    </footer>
  );
}

export function LandingPage() {
  const [lang] = useLang();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader lang={lang} />
      <main>
        <Hero lang={lang} />
        <AudienceStrip lang={lang} />
        <WhyChoose lang={lang} />
        <HowItWorks lang={lang} />
        <Capabilities lang={lang} />
        <Security lang={lang} />
        <CallToAction lang={lang} />
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
