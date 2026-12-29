// margin.js — the numbers an owner actually makes decisions on.
//
// Margin and markup are different fractions of different denominators and are
// constantly confused. A 50% markup is a 33% margin. This module keeps them
// distinct and adds the two questions that follow: "what price hits the margin
// I want?" and "how many do I sell before I'm in the black?"

import { costProduct } from "./costing.js";

/**
 * Gross margin as a percentage of price: (price - cost) / price * 100.
 * This is the share of each dollar of revenue that isn't the product's own cost.
 */
export function marginPct(price, cost) {
  if (!(price > 0)) return 0;
  return ((price - cost) / price) * 100;
}

/**
 * Markup as a percentage of cost: (price - cost) / cost * 100.
 * This is how much you add on top of cost. Not the same as margin.
 */
export function markupPct(price, cost) {
  if (!(cost > 0)) return price > 0 ? Infinity : 0;
  return ((price - cost) / cost) * 100;
}

/**
 * Price that achieves a target gross margin for a given cost.
 * Rounded to the cent (a price you can actually charge), so the realized margin
 * lands within a cent's worth of the target.
 */
export function targetPrice(cost, targetMarginPct) {
  if (targetMarginPct >= 100) {
    throw new RangeError("a gross margin of 100% or more is unreachable (price would be infinite)");
  }
  return round(cost / (1 - targetMarginPct / 100));
}

/** Price that applies a given markup to a cost. Rounded to the cent. */
export function priceFromMarkup(cost, markup) {
  return round(cost * (1 + markup / 100));
}

/**
 * Units that must sell to cover fixed costs, given the per-unit contribution
 * (price minus variable/unit cost). Returns Infinity when a unit loses money.
 */
export function breakEvenUnits(fixedCosts, unitContribution) {
  if (!(unitContribution > 0)) return Infinity;
  return fixedCosts / unitContribution;
}

/**
 * Full margin analysis for a product built from materials.
 * @param {import("./costing.js").Product} product  Must carry a numeric `price`.
 * @param {Record<string, import("./costing.js").Material> | import("./costing.js").Material[]} materials
 * @returns {{
 *   productId:string, name?:string, price:number, cost:number, profit:number,
 *   marginPct:number, markupPct:number, missing:string[],
 *   lines: ReturnType<typeof costProduct>["lines"]
 * }}
 */
export function analyzeMargin(product, materials) {
  // Keep the full-precision cost for the percentage math, but report money
  // fields rounded to the cent so the returned object reads cleanly without a
  // formatter. (costProduct still exposes its own higher-precision total.)
  const { total: rawCost, lines, missing } = costProduct(product, materials);
  const price = Number(product.price ?? 0);
  return {
    productId: product.id,
    name: product.name,
    price,
    cost: round(rawCost),
    profit: round(price - rawCost),
    marginPct: round(marginPct(price, rawCost)),
    markupPct: round(markupPct(price, rawCost)),
    missing,
    lines,
  };
}

function round(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
