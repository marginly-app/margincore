# margincore

**Unit-aware product costing and margin analysis for small businesses.** Zero
dependencies, pure JavaScript, runs anywhere Node ≥18 does.

Tell it what a product is made of and what each material costs, and it tells you
what the product costs to make, what margin you're earning, and whether that
margin is healthy — correctly converting between the units you *buy* in and the
units you *use* in. The same engine works for a café, a boutique, or a jewellery
bench; only the data changes.

```js
import { analyzeProduct } from "margincore";

const materials = [
  { id: "gold_14k", name: "14k gold", cost: 1950, unit: "ozt" },   // priced per troy ounce
  { id: "labor",    name: "Bench labour", cost: 45, unit: "hr" },
];
const ring = {
  id: "band", name: "Plain Band", price: 180,
  components: [
    { materialId: "gold_14k", qty: 2.1, unit: "g" },   // used in grams
    { materialId: "labor",    qty: 20,  unit: "min" },
  ],
};

analyzeProduct(ring, materials);
// → { cost: 146.66, profit: 33.34, marginPct: 18.52, markupPct: 22.74,
//     health: "fixNow", healthLabel: "Fix now", ... }
```

## Why it exists

Costing a product by hand goes wrong in one specific, expensive place: **units**.
You buy milk by the gallon and pour it by the fluid ounce. You buy gold by the
troy ounce and set it by the gram. You buy trail mix by the pound and scoop it by
the ounce. Every spreadsheet that forgets to divide by the right number quietly
reports a cost that's too low — and therefore a margin that's too high — in the
one direction that loses you money.

`margincore` makes the conversion a first-class, tested step, refuses to convert
across dimensions (you can't turn grams into millilitres without a density), and
**surfaces a missing material instead of costing it at zero.**

## Install

No build step and no dependencies. Until it's published to npm, use it from source:

```bash
git clone <your-repo-url> margincore
cd margincore
npm test        # 26 tests, runs on Node's built-in runner
npm run demo    # runs the three-industry example below
```

To use it in your own project today, import from the `src/` entry point
(`import { analyzeProduct } from "margincore/src/index.js"`), or copy the `src/`
folder in. Once published, it's a normal `npm install margincore`.

## Core ideas

A **material** is something you buy, priced per unit:

```js
{ id: "whole_milk", name: "Whole milk", cost: 4.20, unit: "gallon", category: "Dairy" }
```

A **product** has a price and a list of **components** — each a material, a
quantity, and the unit that quantity is in (defaults to the material's own unit):

```js
{
  id: "latte", name: "Vanilla Latte", price: 5.25,
  components: [
    { materialId: "whole_milk", qty: 8, unit: "floz" },   // priced per gallon, used in fl oz
    { materialId: "cup_12oz",   qty: 1 },                  // same unit, no conversion
  ],
}
```

From there:

- **`costProduct(product, materials)`** → total cost + a per-line breakdown
  (with a `converted` flag and a `missing` list).
- **`analyzeMargin(product, materials)`** → cost, profit, `marginPct`,
  `markupPct`.
- **`health(marginPct, bands?)`** → a band like `Healthy` / `Watch` / `Fix now`.
  Bands are configurable per trade.
- **`analyzeProduct(product, materials, { bands? })`** → all of the above in one
  call.
- **`rollup(saleLines)`** → revenue, cost, profit, and *blended* margin across
  everything sold (weighted by volume, so a high-margin item nobody buys barely
  moves the number).

### Margin vs. markup

Kept deliberately separate, because confusing them is the most common pricing
mistake. A **50% markup is only a 33% margin.**

```js
import { marginPct, markupPct, targetPrice } from "margincore";
marginPct(1.50, 1.00);  // 33.33  — profit as a share of price
markupPct(1.50, 1.00);  // 50.00  — profit as a share of cost
targetPrice(1.00, 65);  // 2.86   — the price that earns a 65% margin on a $1 cost
```

## Works across industries

`npm run demo` runs the identical analysis over three fictional businesses:

```
════════════════════════════════════════════════════════════════
  RESTAURANT — Fog City Coffee (fictional)
════════════════════════════════════════════════════════════════
  Vanilla Latte     price  $5.25   cost  $2.29   margin 56.4%   At risk
  Oat Cortado       price  $4.75   cost  $2.08   margin 56.2%   At risk
  Drip Coffee       price  $3.25   cost  $1.21   margin 62.9%   Watch

════════════════════════════════════════════════════════════════
  JEWELLERY — Aurelia Metalworks (fictional)
════════════════════════════════════════════════════════════════
  14k Solitaire Ring  price $680.00  cost $392.62  margin 42.3%  Watch
  Sterling Pendant    price  $88.00  cost  $28.41  margin 67.7%  Healthy

  BLENDED SALES — a week at the café
  900 drinks · revenue $4035.00 · profit $2337.29 · blended margin 57.9%
  Fixed costs $9500/mo ÷ $2.60 profit per drink → break even at 122 drinks/day.
```

The restaurant example converts gallons/litres → fluid ounces, the retail example
assembles a gift set from counted parts, and the jewellery example converts troy
ounces → grams and prices gemstones per carat. See `examples/data/`.

## Units supported

Conversion is only allowed **within** a dimension:

- **Mass** — g, mg, kg, oz, lb, ozt (troy), dwt (pennyweight), ct (carat), grain
- **Volume** — ml, cl, dl, l, tsp, tbsp, floz, cup, pint, quart, gallon
- **Count** — each, pair, dozen, gross, hundred
- **Time** — hr, min (for labour priced per hour)

Common spellings and plurals are accepted (`"grams"`, `"Troy Ounce"`, `"fl oz"`).
Add your own with `registerUnit(name, dimension, factorToBase)`. Note `oz` is the
**weight** ounce and `floz` is the **fluid** ounce — they're different dimensions
on purpose.

## API

| Function | Returns |
|---|---|
| `convert(qty, from, to)` | quantity in `to` units (throws across dimensions) |
| `costProduct(product, materials)` | `{ total, lines, missing }` |
| `analyzeMargin(product, materials)` | `{ price, cost, profit, marginPct, markupPct, … }` |
| `analyzeProduct(product, materials, {bands})` | margin + `health` band |
| `marginPct / markupPct (price, cost)` | percentage |
| `targetPrice(cost, marginPct)` | price to hit a target margin |
| `priceFromMarkup(cost, markupPct)` | price for a target markup |
| `breakEvenUnits(fixedCosts, unitContribution)` | units to break even |
| `health(marginPct, bands?)` | a band `{ key, label, min }` |
| `rollup(lines)` / `rollupBy(lines, keyFn)` | revenue/cost/profit/blended margin |
| `summarizeSeries(series)` | per-period + total profit & margin |
| `money / compact / percent` | display strings |

## Tests

```bash
npm test
```

26 tests on Node's built-in runner (no framework, no install). They cover the
exact conversions, the missing-material path, margin/markup/target-price
round-trips, the health boundaries, and the sales rollups.

## Precision & rounding

- **Reported money fields** (`cost`, `profit` from `analyzeMargin`/`analyzeProduct`,
  and all of `rollup`) are rounded to the cent, so the returned object reads
  cleanly without a formatter.
- **Price suggestions** (`targetPrice`, `priceFromMarkup`) are rounded to the
  cent — a price you can actually charge — so the realized margin lands within a
  cent's worth of the target.
- **Raw math** (`marginPct`, `markupPct`, `convert`, and `costProduct`'s `total`)
  keeps full floating-point precision; round it yourself for display with the
  `money` / `percent` helpers.
- Rounding uses IEEE-754 doubles. That's correct to the cent for ordinary
  per-product costing. If you're summing millions of transactions or need
  audited exactness, do the aggregation in a decimal library and use this for the
  per-unit analysis.

## Provenance

The costing engine here is the generalised, industry-independent core distilled
from a larger private product. This open-source release is intentionally just the
engine — the math that any small business can use — with fresh, fictional example
data. It contains no business data, credentials, or hosted services.

## License

[MIT](./LICENSE) © 2026 Rihan Patel
