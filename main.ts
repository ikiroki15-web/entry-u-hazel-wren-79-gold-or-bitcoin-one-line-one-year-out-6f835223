// Gold or Bitcoin: One Line, One Year Out
// Writes a single line of plain text to /output/entry.txt:
// a pick (gold or Bitcoin) as the better store of value a year
// from today, plus the reason, in the entrant's own words.
// The gate requires UTF-8 text of 1 to 140 characters, not
// only white space, so the line is validated before it is
// written and the program exits non-zero if it ever drifts
// outside those bounds.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

// --- the argument, built from its moving parts ---------------------------

// The pick: which asset holds value better over the next year.
const PICK = "Bitcoin";

// The mechanism: new supply. After the 2024 halving, Bitcoin's
// issuance runs under 1% of its stock a year and keeps falling;
// gold miners add roughly 1.5% to above-ground stock every year.
// Over a single year, the scarcer flow wins.
const SUPPLY_CASE =
  "issuance under 1% a year vs ~1.5% new gold mined, so scarcity wins";

// The honest risk: the same thin, sentiment-driven market that
// rewards scarcity punishes first when liquidity dries up.
const RISK_CLAUSE =
  "unless a liquidity shock hits, when volatility bites first";

// --- composition ---------------------------------------------------------

function composeLine(): string {
  // One sentence, three beats: pick, mechanism, risk faced head-on.
  return `${PICK}: ${SUPPLY_CASE} — ${RISK_CLAUSE}.`;
}

// --- validation ----------------------------------------------------------

function validateLine(line: string): void {
  const problems: string[] = [];
  if (line.trim().length === 0) {
    problems.push("line is empty or only white space");
  }
  if (line.length < 1 || line.length > 140) {
    problems.push(`line is ${line.length} characters, must be 1-140`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("line must be a single line");
  }
  if (line !== line.trim()) {
    problems.push("line has leading or trailing white space");
  }
  if (problems.length > 0) {
    throw new Error(`invalid entry line: ${problems.join("; ")}`);
  }
}

// --- entrypoint ----------------------------------------------------------

function main(): void {
  const line = composeLine();
  validateLine(line);

  const outPath = resolve(process.env.OUTPUT_PATH ?? "/output/entry.txt");
  mkdirSync(dirname(outPath), { recursive: true });
  // No trailing newline: the file is exactly the line, byte for byte.
  writeFileSync(outPath, line, "utf8");

  const bytes = Buffer.byteLength(line, "utf8");
  console.log(`wrote ${bytes} bytes (${line.length} chars) to ${outPath}`);
  console.log(line);
}

main();
