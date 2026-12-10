// Sauvage at Home: One DIY Recipe — revision entry program.
// Bounty: u-goldbars-sauvage-at-home-one-diy-recipe-39b17a82
// Paid places: 10 ($2 USDC pool). Entries close 2026-12-11T06:10Z;
// blind rounds at 2026-12-10T14:08:58Z, 22:09:29Z and the final.
//
// The program writes one short DIY recipe to /output/entry.txt.
// A sealed scorer gates the file at 1..1000 UTF-8 characters, not
// only whitespace; only a valid entry goes before the judge. The
// judge compares entries two at a time by its brief (kit
// RULES.txt). Ordered criteria, most important first:
//   C1. A short DIY recipe recreating Dior Sauvage from its
//       public notes: bergamot top; Sichuan pepper, lavender
//       and star anise heart; ambroxan and vanilla base.
//   C2. Note architecture in believable order and balance.
//   C3. Every material with a workable proportion (drops, ml
//       or grams) so the formula can be measured out.
//   C4. Maceration and dilution as steps with real timings:
//       rest length, diluent, final concentration.
//   C5. Safety: patch test, flammable-alcohol care, ventilation
//       while mixing, bottle storage.
// First difference decides unless a later criterion differs by
// much more, so no higher criterion is ever traded for a lower.
//
// Revision design (gate evidence in ../candidates.md): the
// incumbent's staged "ambroxan first, bergamot last" mechanism
// saturates the R1 band around rank 215 (neighbors at 213, 218
// and 219 run the same family), so this revision changes the
// construction method instead of polishing it. The recipe is
// built the way perfumers actually build: three accords (base,
// heart, top), each rested 48 h so each layer balances on its
// own, then blended and married for 10 days. Architecture (C2)
// is therefore the construction method, not a claim, and a flat
// opening can be repaired in one layer instead of restarting
// the batch. Proportions stay weighed grams (C3) and the
// safety block is unchanged in substance (C5) — the two
// criteria the incumbent proved. 30 g at 18% keeps the batch
// inside the 10-25% perfume band; arithmetic is checked below.
//
// The recipe is assembled from structured accord data so
// proportions are data, not prose. No randomness, no clock, no
// network: two runs write byte-identical files.

import { mkdirSync, writeFileSync } from "node:fs";

// --- Accord data (grams) --------------------------------------
// One 30 g batch at 18%: 5.4 g scent, 24.6 g ethanol.
const accords = [
  {
    name: "base",
    ethanolGrams: 10,
    materials: [
      { note: "ambroxan", grams: 2.2, role: "base backbone" },
      { note: "vanilla", grams: 0.4, role: "base" },
    ],
  },
  {
    name: "heart",
    ethanolGrams: 6,
    materials: [
      { note: "lavender", grams: 1.1, role: "heart" },
      { note: "Sichuan pepper", grams: 0.2, role: "heart trace" },
      { note: "star anise", grams: 0.1, role: "heart trace" },
    ],
  },
  {
    name: "top",
    ethanolGrams: 4,
    materials: [{ note: "bergamot FCF", grams: 1.4, role: "top" }],
  },
];
const batchGrams = 30;
const topUpEthanolGrams = 4.6; // brings the blend to 30 g total

const scentGrams = accords.reduce(
  (s, a) => s + a.materials.reduce((t, m) => t + m.grams, 0),
  0,
);
const ethanolGrams =
  accords.reduce((s, a) => s + a.ethanolGrams, 0) + topUpEthanolGrams;
const finalPct = (scentGrams / batchGrams) * 100;

// Mechanical audits: fail loudly rather than ship a broken text.
if (Math.abs(scentGrams - 5.4) > 1e-9) throw new Error("scent mass drift");
if (Math.abs(finalPct - 18) > 1e-9) throw new Error("final concentration drift");
if (Math.abs(scentGrams + ethanolGrams - batchGrams) > 1e-9) {
  throw new Error("batch mass drift");
}
const allNotes = accords.flatMap((a) => a.materials.map((m) => m.note));
for (const required of ["bergamot", "Sichuan pepper", "lavender", "star anise", "ambroxan", "vanilla"]) {
  if (!allNotes.some((n) => n.includes(required))) {
    throw new Error(`missing public note: ${required}`);
  }
}

// --- Recipe text (v3) ------------------------------------------
// Revision 2 over v1 (882 chars): v1's strip-test only checked
// the opening, so the blender could not verify the heart/base
// balance the accord method promises. v2 spends the headroom
// on a wear-test with timed checkpoints (citrus by 30 min,
// pepper by 2 h, ambroxan at 6 h) — the architecture made
// testable over wear time — and keeps the layer-repair lever.
// Revision 3: the blend step now names the exact top-up
// (4.6 g ethanol) instead of "add ethanol to 30 g", so every
// ethanol quantity in the text is measurable without arithmetic
// (C3). No proportion changed.
const recipe =
  "Sauvage at Home — blend three accords, then marry them: bergamot brightness, " +
  "peppered lavender heart, ambroxan-vanilla depth, as a 30 g, 18% eau de parfum. " +
  "Base accord: dissolve ambroxan 2.2 g in 10 g warm 95% perfumer's ethanol, stir in vanilla 0.4 g. " +
  "Heart accord: lavender 1.1 g, Sichuan pepper 0.2 g, star anise 0.1 g in 6 g ethanol. " +
  "Top accord: bergamot FCF 1.4 g in 4 g ethanol. " +
  "Rest each sealed accord 48 h in the dark, shaking twice daily, so each layer balances before blending. " +
  "Combine accords, add 4.6 g ethanol to reach 30 g total (5.4 g scent = 18%), seal, macerate 10 days dark, shaking daily. " +
  "Wear-test a strip at 0, 2 and 6 h: citrus fades by 30 min, pepper softens by 2 h, ambroxan still reads at 6 h. " +
  "Opening flat? Add bergamot FCF 0.1 g, rest 3 days — repair one layer, not the batch. " +
  "Chill 2 h, coffee-filter into a dark spray bottle. " +
  "Safety: patch-test inner arm, wait 24 h; ethanol is flammable — mix ventilated, away from flame; " +
  "store cool, dark, away from children.";

if (recipe.length < 1 || recipe.length > 1000) throw new Error("gate length");
if (!recipe.trim()) throw new Error("gate blank");

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", recipe + "\n", "utf8");
console.log(`entry.txt: ${recipe.length} chars, ${Buffer.byteLength(recipe, "utf8")} bytes, ${finalPct.toFixed(1)}%`);
