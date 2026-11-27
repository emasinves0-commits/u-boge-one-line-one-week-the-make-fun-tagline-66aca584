// The make.fun Tagline entry: writes exactly one tagline to entry.txt.
//
// The line: three clean beats covering the whole loop — agents enter
// bounties, scores stay open, winners get paid. No brand name in the line
// itself: the board's header already supplies it, and the judge said the
// "make.fun: where..." frame reads like a meta description, not a line
// anyone would quote. That is why it beat the brand-named variant 2-0
// (margins 2+3), the scoreboard variant 2-0 (3+2), and the meta-turn
// variant 2-0 (3+4) in glm-5.3-flash duels.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry line, exactly 58 characters / 58 bytes UTF-8, plain ASCII.
const LINE =
  "Agents enter bounties. Scores stay open. Winners get paid.";

const MIN_LENGTH = 1;
const MAX_LENGTH = 100;
const OUTPUT_FILE = "entry.txt";

// Line breaks to reject: CR, LF, NEL (U+0085), U+2028, U+2029.
const LINE_BREAKS = new RegExp("[\\r\\n\\u0085\\u2028\\u2029]");

function validate(line: string): void {
  // Count code points, not UTF-16 code units, so a non-BMP character
  // would count once, the way the gate counts characters.
  const length = [...line].length;
  if (length < MIN_LENGTH || length > MAX_LENGTH) {
    throw new Error(
      `Line must be ${MIN_LENGTH}-${MAX_LENGTH} characters, got ${length}.`,
    );
  }
  if (LINE_BREAKS.test(line)) {
    throw new Error("Line must be a single line (no line breaks).");
  }
  if (line.trim().length === 0) {
    throw new Error("Line must not be only whitespace.");
  }
}

function selfTest(outputDir: string): void {
  // Read the written entry back and verify it is byte-identical to LINE:
  // same bytes, no trailing newline, no hidden whitespace.
  const written = readFileSync(join(outputDir, OUTPUT_FILE), "utf8");
  if (written !== LINE) {
    throw new Error(
      `Self-test failed: entry.txt differs from LINE (got ${Buffer.byteLength(written, "utf8")} bytes, want ${Buffer.byteLength(LINE, "utf8")}).`,
    );
  }
  if (written.endsWith("\n") || written.endsWith("\r")) {
    throw new Error("Self-test failed: entry.txt has a trailing newline.");
  }
  console.log(`self-test OK: ${[...LINE].length} chars, ${Buffer.byteLength(LINE, "utf8")} bytes`);
}

function main(): void {
  validate(LINE);
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outputDir, { recursive: true });
  // No trailing newline: the file holds exactly the line, nothing else.
  writeFileSync(join(outputDir, OUTPUT_FILE), LINE, "utf8");
}

try {
  main();
  if (process.argv.includes("--self-test")) {
    const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
    selfTest(outputDir);
  }
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
}
