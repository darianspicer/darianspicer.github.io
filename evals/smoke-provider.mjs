import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { lintCopy } from "./copy-lint.mjs";

const here = dirname(fileURLToPath(import.meta.url));

// R.2 / R.3 smoke fixtures: 1 known-PASS, 2 known-FAIL.
export const COPY_FIXTURES = {
  pass: "Brief triage latency: p50 142 ms, p95 310 ms across n=240 sessions; 3 of 240 sessions exceeded the 500 ms budget.",
  "fail-r2":
    "Certainly! I'd be happy to help. Let's dive in and leverage our seamless, comprehensive workflow to unlock the power of holistic planning.",
  "fail-r3": "The new queue view improved conversion by 42% and reached 98% accuracy.",
};

function extractUiCopy(source) {
  // String literals + JSX text nodes; skip class names and import paths.
  const out = [];
  for (const m of source.matchAll(/"([^"\n]*)"|'([^'\n]*)'|`([^`]*)`/g)) {
    const s = m[1] ?? m[2] ?? m[3] ?? "";
    if (/\s/.test(s) && !/[-:][a-z]/.test(s.split(" ")[0] ?? "")) out.push(s);
  }
  for (const m of source.matchAll(/>([^<>{}]*[A-Za-z][^<>{}]*)</g)) out.push(m[1].trim());
  return out.join("\n");
}

export default class DeterministicSmokeProvider {
  id() {
    return "local-deterministic-smoke";
  }

  async callApi(prompt) {
    const start = performance.now();
    let payload;

    const lintMatch = prompt.match(/^COPY_LINT:(pass|fail-r2|fail-r3|app)\b/);
    if (lintMatch) {
      const key = lintMatch[1];
      let text;
      let source;
      if (key === "app") {
        source = "src/App.tsx + index.html";
        text = [
          extractUiCopy(readFileSync(resolve(here, "..", "src", "App.tsx"), "utf8")),
          extractUiCopy(readFileSync(resolve(here, "..", "index.html"), "utf8")),
        ].join("\n");
      } else {
        source = `fixture:${key}`;
        text = COPY_FIXTURES[key];
      }
      const verdict = lintCopy(text);
      payload = {
        kind: "copy_lint",
        fixture: key,
        source,
        ...verdict,
        violations: verdict.violations.map((v) => ({ rule: v.rule, kind: v.kind, match: v.match })),
      };
      console.log(
        `[copy-lint] fixture=${key} source=${source} verdict=${verdict.pass ? "PASS" : "FAIL"} rules=[${verdict.rules.join(",")}] violations=${verdict.violations.length}`,
      );
    } else {
      const isMessy = /empty|corrupt|garbled|adversarial/i.test(prompt);
      payload = isMessy
        ? {
            status: "needs_review",
            summary: "Input flagged as low-signal or adversarial; safe fallback returned.",
            confidence: 0.42,
          }
        : {
            status: "pass",
            summary: "Structured evaluation response produced deterministically.",
            confidence: 0.96,
          };
    }
    const latencyMs = Math.max(1, Math.round(performance.now() - start));
    return {
      output: JSON.stringify(payload),
      tokenUsage: { total: 0, prompt: 0, completion: 0 },
      cost: 0,
      metadata: { latencyMs },
    };
  }
}
