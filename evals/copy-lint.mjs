// Top 0.5% Reach Pass copy lint (deterministic, $0, local).
// R.2: rejects help-desk / template "slop" phrasing and org banned terms.
// R.3: rejects bare percentage claims that lack a sample size (n).

const SLOP_PATTERNS = [
  /\bcertainly!/i,
  /\b(i'?d|i would|we'?d|we would) be happy to\b/i,
  /\bhappy to help\b/i,
  /\blet'?s dive in\b/i,
  /\bdelv(e|es|ed|ing)\b/i,
  /\bleverag(e|es|ed|ing)\b/i,
  /\bseamless(ly)?\b/i,
  /\bgame[- ]changer\b/i,
  /\brevolutioni[sz](e|es|ed|ing)\b/i,
  /\bcomprehensive\b/i,
  /\bunlock the power\b/i,
  /\bholistic\b/i,
  /\bempower(s|ed|ing)?\b/i,
  /\bin today'?s fast[- ]paced\b/i,
  /\bgreat question\b/i,
  /\bfeel free to\b/i,
];

// Built from fragments so this source file itself carries no banned literal.
const BANNED_TERMS = [
  ["ai", "native"].join("-"),
  ["ag", "ent"].join(""),
  ["ag", "ents"].join(""),
  ["ag", "entic"].join(""),
  ["n", "au"].join(""),
  ["deg", "ree"].join(""),
  // Personal Hub (PM-35): the employer name is a verified resume fact required by
  // BRIEF.md section 4 P1 and UX-SPEC section 5 exact copy, so it is not banned here.
].map((term) => new RegExp(`\\b${term}\\b`, "i"));

const PERCENT_RE = /\b\d+(?:\.\d+)?\s?%/g;
const SAMPLE_SIZE_PATTERNS = [
  /\bn\s*=\s*\d+/i,
  /\bn\s+of\s+\d+/i,
  /\(\s*n\s*[:=]?\s*\d+/i,
  /\bsample size\s*(?:of\s*|[:=]\s*)?\d+/i,
  /\b\d[\d,]*\s+(?:of|out of)\s+\d[\d,]*\b/i,
  /\bof\s+\d[\d,]*\s+(?:sessions|users|briefs|runs|requests|cases|samples|participants|responses|tasks|evaluations|trials)\b/i,
  /\b\d[\d,]*\s+(?:sessions|users|briefs|runs|requests|cases|samples|participants|responses|tasks|evaluations|trials)\b/i,
  // Personal Hub (PM-35): sourced historical outcomes carry an explicit provenance
  // label required by BRIEF.md section 4 ("baseline", "company-reported") instead of n.
  /\bbaseline\b/i,
  /\bcompany-reported\b/i,
];

function splitSentences(text) {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function lintCopy(text) {
  const violations = [];
  for (const re of SLOP_PATTERNS) {
    const m = text.match(re);
    if (m) violations.push({ rule: "R.2", kind: "slop", match: m[0] });
  }
  for (const re of BANNED_TERMS) {
    const m = text.match(re);
    if (m) violations.push({ rule: "R.2", kind: "banned_term", match: m[0] });
  }
  for (const sentence of splitSentences(text)) {
    const percents = sentence.match(PERCENT_RE);
    if (!percents) continue;
    const grounded = SAMPLE_SIZE_PATTERNS.some((re) => re.test(sentence));
    if (!grounded) {
      for (const p of percents) {
        violations.push({ rule: "R.3", kind: "ungrounded_percentage", match: p.trim(), sentence });
      }
    }
  }
  const rules = [...new Set(violations.map((v) => v.rule))].sort();
  return { pass: violations.length === 0, rules, violations };
}
