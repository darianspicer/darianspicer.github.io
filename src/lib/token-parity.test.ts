import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const REQUIRED_CANONICAL_TOKENS = [
  "--warning",
  "--warning-surface",
  "--warning-foreground",
  "--destructive-bg",
  "--radius-pill",
  "--shadow-sm",
  "--shadow-md",
  "--shadow-glow",
  "--font-serif",
  "--font-mono",
  "--color-popover",
  "--color-popover-foreground",
  "--color-subtle-foreground",
  "--color-accent-text",
  "--color-warning",
  "--color-warning-surface",
  "--color-warning-foreground",
  "--color-destructive-bg",
];

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

/** Extract "name -> value" pairs per scope (:root and @theme), mirroring verify-token-parity.py. */
function scopedTokens(css: string, header: RegExp): Map<string, string> {
  const clean = stripComments(css);
  const tokens = new Map<string, string>();
  for (const match of clean.matchAll(header)) {
    const start = clean.indexOf("{", match.index);
    if (start === -1) continue;
    let depth = 0;
    let end = start;
    for (let i = start; i < clean.length; i += 1) {
      if (clean[i] === "{") depth += 1;
      if (clean[i] === "}") {
        depth -= 1;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    const block = clean.slice(start + 1, end);
    for (const prop of block.matchAll(/(--[A-Za-z0-9_-]+)\s*:\s*([^;]+);/g)) {
      if (prop[1] && prop[2]) tokens.set(prop[1], prop[2].trim().replace(/\s+/g, " "));
    }
  }
  return tokens;
}

describe("Canonical Warm Editorial token parity", () => {
  const hubCss = readFileSync(resolve(process.cwd(), "src/index.css"), "utf8");
  const canonicalCss = readFileSync(
    resolve(process.cwd(), "../../../templates/design-system/warm-editorial/theme.css"),
    "utf8",
  );

  for (const [scope, header] of [
    [":root", /:root\s*\{/g],
    ["@theme", /@theme[^{]*\{/g],
  ] as const) {
    it(`matches 100% of warm-editorial/theme.css ${scope} tokens with zero drift`, () => {
      const canonical = scopedTokens(canonicalCss, header);
      const hub = scopedTokens(hubCss, header);
      expect(canonical.size).toBeGreaterThanOrEqual(30);
      const missing = [...canonical.keys()].filter((t) => !hub.has(t));
      const drifted = [...canonical.entries()]
        .filter(([t, v]) => hub.has(t) && hub.get(t) !== v)
        .map(([t]) => t);
      expect(missing, `Missing ${scope} tokens: ${missing.join(", ")}`).toEqual([]);
      expect(drifted, `Drifted ${scope} tokens: ${drifted.join(", ")}`).toEqual([]);
    });
  }

  it("declares every required canonical token", () => {
    for (const token of REQUIRED_CANONICAL_TOKENS) {
      expect(canonicalCss.includes(`${token}:`), `Missing canonical token ${token}`).toBe(true);
      expect(hubCss.includes(`${token}:`), `Missing hub token ${token}`).toBe(true);
    }
  });

  it("uses the light warm-editorial color scheme, not the starter dark scheme", () => {
    expect(hubCss).toMatch(/color-scheme:\s*light/);
    expect(hubCss).toMatch(/--background:\s*#faf9f5/);
  });
});
