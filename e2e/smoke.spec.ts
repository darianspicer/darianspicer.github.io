import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const REQUIRED_LIVE_TOKENS = [
  "--background",
  "--surface-elevated",
  "--accent-text",
  "--warning",
  "--warning-surface",
  "--warning-foreground",
  "--destructive-bg",
  "--radius-pill",
  "--shadow-sm",
  "--shadow-md",
  "--shadow-glow",
  "--font-serif",
  "--font-sans",
  "--font-mono",
  "--color-popover",
  "--color-popover-foreground",
  "--color-subtle-foreground",
  "--color-accent-text",
];

const OPTION_C = "I build the orgs where humans and AI systems ship together.";

const INTERACTIVE = 'a[href], button, summary, [role="button"], [role="switch"], [role="tab"]';

function collectErrors(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(err.message));
  return { consoleErrors, pageErrors };
}

async function expectFiveSections(page: Page) {
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "I build the orgs where humans and AI systems ship together.",
    }),
  ).toBeVisible();
  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeVisible();
  await expect(page.getByRole("region", { name: "Verified leadership outcomes" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "How I lead AI" })).toBeAttached();
  await expect(
    page.getByRole("heading", { level: 2, name: "Scale and leadership" }),
  ).toBeAttached();
  await expect(
    page.getByRole("heading", { level: 2, name: "Start a conversation" }),
  ).toBeAttached();
  expect(await page.locator("main section").count()).toBe(5);
  await expect(
    page.getByText(
      "Took Follett Software's Destiny AI from proof of concept with Anthropic and AWS through an evidence-gated rollout to 810+ districts, paired with student-data governance and a commercial move from paid add-on into core.",
    ),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Took Follett's first generative AI product from a proof of concept with Anthropic and AWS through an evidence-gated rollout, partnering with a direct-report Senior Director, AWS, and Anthropic.",
    ),
  ).toBeVisible();
}

async function measureTapTargets(page: Page, label: string) {
  const controls = page.locator(INTERACTIVE);
  const count = await controls.count();
  const rows: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const el = controls.nth(i);
    if (!(await el.isVisible())) continue;
    const box = await el.boundingBox();
    const name =
      (await el.getAttribute("aria-label")) ??
      (await el.innerText()).trim().replace(/\s+/g, " ") ??
      `control-${i}`;
    expect(box, `No bounding box for ${name}`).not.toBeNull();
    if (!box) continue;
    rows.push(`"${name}" ${box.width.toFixed(1)}x${box.height.toFixed(1)}`);
    expect(box.width, `Tap target width < 44px for "${name}"`).toBeGreaterThanOrEqual(44);
    expect(box.height, `Tap target height < 44px for "${name}"`).toBeGreaterThanOrEqual(44);
  }
  expect(rows.length).toBeGreaterThan(0);
  console.log(
    `[tap-targets] ${test.info().project.name} ${label} visible=${rows.length}: ${rows.join(" | ")}`,
  );
  return rows.length;
}

async function expectNoOverflow(page: Page, label: string) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  console.log(`[overflow] ${test.info().project.name} ${label} overflow=${overflow}px`);
  expect(overflow, `Horizontal overflow at ${label}: ${overflow}px`).toBeLessThanOrEqual(0);
}

async function axeClean(page: Page, label: string) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  console.log(
    `[axe] ${test.info().project.name} ${label} violations=${results.violations.length} passes=${results.passes.length}`,
  );
  expect(results.violations).toEqual([]);
}

test.describe("Personal Hub E2E + Accessibility Gate", () => {
  test("renders 5 sections with warm-editorial tokens, 3 self-hosted fonts, 56px header, >=44px targets, visual baseline, zero overflow, zero WCAG 2.2 AA violations", async ({
    page,
  }) => {
    const { consoleErrors, pageErrors } = collectErrors(page);
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expectFiveSections(page);

    // Token parity, live: warm-editorial values resolve on :root
    const tokenReport = await page.evaluate((tokens) => {
      const style = getComputedStyle(document.documentElement);
      return {
        missing: tokens.filter((t) => style.getPropertyValue(t).trim().length === 0),
        background: style.getPropertyValue("--background").trim(),
        colorScheme: style.colorScheme,
      };
    }, REQUIRED_LIVE_TOKENS);
    expect(tokenReport.missing, `Missing live tokens: ${tokenReport.missing.join(", ")}`).toEqual(
      [],
    );
    expect(tokenReport.background).toBe("#faf9f5");

    // Header geometry: single 56px bar, <= 20% of viewport height
    const header = await page.locator("header").evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { height: r.height, bars: el.children.length, viewport: window.innerHeight };
    });
    const headerShare = header.height / header.viewport;
    console.log(
      `[header] ${test.info().project.name} height=${header.height}px share=${(headerShare * 100).toFixed(1)}%`,
    );
    expect(header.height).toBeLessThanOrEqual(56);
    expect(headerShare).toBeLessThanOrEqual(0.2);

    // Fonts: Newsreader, Geist, Geist Mono actually loaded (not fallbacks)
    const fonts = await page.evaluate(async () => {
      await Promise.all([
        document.fonts.load('500 32px "Newsreader"'),
        document.fonts.load('400 16px "Geist"'),
        document.fonts.load('500 14px "Geist Mono"'),
      ]);
      await document.fonts.ready;
      const loaded = Array.from(document.fonts).filter((f) => f.status === "loaded");
      const families = [...new Set(loaded.map((f) => f.family.replace(/["']/g, "")))].sort();
      const h1 = document.querySelector("h1");
      const mono = document.querySelector(".font-mono");
      return {
        loadedFontsCount: loaded.length,
        loadedFamilyCount: families.length,
        families,
        newsreader: document.fonts.check('500 32px "Newsreader"'),
        geist: document.fonts.check('400 16px "Geist"'),
        geistMono: document.fonts.check('500 14px "Geist Mono"'),
        h1Family: h1 ? getComputedStyle(h1).fontFamily : "",
        bodyFamily: getComputedStyle(document.body).fontFamily,
        monoFamily: mono ? getComputedStyle(mono).fontFamily : "",
      };
    });
    console.log(
      `[fonts] project=${test.info().project.name} loadedFontsCount=${fonts.loadedFontsCount} loadedFamilies=[${fonts.families.join(", ")}] newsreader=${fonts.newsreader} geist=${fonts.geist} geistMono=${fonts.geistMono} h1=${fonts.h1Family} body=${fonts.bodyFamily} mono=${fonts.monoFamily}`,
    );
    expect(fonts.loadedFontsCount, "loadedFontsCount must be >= 3").toBeGreaterThanOrEqual(3);
    expect(fonts.newsreader).toBe(true);
    expect(fonts.geist).toBe(true);
    expect(fonts.geistMono).toBe(true);
    expect(fonts.h1Family).toMatch(/^"?Newsreader/);
    expect(fonts.bodyFamily).toMatch(/^"?Geist"?(,|$)/);
    expect(fonts.monoFamily).toMatch(/^"?Geist Mono/);

    await measureTapTargets(page, "default");

    // Above-the-fold: thesis, role line, 1 primary CTA visible in first viewport
    const atf = await page.evaluate(() => {
      const h1 = document.querySelector("h1")?.getBoundingClientRect();
      const cta = document
        .querySelector('main a[href^="https://www.linkedin.com"]')
        ?.getBoundingClientRect();
      const firstProof = document
        .querySelector('[aria-label="Verified leadership outcomes"] article')
        ?.getBoundingClientRect();
      return {
        h1Bottom: h1?.bottom ?? -1,
        ctaBottom: cta?.bottom ?? -1,
        proofTop: firstProof?.top ?? -1,
        vh: window.innerHeight,
      };
    });
    console.log(
      `[atf] ${test.info().project.name} h1Bottom=${atf.h1Bottom.toFixed(0)} ctaBottom=${atf.ctaBottom.toFixed(0)} firstProofTop=${atf.proofTop.toFixed(0)} vh=${atf.vh}`,
    );
    expect(atf.h1Bottom).toBeLessThan(atf.vh);
    expect(atf.ctaBottom).toBeLessThan(atf.vh);
    expect(atf.proofTop).toBeLessThan(atf.vh);

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page).toHaveScreenshot("hub-home.png", {
      animations: "disabled",
      fullPage: true,
      maxDiffPixelRatio: 0.01,
    });

    // Option C + 4-polish checks
    await expect(page.locator("h1")).toHaveText(OPTION_C);
    await expect(
      page.getByText("I specify, direct, and evaluate working prototypes with AI tools."),
    ).toBeVisible();
    const polish = await page.evaluate(() => {
      const lines = (el: Element) => {
        const range = document.createRange();
        const tops = new Set<number>();
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          for (let i = 0; i < (n.textContent?.length ?? 0); i += 1) {
            range.setStart(n, i);
            range.setEnd(n, i + 1);
            const r = range.getBoundingClientRect();
            if (r.width > 0) tops.add(Math.round(r.top));
          }
        }
        return tops.size;
      };
      const dateSpan = [...document.querySelectorAll("span")].find(
        (el) => el.textContent === "(Oct 2023 – Jun 2026)",
      );
      const partners = [...document.querySelectorAll("span")].find(
        (el) => el.textContent === "(Francisco Partners)",
      );
      const eyebrow = partners?.parentElement ?? null;
      const metas = [
        ...document.querySelectorAll('[aria-label="Verified leadership outcomes"] article'),
      ].map((card) => {
        const meta = card.querySelectorAll("p").item(2);
        return {
          text: meta.textContent ?? "",
          spans: [...meta.querySelectorAll("span")].map((sp) => ({
            text: sp.textContent ?? "",
            display: getComputedStyle(sp).display,
          })),
        };
      });
      return {
        viewport: window.innerWidth,
        dateLines: dateSpan ? lines(dateSpan) : -1,
        partnersLines: partners ? lines(partners) : -1,
        eyebrowLines: eyebrow ? lines(eyebrow) : -1,
        eyebrowText: eyebrow?.textContent ?? "",
        metas,
      };
    });
    console.log(`[polish] ${test.info().project.name} ${JSON.stringify(polish)}`);
    expect(polish.dateLines, "hero date range must stay on one line").toBe(1);
    expect(polish.partnersLines, "(Francisco Partners) must stay on one line").toBe(1);
    if (polish.viewport >= 1280) {
      expect(polish.eyebrowLines, "SCALE[0] eyebrow must fit on one line at 1280").toBe(1);
    }
    for (const m of polish.metas) {
      expect(m.text).not.toContain("·");
      expect(m.spans.length).toBe(2);
      for (const sp of m.spans) expect(sp.display).toBe("block");
    }

    // Progressive disclosure: collapsed by default, expands by click, collapses by keyboard
    const trigger = page.getByRole("button", { name: /earlier scale outcomes/i });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByText(/Managed 6 direct-report PMs/)).toHaveCount(0);
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(trigger).toHaveText("Hide earlier scale outcomes");
    const goguardian = page.getByText(/Managed 6 direct-report PMs/);
    await expect(goguardian).toBeVisible();
    await expect(page.getByText(/company-reported, observational/)).toBeVisible();
    await measureTapTargets(page, "expanded");
    await axeClean(page, "expanded");
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page).toHaveScreenshot("hub-home-expanded.png", {
      animations: "disabled",
      fullPage: true,
      maxDiffPixelRatio: 0.01,
    });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await trigger.focus();
    await page.keyboard.press("Space");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Space");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    // Links: only the 2 verified external URLs
    const external = await page
      .locator('a[href^="http"]')
      .evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute("href")))].sort());
    expect(external).toEqual([
      "https://github.com/darianspicer",
      "https://www.linkedin.com/in/darian-spicer",
    ]);

    await expectNoOverflow(page, "default viewport");

    // Keyboard: skip link is first tab stop and becomes visible with a >=44px target
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.reload();
    await page.evaluate(() => document.fonts.ready);
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to main content" });
    await expect(skip).toBeFocused();
    const skipBox = await skip.boundingBox();
    expect(skipBox?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(skipBox?.width ?? 0).toBeGreaterThanOrEqual(44);

    await axeClean(page, "default");
    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("stays resilient under corrupt/stale localStorage, offline mode, and 360x640 / 320x568 small viewports", async ({
    context,
    page,
  }) => {
    const { consoleErrors, pageErrors } = collectErrors(page);
    await page.addInitScript(() => {
      window.localStorage.setItem("meridian_briefs_v1", "{corrupt-json");
      window.localStorage.setItem(
        "starter:stale",
        JSON.stringify({ v: 0, data: { legacy: true } }),
      );
      window.localStorage.setItem("hub:prefs", "undefined");
    });
    await page.goto("/");
    await expectFiveSections(page);

    // Offline: disclosure stays interactive with zero uncaught errors
    await context.setOffline(true);
    const trigger = page.getByRole("button", { name: /earlier scale outcomes/i });
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText(/Managed 6 direct-report PMs/)).toBeVisible();
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await context.setOffline(false);

    for (const vp of [
      { width: 1280, height: 800 },
      { width: 390, height: 844 },
      { width: 360, height: 640 },
      { width: 320, height: 568 },
    ]) {
      await page.setViewportSize(vp);
      const label = `${vp.width}x${vp.height}`;
      await expectNoOverflow(page, label);
      const headerShare = await page
        .locator("header")
        .evaluate((el) => el.getBoundingClientRect().height / window.innerHeight);
      expect(headerShare, `Header share at ${label}`).toBeLessThanOrEqual(0.2);
      await measureTapTargets(page, label);
      // Expanded state must not overflow either
      await trigger.click();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      await expectNoOverflow(page, `${label} expanded`);
      await trigger.click();
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
    }

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
