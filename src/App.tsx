import { Collapsible } from "@base-ui/react/collapsible";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { MotionConfig } from "motion/react";
import { useState } from "react";

const LINKEDIN_URL = "https://www.linkedin.com/in/darian-spicer";
const GITHUB_URL = "https://github.com/darianspicer";

const MEASURE = "mx-auto w-full max-w-[1040px] px-5 sm:px-8";

const PRIMARY_LINK =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 min-h-12 rounded-md bg-primary px-5 py-2 text-[0.9375rem] font-medium text-primary-foreground transition-opacity hover:opacity-90 active:opacity-80";
const SECONDARY_LINK =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md border border-input bg-card px-5 py-2 text-[0.9375rem] font-medium text-foreground transition-colors hover:bg-surface-elevated";
const NAV_LINK =
  "inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:px-3";

const EYEBROW = "font-mono text-xs font-medium uppercase tracking-[0.06em] text-accent-text";

type Proof = { metric: string; detail: string; meta: string };
const PROOF: Proof[] = [
  {
    metric: "810+ districts",
    detail: "2,450+ educators and 21,000+ conversations on Destiny AI.",
    meta: "Follett Software · Company-reported, Feb 2026",
  },
  {
    metric: "3–7 hrs/wk",
    detail: "Estimated staff time saved per educator on Destiny AI.",
    meta: "Follett Software · Company-reported, Feb 2026",
  },
  {
    metric: "Add-on → Core",
    detail: "Won C-suite approval to move AI into the core product from observed usage.",
    meta: "Follett Software · Oct 2023 – Jun 2026",
  },
];

type LeadCard = { index: string; title: string; body: string };
const AI_LEADERSHIP: LeadCard[] = [
  {
    index: "01 · Evidence-gated rollout",
    title: "Destiny AI at Follett Software",
    body: "Took Follett's first generative AI product from a proof of concept with Anthropic and AWS through an evidence-gated rollout, partnering with a direct-report Senior Director, AWS, and Anthropic.",
  },
  {
    index: "02 · Core-product judgment",
    title: "Commercial packaging from usage data",
    body: "Recommended and won C-suite approval to move AI from a paid add-on into the core product, based on observed usage data.",
  },
  {
    index: "03 · Responsible AI governance",
    title: "SAFE framework for student data",
    body: "Created Follett's SAFE responsible-AI framework for FERPA- and COPPA-protected student data.",
  },
];

type ScaleCard = { eyebrow: string; title: string; body: string };
const SCALE: ScaleCard[] = [
  {
    eyebrow: "Follett Software · PE-backed K-12 SaaS (Francisco Partners)",
    title: "Org scale and launch cadence",
    body: "Recruited 4 directors and upleveled 16 roles across 12+ major launches in 2.5 years.",
  },
  {
    eyebrow: "Follett Software · Design systems",
    title: "Shared design system",
    body: "Put Follett's design system in place with a director.",
  },
  {
    eyebrow: "Follett Software · Corporate development",
    title: "M&A strategy and integration",
    body: "Led M&A strategy and integration for LivingTree and Master Library; co-defined the build/buy/partner framework.",
  },
  {
    eyebrow: "Macy's · Enterprise commerce",
    title: "Checkout and fulfillment at scale",
    body: "Led cart and checkout across 10 product teams; fulfillment expansion added $50M in incremental revenue (company-reported).",
  },
];

const EARLIER: { eyebrow: string; body: string }[] = [
  {
    eyebrow: "GoGuardian · ML & team leadership",
    body: "Managed 6 direct-report PMs; ML categorization pipeline cut uncategorized sites from 32% baseline to under 1%.",
  },
  {
    eyebrow: "BOLD · Growth & experimentation",
    body: "New onboarding lifted engagement 30% and revenue 23%; A/B testing program raised test velocity 400% and generated $2M in conversion revenue (company-reported, observational).",
  },
];

function EarlierOutcomes() {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible.Root open={open} onOpenChange={setOpen} className="mt-6">
      <Collapsible.Trigger className="inline-flex min-h-11 min-w-11 w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-2 text-left text-[0.9375rem] font-medium text-foreground transition-colors hover:bg-surface-elevated sm:w-auto sm:justify-start">
        <span className="text-left">
          {open ? "Hide earlier scale outcomes" : "Show earlier scale outcomes (GoGuardian, BOLD)"}
        </span>
        <ChevronDown
          aria-hidden="true"
          size={16}
          strokeWidth={1.75}
          className={`shrink-0 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </Collapsible.Trigger>
      <Collapsible.Panel className="hub-disclosure-panel">
        <div
          id="earlier-scale-outcomes"
          className="mt-3 grid gap-3 rounded-lg border border-border bg-surface-elevated p-4 sm:grid-cols-2 sm:gap-6 sm:p-6"
        >
          {EARLIER.map((item) => (
            <div key={item.eyebrow} className="flex flex-col gap-2">
              <p className={EYEBROW}>{item.eyebrow}</p>
              <p className="text-[0.9375rem] leading-relaxed text-foreground">{item.body}</p>
            </div>
          ))}
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-background text-foreground antialiased">
        <a
          href="#main"
          className="fixed left-4 -top-24 z-50 inline-flex min-h-11 min-w-11 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground focus:top-1.5"
        >
          Skip to main content
        </a>

        <header className="sticky top-0 z-30 h-14 border-b border-border bg-background/95 backdrop-blur-xs">
          <div className={`${MEASURE} flex h-full items-center justify-between gap-2`}>
            <a
              href="#top"
              className="inline-flex min-h-11 min-w-11 items-center rounded-md font-serif text-[1.0625rem] font-medium tracking-[-0.01em] text-foreground"
            >
              Darian Spicer
            </a>
            <nav aria-label="Primary">
              <ul className="flex items-center gap-0.5 sm:gap-1">
                <li>
                  <a href="#ai-leadership" className={NAV_LINK}>
                    <span className="sm:hidden">AI</span>
                    <span className="hidden sm:inline">AI leadership</span>
                  </a>
                </li>
                <li>
                  <a href="#scale" className={NAV_LINK}>
                    Scale
                  </a>
                </li>
                <li>
                  <a href="#contact" className={NAV_LINK}>
                    Contact
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </header>

        <main id="main" tabIndex={-1} className="outline-none">
          {/* Section 1 — Hero */}
          <section
            id="top"
            aria-labelledby="hero-heading"
            className="pt-10 pb-10 sm:pt-14 sm:pb-12"
          >
            <div className={MEASURE}>
              <p className={`${EYEBROW} leading-relaxed`}>
                VP, Product &amp; Design · Follett Software{" "}
                <span className="whitespace-nowrap">(Oct 2023 – Jun 2026)</span>
              </p>
              <h1
                id="hero-heading"
                className="mt-4 max-w-[20ch] font-serif text-[2rem] font-medium leading-[1.08] tracking-[-0.024em] text-balance sm:max-w-[22ch] sm:text-[2.75rem] lg:text-[3.25rem]"
              >
                I build the orgs where humans and AI systems ship together.
              </h1>
              <p className="mt-5 max-w-[60ch] text-base leading-[1.55] text-muted-foreground sm:text-lg">
                Took Follett Software&apos;s Destiny AI from proof of concept with Anthropic and AWS
                through an evidence-gated rollout to 810+ districts, paired with student-data
                governance and a commercial move from paid add-on into core.
              </p>
              <div className="mt-7">
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${PRIMARY_LINK} w-full sm:w-auto`}
                >
                  Connect on LinkedIn
                  <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.75} />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </div>
          </section>

          {/* Section 2 — Proof strip */}
          <section aria-label="Verified leadership outcomes" className="pb-12 sm:pb-16">
            <div className={`${MEASURE} grid gap-3 md:grid-cols-3 md:gap-4`}>
              {PROOF.map((p) => (
                <article
                  key={p.metric}
                  className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-sm)] sm:p-6"
                >
                  <p className="font-mono text-[1.75rem] font-medium leading-tight tracking-[-0.02em] text-foreground tabular-nums">
                    {p.metric}
                  </p>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-foreground">
                    {p.detail}
                  </p>
                  <p className="mt-4 pt-1 font-mono text-xs leading-relaxed text-subtle-foreground md:mt-auto md:pt-5">
                    {p.meta.split(" · ").map((part) => (
                      <span key={part} className="block">
                        {part}
                      </span>
                    ))}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Section 3 — How I lead AI */}
          <section
            id="ai-leadership"
            aria-labelledby="ai-leadership-heading"
            className="border-t border-border py-12 sm:py-16"
          >
            <div className={MEASURE}>
              <h2
                id="ai-leadership-heading"
                className="font-serif text-[1.75rem] font-medium leading-[1.2] tracking-[-0.02em] sm:text-[2rem]"
              >
                How I lead AI
              </h2>
              <p className="mt-2 text-base text-muted-foreground">
                Judgment and execution across regulated, trust-sensitive B2B SaaS.
              </p>
              <div className="mt-8 grid gap-3 md:grid-cols-3 md:gap-4">
                {AI_LEADERSHIP.map((c) => (
                  <article
                    key={c.index}
                    className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-sm)] sm:p-6"
                  >
                    <p className={EYEBROW}>{c.index}</p>
                    <h3 className="mt-3 text-[1.0625rem] font-semibold leading-[1.3] tracking-[-0.01em]">
                      {c.title}
                    </h3>
                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-foreground">
                      {c.body}
                    </p>
                  </article>
                ))}
              </div>
              <div className="mt-4 rounded-lg border border-border bg-surface-elevated px-4 py-3.5 sm:px-6">
                <p className="text-[0.9375rem] leading-relaxed text-foreground">
                  <span className="font-medium">Working prototypes:</span> I specify, direct, and
                  evaluate working prototypes with AI tools.
                </p>
              </div>
            </div>
          </section>

          {/* Section 4 — Scale and leadership */}
          <section
            id="scale"
            aria-labelledby="scale-heading"
            className="border-t border-border py-12 sm:py-16"
          >
            <div className={MEASURE}>
              <h2
                id="scale-heading"
                className="font-serif text-[1.75rem] font-medium leading-[1.2] tracking-[-0.02em] sm:text-[2rem]"
              >
                Scale and leadership
              </h2>
              <p className="mt-2 text-base text-muted-foreground">
                Operating scope across PE-backed and enterprise product teams.
              </p>
              <div className="mt-8 grid gap-3 md:grid-cols-2 md:gap-4">
                {SCALE.map((c) => (
                  <article
                    key={c.title}
                    className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-sm)] sm:p-6"
                  >
                    <p className={EYEBROW.replace("tracking-[0.06em]", "tracking-normal")}>
                      {c.eyebrow.includes(" (") ? (
                        <>
                          {c.eyebrow.slice(0, c.eyebrow.indexOf(" ("))}{" "}
                          <span className="whitespace-nowrap">
                            {c.eyebrow.slice(c.eyebrow.indexOf(" (") + 1)}
                          </span>
                        </>
                      ) : (
                        c.eyebrow
                      )}
                    </p>
                    <h3 className="mt-3 text-[1.0625rem] font-semibold leading-[1.3] tracking-[-0.01em]">
                      {c.title}
                    </h3>
                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-foreground">
                      {c.body}
                    </p>
                  </article>
                ))}
              </div>
              <EarlierOutcomes />
            </div>
          </section>

          {/* Section 5 — Contact */}
          <section
            id="contact"
            aria-labelledby="contact-heading"
            className="border-t border-border pt-12 pb-10 sm:pt-16 sm:pb-14"
          >
            <div className={MEASURE}>
              <div className="rounded-xl border border-border bg-card p-6 shadow-[var(--shadow-sm)] sm:p-10">
                <h2
                  id="contact-heading"
                  className="font-serif text-[1.75rem] font-medium leading-[1.2] tracking-[-0.02em] sm:text-[2rem]"
                >
                  Start a conversation
                </h2>
                <p className="mt-2 text-base text-muted-foreground">
                  VP of Product, Head of Product, or Head of AI Product.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:gap-4">
                  <a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${PRIMARY_LINK} w-full flex-col gap-0 py-2.5 sm:w-auto sm:min-w-[15rem]`}
                  >
                    <span className="inline-flex items-center gap-2">
                      Connect on LinkedIn
                      <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.75} />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </span>
                    <span className="font-mono text-xs font-normal text-primary-foreground/80">
                      linkedin.com/in/darian-spicer
                    </span>
                  </a>
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${SECONDARY_LINK} w-full flex-col gap-0 py-2.5 sm:w-auto sm:min-w-[15rem]`}
                  >
                    <span className="inline-flex items-center gap-2">
                      Inspect GitHub
                      <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.75} />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </span>
                    <span className="font-mono text-xs font-normal text-muted-foreground">
                      github.com/darianspicer
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-border py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div className={MEASURE}>
            <p className="text-sm text-muted-foreground">
              Darian Spicer · Product &amp; Design Leadership
            </p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
