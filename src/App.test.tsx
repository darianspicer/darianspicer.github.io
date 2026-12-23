import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "./App";

const LINKEDIN = "https://www.linkedin.com/in/darian-spicer";
const GITHUB = "https://github.com/darianspicer";

describe("Personal Hub", () => {
  it("renders all 5 sections with landmarks and the exact hero copy", () => {
    render(<App />);
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: /primary/i })).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "I build the orgs where humans and AI systems ship together.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, el) =>
          el?.tagName === "P" &&
          el.textContent === "VP, Product & Design · Follett Software (Oct 2023 – Jun 2026)",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Verified leadership outcomes" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "How I lead AI" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Scale and leadership" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Start a conversation" }),
    ).toBeInTheDocument();
    expect(document.querySelectorAll("main section")).toHaveLength(5);
  });

  it("renders the 3 proof-strip numbers with company and period labels", () => {
    render(<App />);
    const strip = screen.getByRole("region", { name: "Verified leadership outcomes" });
    expect(within(strip).getByText("810+ districts")).toBeInTheDocument();
    expect(within(strip).getByText("3–7 hrs/wk")).toBeInTheDocument();
    expect(within(strip).getByText("Add-on → Core")).toBeInTheDocument();
    // Polish 3: meta renders as stacked lines (company, then period/label) with no middot.
    const metas = [...strip.querySelectorAll("article")].map((card) =>
      [...(card.querySelectorAll("p").item(2)?.querySelectorAll("span") ?? [])].map(
        (span) => span.textContent,
      ),
    );
    expect(metas).toEqual([
      ["Follett Software", "Company-reported, Feb 2026"],
      ["Follett Software", "Company-reported, Feb 2026"],
      ["Follett Software", "Oct 2023 – Jun 2026"],
    ]);
    expect(strip.textContent).not.toContain("·");
  });

  it("links only to the 2 verified URLs, opening off-site links in a new tab safely", () => {
    render(<App />);
    const hrefs = screen
      .getAllByRole("link")
      .map((a) => a.getAttribute("href") ?? "")
      .filter((h) => !h.startsWith("#"));
    expect(new Set(hrefs)).toEqual(new Set([LINKEDIN, GITHUB]));
    for (const a of screen.getAllByRole("link")) {
      const href = a.getAttribute("href") ?? "";
      if (href.startsWith("http")) {
        expect(a).toHaveAttribute("target", "_blank");
        expect(a.getAttribute("rel")).toContain("noopener");
      }
    }
    expect(screen.getAllByRole("link", { name: /linkedin/i })).toHaveLength(2);
    expect(screen.getByRole("link", { name: /github/i })).toBeInTheDocument();
  });

  it("keeps earlier scale outcomes (GoGuardian, BOLD) collapsed, then expands and collapses accessibly", async () => {
    const user = userEvent.setup();
    render(<App />);
    const trigger = screen.getByRole("button", {
      name: /show earlier scale outcomes \(goguardian, bold\)/i,
    });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText(/Managed 6 direct-report PMs/)).not.toBeInTheDocument();

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveTextContent("Hide earlier scale outcomes");
    expect(
      screen.getByText(
        "Managed 6 direct-report PMs; ML categorization pipeline cut uncategorized sites from 32% baseline to under 1%.",
      ),
    ).toBeVisible();
    expect(screen.getByText(/company-reported, observational/)).toBeVisible();

    trigger.focus();
    await user.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("uses the locked Option C headline and the first-person P12 callout", () => {
    render(<App />);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1).toHaveTextContent("I build the orgs where humans and AI systems ship together.");
    expect(h1.className).toContain("font-serif");
    expect(
      screen.queryByText(/Product leader who takes AI from proof of concept/i),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(
        /Took Follett Software's Destiny AI from proof of concept with Anthropic and AWS/,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Took Follett's first generative AI product from a proof of concept with Anthropic and AWS/,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Led Follett Software's Destiny AI/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Led Follett's first generative AI product/)).not.toBeInTheDocument();
    expect(
      screen.getByText("I specify, direct, and evaluate working prototypes with AI tools.", {
        exact: false,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Specifies, directs, and evaluates/)).not.toBeInTheDocument();
  });

  it("keeps the hero date range and the Francisco Partners parenthetical unbreakable", () => {
    const { container } = render(<App />);
    const date = [...container.querySelectorAll("span")].find(
      (el) => el.textContent === "(Oct 2023 – Jun 2026)",
    );
    expect(date?.className).toContain("whitespace-nowrap");
    const partners = [...container.querySelectorAll("span")].find(
      (el) => el.textContent === "(Francisco Partners)",
    );
    expect(partners?.className).toContain("whitespace-nowrap");
    expect(partners?.parentElement?.textContent).toBe(
      "Follett Software · PE-backed K-12 SaaS (Francisco Partners)",
    );
  });

  it("credits the design system as shared work and labels reported outcomes", () => {
    render(<App />);
    expect(
      screen.getByText("Put Follett's design system in place with a director."),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/\$50M in incremental revenue \(company-reported\)/),
    ).toBeInTheDocument();
  });

  it("exposes no PII, no unreleased project links, and no QA/meta chrome", () => {
    const { container } = render(<App />);
    const text = container.textContent ?? "";
    expect(text).not.toMatch(/classroom\s+evidence\s+studio/i);
    expect(text).not.toMatch(/\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/);
    expect(text).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
    expect(text).not.toMatch(
      /concept prototype|design anchor|wcag|\beval\b|\bqa\b|harness|diagnostics\b/i,
    );
    expect(screen.queryByTestId("eval-drawer")).not.toBeInTheDocument();
    const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
    expect(html).toContain("<title>Darian Spicer — Product &amp; Design Leadership</title>");
    expect(html).toContain(
      'content="I build the orgs where humans and AI systems ship together. Took Follett Software\'s Destiny AI from proof of concept through an evidence-gated rollout to 810+ districts."',
    );
    expect(html).toContain('<link rel="canonical" href="https://darianspicer.com/" />');
    expect(html).toContain('<meta property="og:type" content="website" />');
    expect(html).toContain('<meta property="og:site_name" content="Darian Spicer" />');
    expect(html).toContain('<meta property="og:url" content="https://darianspicer.com/" />');
    expect(html).toContain(
      '<meta property="og:title" content="Darian Spicer — Product &amp; Design Leadership" />',
    );
    expect(html).toContain('<meta name="twitter:card" content="summary" />');
    expect(html).toContain(
      '<meta name="twitter:title" content="Darian Spicer — Product &amp; Design Leadership" />',
    );
    expect(html).not.toMatch(/og:image|twitter:image|portrait|<video/i);
    expect(html).not.toMatch(/github\.io/);
    expect(html).not.toMatch(/Meridian|dark/);
    const cname = readFileSync(resolve(process.cwd(), "public/CNAME"), "utf8");
    expect(cname).toBe("darianspicer.com\n");
  });

  it("renders cleanly when localStorage holds corrupt or stale data", () => {
    window.localStorage.setItem("meridian_briefs_v1", "{corrupt-json");
    window.localStorage.setItem("hub:stale", "undefined");
    render(<App />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });
});
