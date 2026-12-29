// units.js — dimensional unit conversion.
//
// Costing is only correct when "cost per purchase unit" and "quantity used" are
// reconciled. A café buys milk by the gallon but pours it by the fluid ounce; a
// studio buys gold by the troy ounce but sets it by the gram. This module
// converts a quantity from one unit to another *within the same dimension*, and
// refuses to convert across dimensions (you cannot turn grams into millilitres
// without a density, which is a decision, not a fact).
//
// Each unit maps to { dim, factor }, where factor is how many base units one of
// it equals. Base units: mass→gram, volume→millilitre, count→each, time→hour.

/** @typedef {"mass"|"volume"|"count"|"time"} Dimension */

/** Canonical units and their factor to the dimension's base unit. */
const UNITS = {
  // mass (base: gram)
  g:     { dim: "mass", factor: 1 },
  mg:    { dim: "mass", factor: 0.001 },
  kg:    { dim: "mass", factor: 1000 },
  oz:    { dim: "mass", factor: 28.349523125 },   // avoirdupois ounce (weight)
  lb:    { dim: "mass", factor: 453.59237 },
  ozt:   { dim: "mass", factor: 31.1034768 },      // troy ounce (precious metal)
  dwt:   { dim: "mass", factor: 1.55517384 },      // pennyweight
  ct:    { dim: "mass", factor: 0.2 },             // metric carat (gemstones)
  grain: { dim: "mass", factor: 0.06479891 },

  // volume (base: millilitre)
  ml:     { dim: "volume", factor: 1 },
  cl:     { dim: "volume", factor: 10 },
  dl:     { dim: "volume", factor: 100 },
  l:      { dim: "volume", factor: 1000 },
  tsp:    { dim: "volume", factor: 4.92892159375 },
  tbsp:   { dim: "volume", factor: 14.78676478125 },
  floz:   { dim: "volume", factor: 29.5735295625 }, // US fluid ounce
  cup:    { dim: "volume", factor: 236.5882365 },
  pint:   { dim: "volume", factor: 473.176473 },
  quart:  { dim: "volume", factor: 946.352946 },
  gallon: { dim: "volume", factor: 3785.411784 },

  // count (base: each)
  each:   { dim: "count", factor: 1 },
  pair:   { dim: "count", factor: 2 },
  dozen:  { dim: "count", factor: 12 },
  gross:  { dim: "count", factor: 144 },
  hundred:{ dim: "count", factor: 100 },

  // time (base: hour) — for labour priced per hour
  hr:  { dim: "time", factor: 1 },
  min: { dim: "time", factor: 1 / 60 },
};

/** Spelling variants → canonical unit. Everything is lower-cased first. */
const ALIASES = {
  gram: "g", grams: "g", gm: "g", gr: "g",
  milligram: "mg", milligrams: "mg",
  kilogram: "kg", kilograms: "kg", kilo: "kg", kilos: "kg",
  ounce: "oz", ounces: "oz",
  pound: "lb", pounds: "lb", lbs: "lb",
  "troy ounce": "ozt", "troy ounces": "ozt", "t oz": "ozt", toz: "ozt",
  pennyweight: "dwt", pennyweights: "dwt",
  carat: "ct", carats: "ct", car: "ct",
  grains: "grain",

  milliliter: "ml", millilitre: "ml", milliliters: "ml", millilitres: "ml",
  centiliter: "cl", centilitre: "cl",
  deciliter: "dl", decilitre: "dl",
  liter: "l", litre: "l", liters: "l", litres: "l", lt: "l",
  teaspoon: "tsp", teaspoons: "tsp",
  tablespoon: "tbsp", tablespoons: "tbsp",
  "fluid ounce": "floz", "fluid ounces": "floz", "fl oz": "floz", "fl. oz.": "floz", "fl-oz": "floz",
  cups: "cup",
  pint: "pint", pints: "pint", pt: "pint",
  quart: "quart", quarts: "quart", qt: "quart",
  gallons: "gallon", gal: "gallon",

  ea: "each", unit: "each", units: "each", piece: "each", pieces: "each", pc: "each", pcs: "each", ct_count: "each",
  pairs: "pair", pr: "pair",
  doz: "dozen", dz: "dozen", dozens: "dozen",

  hour: "hr", hours: "hr", hrs: "hr",
  minute: "min", minutes: "min", mins: "min",
};

/** Normalise a unit string to its canonical key, or throw. */
function canonical(unit) {
  if (unit == null) throw new TypeError("unit is required");
  const key = String(unit).trim().toLowerCase();
  const resolved = UNITS[key] ? key : ALIASES[key];
  if (!resolved || !UNITS[resolved]) {
    throw new RangeError(`Unknown unit: "${unit}". Register it with registerUnit() if it's intentional.`);
  }
  return resolved;
}

/** The dimension of a unit ("mass" | "volume" | "count" | "time"). */
export function dimensionOf(unit) {
  return UNITS[canonical(unit)].dim;
}

/** True when two units measure the same dimension and can be converted. */
export function canConvert(from, to) {
  try {
    return UNITS[canonical(from)].dim === UNITS[canonical(to)].dim;
  } catch {
    return false;
  }
}

/**
 * Convert a quantity from one unit to another within the same dimension.
 * @param {number} qty
 * @param {string} from
 * @param {string} to
 * @returns {number}
 */
export function convert(qty, from, to) {
  if (typeof qty !== "number" || !Number.isFinite(qty)) {
    throw new TypeError(`qty must be a finite number, got ${qty}`);
  }
  const a = UNITS[canonical(from)];
  const b = UNITS[canonical(to)];
  if (a.dim !== b.dim) {
    throw new RangeError(
      `Cannot convert ${from} (${a.dim}) to ${to} (${b.dim}): different dimensions. ` +
      `Converting across dimensions needs a density or count-per-unit, which is a business decision.`
    );
  }
  return (qty * a.factor) / b.factor;
}

/** Register a custom unit (or alias). Useful for trade-specific measures. */
export function registerUnit(name, dim, factor) {
  const key = String(name).trim().toLowerCase();
  if (!["mass", "volume", "count", "time"].includes(dim)) {
    throw new RangeError(`dim must be mass | volume | count | time, got "${dim}"`);
  }
  if (typeof factor !== "number" || !(factor > 0)) {
    throw new TypeError(`factor must be a positive number, got ${factor}`);
  }
  UNITS[key] = { dim, factor };
  return key;
}

/** List known canonical units, optionally filtered by dimension. */
export function knownUnits(dim) {
  return Object.entries(UNITS)
    .filter(([, v]) => !dim || v.dim === dim)
    .map(([k]) => k);
}
