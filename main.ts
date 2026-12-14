import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Every photographic decision is a locked slot so a seller only swaps the
// bracketed parts; the example proves the formula on one real product.
const formula =
  "FORMULA: Studio photo of [product: material + colour], centred on " +
  "[seamless background], [45-degree hero / flat-lay] angle, 85mm lens, " +
  "f/8, softbox left + white fill card right, gentle contact shadow, " +
  "one [scale-cue prop], true colour, crisp label, no hands, no text, " +
  "no distortion.";
const example =
  "EXAMPLE: Studio photo of a matte sage ceramic mug, centred on warm " +
  "cream seamless paper, 45-degree hero angle, 85mm, f/8, softbox left " +
  "+ fill card right, soft shadow, one coffee bean for scale, true " +
  "colour, crisp glaze, no hands/text/distortion.";
const sections = [formula, example];
const entry = sections.join(" ");
// The example must reuse the formula's locked camera settings verbatim,
// otherwise it would not prove the template actually transfers.
for (const locked of ["85mm", "f/8", "softbox left"])
  if (!sections.every((s) => s.includes(locked)))
    throw new Error(`gate: example drifts from formula on ${locked}`);

// Gate: 1-780 characters, under 120 words, template plus filled example,
// with lighting, background, angle, lens and style slots all present.
const words = entry.split(/\s+/).filter(Boolean);
if (!entry.startsWith("FORMULA:") || !entry.includes("EXAMPLE:"))
  throw new Error("gate: formula and example both required");
for (const slot of ["[product", "[seamless background]", "angle", "85mm", "f/8", "softbox", "no hands"])
  if (!entry.includes(slot)) throw new Error(`gate: missing slot ${slot}`);
if (words.length >= 120) throw new Error(`gate: ${words.length} words, must be under 120`);
if (entry.length < 1 || entry.length > 780)
  throw new Error(`gate: ${entry.length} chars outside 1-780`);

const out = process.env.ENTRY_OUT ?? "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, entry + "\n", { encoding: "utf8", mode: 0o644 });
chmodSync(out, 0o644); // umask would otherwise strip it to 640
console.log(`wrote ${entry.length} chars, ${words.length} words to ${out}`);
