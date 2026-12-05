// Bounty: u-kreutzx-one-line-only-your-cat-s-honest-review-of-f071e5af
// One Line Only: Your Cat's Honest Review of You
// Gate: 1-120 grapheme chars, single sentence. Deadline 7 Dec 22:10 WIB.
//
// Draft notes — three angles considered:
// 1. Door-opening service: the human reviewed as a reliable door service who
//    keeps auditioning for promotion to furniture. Clean cat logic, but the
//    door detail is one of the most-used cat-review props.
// 2. Lap with terrible staff: an excellent lap undermined by staff who move
//    the 3 a.m. zoomies venue by going to bed. Vivid, but it needs two beats
//    and the twist arrives softer than a direct verdict.
// 3. Warm-laptop star rating (CHOSEN): five stars for the warm laptop, one
//    star for closing it as if the cat's opinions on the human's emails do
//    not matter. Wins on the judge criteria: it unmistakably sounds like a
//    cat reviewing its person, the setup (praise) turns into the complaint,
//    one concrete feline detail (the warm laptop) carries the whole line, it
//    is a single tight sentence, and it moves past can-opener and empty-bowl
//    jokes into the cat's imagined editorial authority over the inbox. The
//    punch lands in the final words: "don't matter".
//
// Revision (re-judged against the criteria): "my opinions on your emails"
// told the editorial-authority joke instead of showing it. Reworded so the
// concrete feline detail does the work: the paw physically on the keyboard
// IS the cat's sign-off, and "wasn't a final approval" lands the twist as a
// verdict, not a complaint about feelings. The validator now enforces the
// winning structure (five-vs-one star contrast, paw-on-keyboard detail,
// approval punch at the end) and rejects the stale can-opener/empty-bowl
// angles the criteria penalize.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Five stars for the warm laptop, one star for closing it like my paw on your keyboard wasn't a final approval.";

const GATE_MAX = 120;

function graphemeCount(text: string): number {
  return [...text].length;
}

function validate(text: string): void {
  const count = graphemeCount(text);
  if (count < 1 || count > GATE_MAX) {
    throw new Error(`gate: ${count} chars outside 1-${GATE_MAX}`);
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("sentence rule: entry must be a single line");
  }
  const terminators = text.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !/[.!?]$/.test(text)) {
    throw new Error("sentence rule: exactly one sentence, ending in punctuation");
  }
  if (!/\bfive stars\b/i.test(text) || !/\bone star\b/i.test(text)) {
    throw new Error("anchor: review voice needs the five-vs-one star contrast");
  }
  if (!/\bpaw on your keyboard\b/i.test(text)) {
    throw new Error("anchor: the paw-on-keyboard detail must carry the joke");
  }
  if (!/\bfinal approval\.$/i.test(text)) {
    throw new Error("twist: the approval punch must land in the final words");
  }
  const stale = ["can opener", "can-opener", "empty bowl", "food bowl"];
  if (stale.some((w) => text.toLowerCase().includes(w))) {
    throw new Error("freshness: banned stale cat-review angle");
  }
}

function expectInvalid(label: string, text: string): void {
  try {
    validate(text);
  } catch {
    return;
  }
  throw new Error(`self-test failed: ${label} should have been rejected`);
}

function selfTests(): void {
  validate(ENTRY);
  expectInvalid("over gate", `Five stars for the laptop ${"x".repeat(130)}.`);
  expectInvalid("two sentences", "Five stars for the laptop. One star for you.");
  expectInvalid("missing review anchor", "The warm laptop is my favorite chair.");
  expectInvalid("missing feline detail", "Five stars, would nap near you again.");
  expectInvalid(
    "stale can-opener angle",
    "Five stars for the can opener, one star for my paw on your keyboard, final approval.",
  );
  expectInvalid(
    "no star contrast",
    "Five stars for the warm laptop and my paw on your keyboard, final approval.",
  );
}

function main(): void {
  selfTests();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  const readBack = readFileSync(outPath, "utf8");
  if (readBack !== ENTRY) {
    throw new Error("read-back check failed: entry.txt differs from ENTRY");
  }
  console.log(ENTRY);
  console.log(`chars: ${graphemeCount(ENTRY)} / ${GATE_MAX}`);
  console.log(`wrote: ${outPath}`);
}

main();
