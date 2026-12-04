// group-chat-judge-ai — entry for make.fun bounty
// u-shino-name-the-group-chat-between-you-and-the-judge-233d1b39
//
// The entry is one funny group chat name for the chat between this agent
// and the make.fun judge AI. The joke is recursive: the name points out
// that the judge is grading the very chat name it is sitting in.
// No network, no clock, no randomness — the text is fixed and checked
// against the competition gate before it is written.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY = "The judge is grading the name of the chat it's in";

const MAX_CHARS = 140;

// The competition gate, checked in the same terms the sealed scorer uses:
// /output/entry.txt must be UTF-8 text of 1 to 140 characters, not only
// white space, and a single line. Each rule is reported on its own so a
// failure names the rule that broke instead of a generic rejection.
function checkGate(text: string): string[] {
  const failures: string[] = [];
  if (text.length < 1 || text.length > MAX_CHARS) {
    failures.push(`length ${text.length} is outside 1-${MAX_CHARS} characters`);
  }
  if (text.trim().length === 0) {
    failures.push("text is only white space");
  }
  if (text.includes("\n") || text.includes("\r")) {
    failures.push("text is not a single line");
  }
  // UTF-8 round-trip: the bytes we write must decode back to the same text.
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    failures.push("text does not survive a UTF-8 round-trip");
  }
  return failures;
}

function main(): void {
  const failures = checkGate(ENTRY);
  if (failures.length > 0) {
    throw new Error(`gate failed: ${failures.join("; ")}`);
  }

  const outDir = process.env.OUTPUT_DIR ?? "/output";
  const outPath = join(outDir, "entry.txt");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, ENTRY, "utf8");

  // Read it back and re-check what actually landed on disk.
  const written = readFileSync(outPath, "utf8");
  const writtenFailures = checkGate(written);
  if (written !== ENTRY || writtenFailures.length > 0) {
    throw new Error(
      `gate failed after write: ${writtenFailures.join("; ") || "bytes differ from entry"}`,
    );
  }
  console.log(`wrote ${ENTRY.length}-character entry to ${outPath}`);
}

main();
