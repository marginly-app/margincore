// health.js — turn a margin percentage into a verdict.
//
// A number on its own doesn't prompt action; a band does. The defaults below
// are a reasonable starting point for food & drink, where a 72%+ ingredient
// margin is healthy. Different trades sit at different levels (jewelry and
// apparel run very differently), so the bands are configurable — pass your own.

/**
 * @typedef {Object} Band
 * @property {string} key
 * @property {string} label
 * @property {number} min   Inclusive lower bound of marginPct for this band.
 */

/** Default bands, highest first. The last band is the catch-all. */
export const DEFAULT_BANDS = [
  { key: "healthy", label: "Healthy", min: 72 },
  { key: "watch",   label: "Watch",   min: 58 },
  { key: "atRisk",  label: "At risk", min: 44 },
  { key: "fixNow",  label: "Fix now", min: -Infinity },
];

/**
 * Classify a margin percentage into a band.
 * @param {number} marginPercent
 * @param {Band[]} [bands]  Highest-min first. Defaults to DEFAULT_BANDS.
 * @returns {Band}
 */
export function health(marginPercent, bands = DEFAULT_BANDS) {
  const sorted = [...bands].sort((a, b) => b.min - a.min);
  for (const band of sorted) {
    if (marginPercent >= band.min) return band;
  }
  // Only reached if no band has min === -Infinity.
  return sorted[sorted.length - 1];
}

/** Build a bands array from {label: min} pairs, in any order. */
export function makeBands(spec) {
  return Object.entries(spec).map(([label, min]) => ({
    key: label.replace(/\s+/g, "_").toLowerCase(),
    label,
    min,
  }));
}
