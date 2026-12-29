// Runnable demo: `npm run demo` (or `node examples/demo.js`).
// Runs the same analysis across all three industries to show the library is
// genuinely industry-independent — only the data changes.

import {
  analyzeProduct, targetPrice, breakEvenUnits, rollup, makeBands,
  money, percent,
} from "../src/index.js";

import * as restaurant from "./data/restaurant.js";
import * as retail from "./data/retail.js";
import * as jewelry from "./data/jewelry.js";

// Jewellery and retail live at lower margins than a café, so give them bands
// that mean something for their trade instead of the food-oriented defaults.
const RETAIL_BANDS = makeBands({ "Healthy": 55, "Watch": 40, "At risk": 25, "Fix now": -Infinity });

function report(title, data, bands) {
  console.log(`\n${"═".repeat(64)}\n  ${title}\n${"═".repeat(64)}`);
  const rows = data.products.map((p) => analyzeProduct(p, data.materials, { bands }));

  for (const r of rows) {
    const flag = r.missing.length ? `  ⚠ missing: ${r.missing.join(", ")}` : "";
    console.log(
      `  ${r.name.padEnd(26)} ` +
      `price ${money(r.price).padStart(8)}  ` +
      `cost ${money(r.cost).padStart(8)}  ` +
      `margin ${percent(r.marginPct).padStart(7)}  ` +
      `${r.healthLabel}${flag}`
    );
  }

  // Point at the weakest item and show the price that would reach a healthy margin.
  const worst = [...rows].sort((a, b) => a.marginPct - b.marginPct)[0];
  const target = bands ? bands[0].min : 72;
  const suggested = targetPrice(worst.cost, target);
  console.log(
    `\n  Lowest margin: ${worst.name} at ${percent(worst.marginPct)}. ` +
    `To reach a ${percent(target, 0)} margin, price it at ${money(suggested)} ` +
    `(currently ${money(worst.price)}).`
  );
}

report("RESTAURANT — Fog City Coffee (fictional)", restaurant);
report("RETAIL — Trailhead Supply Co. (fictional)", retail, RETAIL_BANDS);
report("JEWELLERY — Aurelia Metalworks (fictional)", jewelry, RETAIL_BANDS);

// A blended sales picture: which mix actually makes the money.
console.log(`\n${"═".repeat(64)}\n  BLENDED SALES — a week at the café (fictional)\n${"═".repeat(64)}`);
const rows = restaurant.products.map((p) => analyzeProduct(p, restaurant.materials));
const byId = Object.fromEntries(rows.map((r) => [r.productId, r]));
const week = [
  { productId: "latte",       qty: 420 },
  { productId: "oat_cortado", qty: 180 },
  { productId: "drip",        qty: 300 },
].map((s) => ({ ...s, price: byId[s.productId].price, unitCost: byId[s.productId].cost }));

const totals = rollup(week);
console.log(
  `  ${totals.units} drinks · revenue ${money(totals.revenue)} · ` +
  `cost ${money(totals.cost)} · profit ${money(totals.profit)} · ` +
  `blended margin ${percent(totals.marginPct)}`
);

// Break-even: fixed monthly costs against the café's blended per-drink profit.
const perDrinkProfit = totals.profit / totals.units;
const fixedMonthly = 9500;
const be = breakEvenUnits(fixedMonthly, perDrinkProfit);
console.log(
  `  Fixed costs ${money(fixedMonthly)}/mo ÷ ${money(perDrinkProfit)} profit per drink ` +
  `→ break even at ${Math.ceil(be)} drinks/mo (~${Math.ceil(be / 30)}/day).`
);
console.log();
