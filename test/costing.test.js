import { test } from "node:test";
import assert from "node:assert/strict";
import { costProduct, indexMaterials } from "../src/costing.js";

const near = (a, b, eps = 1e-4) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`);

const materials = [
  { id: "milk",  name: "Milk",   cost: 4.20, unit: "gallon" },
  { id: "cup",   name: "Cup",    cost: 0.16, unit: "each" },
  { id: "labor", name: "Labour", cost: 22.0, unit: "hr" },
];

test("converts purchase unit to usage unit (the core correctness case)", () => {
  // 8 fl oz of milk, priced per gallon: 8/128 gal × $4.20 = $0.2625.
  const product = { id: "p", components: [{ materialId: "milk", qty: 8, unit: "floz" }] };
  const { total, lines } = costProduct(product, materials);
  near(total, 0.2625);
  assert.equal(lines[0].converted, true);
  assert.equal(lines[0].pricedPer, "gallon");
});

test("no conversion when units already match", () => {
  const product = { id: "p", components: [{ materialId: "cup", qty: 1 }] };
  const { total, lines } = costProduct(product, materials);
  near(total, 0.16);
  assert.equal(lines[0].converted, false);
});

test("labour is just a time-priced material", () => {
  // 3 minutes at $22/hr = 0.05 hr × $22 = $1.10.
  const product = { id: "p", components: [{ materialId: "labor", qty: 3, unit: "min" }] };
  near(costProduct(product, materials).total, 1.1);
});

test("a full product sums its lines", () => {
  const product = {
    id: "latte",
    components: [
      { materialId: "milk",  qty: 8, unit: "floz" }, // 0.2625
      { materialId: "cup",   qty: 1 },               // 0.16
      { materialId: "labor", qty: 3, unit: "min" },  // 1.10
    ],
  };
  near(costProduct(product, materials).total, 0.2625 + 0.16 + 1.1);
});

test("a missing material is surfaced, not silently zero-costed", () => {
  const product = { id: "p", components: [{ materialId: "ghost", qty: 1 }] };
  const { total, missing } = costProduct(product, materials);
  assert.deepEqual(missing, ["ghost"]);
  assert.equal(total, 0); // reported, so the caller can refuse to trust the number
});

test("accepts a pre-indexed material map", () => {
  const byId = indexMaterials(materials);
  const product = { id: "p", components: [{ materialId: "cup", qty: 2 }] };
  near(costProduct(product, byId).total, 0.32);
});
