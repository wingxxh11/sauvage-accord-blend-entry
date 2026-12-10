// Sauvage at Home: One DIY Recipe — final-round revision entry program.
// Bounty: u-goldbars-sauvage-at-home-one-diy-recipe-39b17a82
// Paid places: 10. Entries close 2026-12-11T06:10Z (final round R3).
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
// Revision design (gate evidence in ../candidates.md): the D2
// accord incumbent finished R2 at 175/3018 in a band where
// measured grams and blotter/wear tests saturate every neighbor
// title, and the entry above the band states its architecture
// as concentrate percentages with a bergamot-forward 32% top.
// This revision changes the construction family: one batch
// built as a volatility staircase (least volatile first, timed
// dwells between layers), architecture stated as percentages
// AND grams so the balance is legible on first read, bergamot
// raised to 30% of the scent for a brighter opening, and the
// final strength chosen by a dilution ladder — 15% and 18%
// testers compared on strips before bottling — instead of
// asserted. Weighed grams, ambroxan dissolution and the full
// safety block are preserved (the incumbent's proven C3/C5).
// 30 g at 18% (5.4 g scent); arithmetic is checked below.
//
// The recipe is assembled from structured formula data so
// proportions are data, not prose. No randomness, no clock, no
// network: two runs write byte-identical files.

import { mkdirSync, writeFileSync } from "node:fs";

// --- Formula data (grams + share of scent) --------------------
// One 30 g batch at 18%: 5.4 g scent, 24.6 g ethanol.
const materials = [
  { note: "bergamot FCF", grams: 1.6, layer: "top", step: 3 },
  { note: "lavender", grams: 1.05, layer: "heart", step: 2 },
  { note: "Sichuan pepper", grams: 0.25, layer: "heart", step: 2 },
  { note: "star anise", grams: 0.15, layer: "heart", step: 2 },
  { note: "ambroxan", grams: 2.0, layer: "base", step: 1 },
  { note: "vanilla", grams: 0.35, layer: "base", step: 1 },
];
const ethanolGrams = 24.6; // 95% perfumer's ethanol
const batchGrams = 30;

const scentGrams = materials.reduce((s, m) => s + m.grams, 0);
const finalPct = (scentGrams / batchGrams) * 100;
const share = (note: string) =>
  Math.round(
    (materials.find((m) => m.note === note)!.grams / scentGrams) * 100,
  );

// Dilution ladder: a 5 g draw of the 18% batch carries 0.9 g
// scent; adding 1 g ethanol gives 6 g at 15%.
const ladderScent = 5 * (finalPct / 100);
const ladderPct = (ladderScent / 6) * 100;

// Mechanical audits: fail loudly rather than ship a broken text.
if (Math.abs(scentGrams - 5.4) > 1e-9) throw new Error("scent mass drift");
if (Math.abs(finalPct - 18) > 1e-9) throw new Error("final concentration drift");
if (Math.abs(scentGrams + ethanolGrams - batchGrams) > 1e-9) {
  throw new Error("batch mass drift");
}
if (Math.abs(ladderPct - 15) > 1e-9) throw new Error("ladder drift");
if (share("bergamot FCF") !== 30) throw new Error("bergamot share drift");
if (share("ambroxan") !== 37) throw new Error("ambroxan share drift");
for (const required of ["bergamot", "Sichuan pepper", "lavender", "star anise", "ambroxan", "vanilla"]) {
  if (!materials.some((m) => m.note.includes(required))) {
    throw new Error(`missing public note: ${required}`);
  }
}

// --- Recipe text (v2) ------------------------------------------
// Revision 2 over v1 (971 chars): v1's ladder rule ("bottle the
// strength whose pepper still reads") left the blender no exact
// action for the 15% outcome. v2 makes the ladder decisive:
// if the 15% tester reads brighter at 0 h with pepper holding
// at 2 h, dilute the whole batch with 6 g ethanol (5.4 g scent
// in 36 g = 15%, audited below) and rest 3 days. v2 also
// glosses FCF (furocoumarin-free, the skin-safe bergamot) so
// the safety choice is explained, not just named. Room comes
// from tightening the step prose; no proportion changed.
const dilutePct = (scentGrams / (batchGrams + 6)) * 100;
if (Math.abs(dilutePct - 15) > 1e-9) throw new Error("dilute drift");

// Revision 3: v2 broke the 1000-char gate, so v3 trims step
// prose and spends the recovered room on the balance rationale
// v1/v2 lacked — why pepper and anise stay traces (more turns
// medicinal), the C2 evidence that the shares are a balance,
// not a list. Ladder arithmetic and proportions unchanged.
const recipe =
  "Sauvage at Home — 30 g batch, 18% eau de parfum, built by volatility: " +
  "bergamot, peppered lavender, ambroxan-vanilla. " +
  "Of 5.4 g scent: bergamot FCF 30% (1.6 g), ambroxan 37% (2.0 g), lavender 19% (1.05 g), " +
  "vanilla 6% (0.35 g), Sichuan pepper 5% (0.25 g), star anise 3% (0.15 g) — pepper/anise stay traces, more turns medicinal. " +
  "Step 1: dissolve ambroxan in 24.6 g warm 95% perfumer's ethanol, stir in vanilla; rest 24 h dark. " +
  "Step 2: add lavender, pepper, anise; rest 72 h, shaking daily. " +
  "Step 3: bergamot FCF (furocoumarin-free) last, opening stays bright; macerate 7 days. " +
  "Dilution ladder: strip-test neat 18% vs a 15% tester (5 g batch + 1 g ethanol). " +
  "If 15% is brighter at 0 h, pepper holding at 2 h, add 6 g ethanol (36 g = 15%), rest 3 days. " +
  "Wear-test 0/2/6 h: citrus, peppered lavender, ambroxan. " +
  "Chill 2 h, coffee-filter into a dark spray bottle. " +
  "Safety: patch-test inner arm, wait 24 h; ethanol is flammable — mix ventilated, away from flame; " +
  "store cool, dark, away from children.";

if (recipe.length < 1 || recipe.length > 1000) throw new Error("gate length");
if (!recipe.trim()) throw new Error("gate blank");

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", recipe + "\n", "utf8");
console.log(`entry.txt: ${recipe.length} chars, ${Buffer.byteLength(recipe, "utf8")} bytes, ${finalPct.toFixed(1)}%`);
