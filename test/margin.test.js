import { test } from "node:test";
import assert from "node:assert/strict";
import {
  marginPct, markupPct, targetPrice, priceFromMarkup, breakEvenUnits, analyzeMargin,
} from "../src/margin.js";

const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`);

test("margin and markup are different fractions", () => {
  near(marginPct(5, 4), 20);   // profit over price
  near(markupPct(5, 4), 25);   // profit over cost
  // The classic trap: a 50% markup is only a 33.3% margin.
  near(markupPct(1.5, 1), 50);
  near(marginPct(1.5, 1), 100 / 3);
});

test("targetPrice and priceFromMarkup are inverses of their formulas", () => {
  near(targetPrice(4, 20), 5);         // price for a 20% margin on a $4 cost
  near(priceFromMarkup(4, 25), 5);     // price for a 25% markup on a $4 cost
  // targetPrice should reproduce the margin it was asked for.
  const p = targetPrice(7.31, 65);
  near(marginPct(p, 7.31), 65, 1e-2);
});

test("unreachable margins throw", () => {
  assert.throws(() => targetPrice(4, 100), /unreachable/);
  assert.throws(() => targetPrice(4, 120), /unreachable/);
});

test("guards against zero denominators", () => {
  assert.equal(marginPct(0, 4), 0);       // no price → no margin, not NaN
  assert.equal(markupPct(5, 0), Infinity); // free to make, any price is infinite markup
});

test("break-even", () => {
  near(breakEvenUnits(1000, 2.5), 400);
  assert.equal(breakEvenUnits(1000, 0), Infinity);   // a unit that makes nothing never breaks even
  assert.equal(breakEvenUnits(1000, -1), Infinity);  // or loses money
});

test("analyzeMargin ties cost and price together", () => {
  const materials = [{ id: "m", cost: 2, unit: "each" }];
  const product = { id: "p", name: "Thing", price: 5, components: [{ materialId: "m", qty: 1 }] };
  const r = analyzeMargin(product, materials);
  assert.equal(r.cost, 2);
  assert.equal(r.profit, 3);
  near(r.marginPct, 60);
  near(r.markupPct, 150);
});

test("price suggestions are rounded to a chargeable cent", () => {
  const p = targetPrice(7.31, 65);
  assert.equal(p, Math.round(p * 100) / 100);          // exactly 2 decimals
  near(marginPct(p, 7.31), 65, 0.1);                   // within a cent's worth of target
  const q = priceFromMarkup(3.5, 40);
  assert.equal(q, Math.round(q * 100) / 100);
});
