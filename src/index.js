// margincore — unit-aware product costing and margin analysis for small businesses.
//
// Public entry point. Import what you need:
//   import { analyzeProduct, convert, health } from "margincore";
//
// The pieces compose: costing turns a bill of materials into a cost, margin
// turns cost + price into the numbers you decide on, health turns margin into a
// verdict, and sales rolls individual sales into the blended picture.

export { convert, canConvert, dimensionOf, registerUnit, knownUnits } from "./units.js";
export { costProduct, indexMaterials } from "./costing.js";
export {
  analyzeMargin, marginPct, markupPct, targetPrice, priceFromMarkup, breakEvenUnits,
} from "./margin.js";
export { health, DEFAULT_BANDS, makeBands } from "./health.js";
export { rollup, rollupBy, summarizeSeries } from "./sales.js";
export { money, compact, percent } from "./format.js";

import { analyzeMargin } from "./margin.js";
import { health as classify, DEFAULT_BANDS } from "./health.js";

/**
 * One call that answers "is this product priced well?": cost it, work out the
 * margin, and classify it into a health band.
 *
 * @param {import("./costing.js").Product} product   Must carry a numeric `price`.
 * @param {Record<string, import("./costing.js").Material> | import("./costing.js").Material[]} materials
 * @param {{bands?: import("./health.js").Band[]}} [opts]
 */
export function analyzeProduct(product, materials, opts = {}) {
  const m = analyzeMargin(product, materials);
  const band = classify(m.marginPct, opts.bands ?? DEFAULT_BANDS);
  return { ...m, health: band.key, healthLabel: band.label };
}
