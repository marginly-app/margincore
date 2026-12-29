import { test } from "node:test";
import assert from "node:assert/strict";
import { rollup, rollupBy, summarizeSeries } from "../src/sales.js";

const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`);

const lines = [
  { productId: "a", group: "drinks", qty: 10, price: 5, unitCost: 2 },
  { productId: "b", group: "drinks", qty: 5,  price: 6, unitCost: 3 },
  { productId: "c", group: "food",   qty: 4,  price: 8, unitCost: 5 },
];

test("rollup totals revenue, cost, profit and blended margin", () => {
  const r = rollup(lines);
  assert.equal(r.units, 19);
  near(r.revenue, 10 * 5 + 5 * 6 + 4 * 8);  // 112
  near(r.cost, 10 * 2 + 5 * 3 + 4 * 5);     // 55
  near(r.profit, 57);
  near(r.marginPct, (57 / 112) * 100, 0.01); // marginPct is rounded to 2 decimals
});

test("blended margin weights by volume, not by item", () => {
  // Two items, equal per-unit margin% but very different volumes: the blend
  // leans toward the one that actually sells.
  const r = rollup([
    { qty: 100, price: 10, unitCost: 5 }, // 50% margin, high volume
    { qty: 1,   price: 100, unitCost: 10 }, // 90% margin, one sale
  ]);
  // Revenue 1100, profit 590 → ~53.6%, far closer to 50 than to 90.
  assert.ok(r.marginPct > 50 && r.marginPct < 55);
});

test("rollupBy breaks out by a key", () => {
  const byGroup = rollupBy(lines, (l) => l.group);
  assert.deepEqual(Object.keys(byGroup).sort(), ["drinks", "food"]);
  near(byGroup.food.revenue, 32);
  near(byGroup.drinks.profit, (50 - 20) + (30 - 15));
});

test("summarizeSeries adds profit and margin per period and overall", () => {
  const { periods, total } = summarizeSeries([
    { period: "Mon", revenue: 1000, cost: 400 },
    { period: "Tue", revenue: 1500, cost: 600 },
  ]);
  near(periods[0].profit, 600);
  near(periods[0].marginPct, 60);
  near(total.revenue, 2500);
  near(total.profit, 1500);
  near(total.marginPct, 60);
});
