import { test } from "node:test";
import assert from "node:assert/strict";
import { convert, canConvert, dimensionOf, registerUnit } from "../src/units.js";

const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`);

test("exact within-dimension conversions", () => {
  near(convert(1, "gallon", "floz"), 128);     // a US gallon is 128 fl oz
  near(convert(1, "lb", "oz"), 16);            // a pound is 16 oz
  near(convert(1, "dozen", "each"), 12);
  near(convert(1, "ct", "g"), 0.2);            // a metric carat is 0.2 g
  near(convert(1, "ozt", "g"), 31.1034768);    // troy ounce
  near(convert(60, "min", "hr"), 1);
});

test("round-trips return the original", () => {
  near(convert(convert(5, "floz", "gallon"), "gallon", "floz"), 5);
  near(convert(convert(3.2, "g", "ozt"), "ozt", "g"), 3.2);
});

test("aliases and casing normalise", () => {
  near(convert(1, "kilogram", "g"), 1000);
  near(convert(1, "Troy Ounce", "g"), 31.1034768);
  assert.equal(dimensionOf("grams"), "mass");
  assert.equal(dimensionOf("fl oz"), "volume");
});

test("cross-dimension conversion throws", () => {
  assert.throws(() => convert(1, "g", "floz"), /different dimensions/);
  assert.equal(canConvert("g", "l"), false);
  assert.equal(canConvert("g", "kg"), true);
});

test("unknown units throw", () => {
  assert.throws(() => convert(1, "g", "furlong"), /Unknown unit/);
  assert.throws(() => dimensionOf("sparkles"), /Unknown unit/);
});

test("non-finite quantities throw", () => {
  assert.throws(() => convert(NaN, "g", "kg"), /finite number/);
});

test("custom units can be registered", () => {
  registerUnit("spool", "count", 500); // one spool = 500 units
  near(convert(2, "spool", "each"), 1000);
});
