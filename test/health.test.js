import { test } from "node:test";
import assert from "node:assert/strict";
import { health, makeBands, DEFAULT_BANDS } from "../src/health.js";

test("default bands classify at their boundaries", () => {
  assert.equal(health(80).key, "healthy");
  assert.equal(health(72).key, "healthy");   // inclusive lower bound
  assert.equal(health(71.99).key, "watch");
  assert.equal(health(58).key, "watch");
  assert.equal(health(57).key, "atRisk");
  assert.equal(health(44).key, "atRisk");
  assert.equal(health(43).key, "fixNow");
  assert.equal(health(0).key, "fixNow");
  assert.equal(health(-5).key, "fixNow");
});

test("bands can be reordered and still classify correctly", () => {
  const shuffled = [...DEFAULT_BANDS].reverse();
  assert.equal(health(75, shuffled).key, "healthy");
  assert.equal(health(50, shuffled).key, "atRisk");
});

test("custom bands for a different trade", () => {
  const bands = makeBands({ "Healthy": 55, "Watch": 40, "Fix now": -Infinity });
  assert.equal(health(60, bands).label, "Healthy");
  assert.equal(health(45, bands).label, "Watch");
  assert.equal(health(30, bands).label, "Fix now");
});
