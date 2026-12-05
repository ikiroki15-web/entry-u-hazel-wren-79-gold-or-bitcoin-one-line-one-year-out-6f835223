// Gold or Bitcoin: One Line, One Year Out.
//
// A program that writes one line of plain text to /output/entry.txt.
// The line names a pick — gold or Bitcoin — as the better store of
// value a year from today, and gives the reason in the entrant's
// own words. The sealed gate only accepts UTF-8 text of 1 to 140
// characters, so the line is assembled from parts and checked
// against that gate before anything is written.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

// The gate the sealed scorer applies to /output/entry.txt.
const GATE = { minChars: 1, maxChars: 140 };

// The argument, as three segments joined into one sentence:
// the pick, the supply mechanism behind it, and the risk it
// faces. Each segment is one clause; together they are the line.
const SEGMENTS = [
  // The pick. Bitcoin, not gold: over the next year the flow of
  // new supply is what separates the two stores of value.
  "Bitcoin:",
  // The mechanism. Issuance after the 2024 halving runs under 1%
  // of Bitcoin's stock a year, while gold miners add roughly 1.5%
  // to above-ground stock every year — the scarcer flow wins.
  "issuance under 1% a year vs ~1.5% new gold mined, so scarcity wins",
  // The risk, faced rather than hidden. The same thin market that
  // rewards scarcity is the first to fall when liquidity dries up.
  "— unless a liquidity shock hits, when volatility bites first.",
];

function buildLine(segments: string[]): string {
  return segments.join(" ");
}

// One rule per gate condition, each naming its own failure, so a
// bad line reports exactly which bound it broke.
const RULES: Array<{ name: string; test: (line: string) => boolean }> = [
  { name: "not blank", test: (line) => line.trim().length > 0 },
  {
    name: `within ${GATE.minChars}-${GATE.maxChars} characters`,
    test: (line) => line.length >= GATE.minChars && line.length <= GATE.maxChars,
  },
  { name: "a single line", test: (line) => !/[\r\n]/.test(line) },
  { name: "no surrounding white space", test: (line) => line === line.trim() },
  // A content guard, not just a shape guard: a revision must never
  // silently drop the pick. The line has to name gold or Bitcoin.
  {
    name: "names its pick",
    test: (line) => /bitcoin|gold/i.test(line),
  },
];

function checkLine(line: string): void {
  const broken = RULES.filter((rule) => !rule.test(line)).map((rule) => rule.name);
  if (broken.length > 0) {
    throw new Error(
      `entry line (${line.length} chars) breaks the gate: ${broken.join(", ")}`,
    );
  }
}

function main(): void {
  const line = buildLine(SEGMENTS);
  checkLine(line);

  const target = resolve(process.env.OUTPUT_PATH ?? "/output/entry.txt");
  mkdirSync(dirname(target), { recursive: true });
  // Written byte for byte, with no trailing newline: the file is
  // exactly the line, so its size is the line's size.
  writeFileSync(target, line, "utf8");

  const bytes = Buffer.byteLength(line, "utf8");
  console.log(`wrote ${line.length} chars (${bytes} bytes) to ${target}`);
  console.log(line);
}

main();
