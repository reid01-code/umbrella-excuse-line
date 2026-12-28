import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const line: string =
  "Look, one gust flipped me inside-out, I belly-flopped into a puddle, and sprinting you to that 9am meeting upside-down was never ending with dry shoes, so I quit.";

const MAX_LENGTH = 200;
// Story beats that must appear, in order: the shameless opening, the
// gust, the inside-out flip, the puddle, the meeting it was rushing
// toward, the dry-shoes punchline, and the resignation.
const beats: string[] = [
  "Look,",
  "one gust",
  "flipped me inside-out",
  "puddle",
  "9am meeting",
  "dry shoes",
  "so I quit",
];

function validate(text: string): void {
  if (text.length < 1 || text.length > MAX_LENGTH) {
    throw new Error(`line must be 1-${MAX_LENGTH} chars, got ${text.length}`);
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("line must be a single line");
  }
  if (!/^[\x20-\x7e]+$/.test(text)) {
    throw new Error("line must be printable ASCII only");
  }
  if (text.includes("  ") || text.includes("\t")) {
    throw new Error("line must not contain double spaces or tabs");
  }
  if (text !== text.trim()) {
    throw new Error("line must not have leading or trailing space");
  }
  if (!/[.!?]$/.test(text)) {
    throw new Error("line must end with punctuation");
  }
  let cursor = -1;
  for (const beat of beats) {
    const at = text.indexOf(beat, cursor + 1);
    if (at === -1) {
      throw new Error(`missing or out-of-order story beat: ${beat}`);
    }
    cursor = at;
  }
  if (Buffer.byteLength(text, "utf8") !== text.length) {
    throw new Error("line byte length must equal char length (pure ASCII)");
  }
  // The umbrella itself must be the speaker: first-person pronouns
  // are required, and the resignation must land as the final clause
  // after the last comma so the punchline closes the sentence.
  const sentenceEnds = text.split(/[.!?]/).length - 1;
  if (sentenceEnds !== 1) {
    throw new Error(`line must be one sentence, got ${sentenceEnds} endings`);
  }
  if (!/\bI\b/.test(text) || !/\bme\b/.test(text)) {
    throw new Error("line must be spoken by the umbrella (needs I and me)");
  }
  const lastComma = text.lastIndexOf(",");
  if (lastComma === -1 || !text.slice(lastComma).includes("so I quit")) {
    throw new Error("line must end on the resignation punchline");
  }
  // One line, but the excuse needs its full arc: gust, puddle,
  // meeting and punchline cannot land in a handful of words.
  const words = text.split(" ").length;
  if (words < 25 || words > 40) {
    throw new Error(`line must be 25-40 words, got ${words}`);
  }
}

validate(line);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "./out";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
const payload = Buffer.from(line + "\n", "utf8");
writeFileSync(outPath, payload);

const readBack = readFileSync(outPath);
if (!readBack.equals(payload)) {
  throw new Error("entry.txt read-back does not match written bytes");
}

console.log(line);
