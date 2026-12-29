// costing.js — what a product costs to make, from its bill of materials.
//
// A product is built from components. Each component names a material, a
// quantity, and the unit that quantity is expressed in. Each material carries a
// cost and the unit that cost is priced per. When the two units differ we
// convert — that single step is where hand-built spreadsheets quietly go wrong
// (priced per pound, used in ounces, nobody divides by sixteen).
//
// Labour is not special-cased: model it as a material priced per hour and used
// in hours, and it flows through costing like anything else.

import { convert } from "./units.js";

/**
 * @typedef {Object} Material
 * @property {string} id
 * @property {string} [name]
 * @property {number} cost      Cost per `unit`.
 * @property {string} unit      The unit `cost` is priced per (e.g. "gallon", "ozt", "each").
 * @property {string} [category]
 */

/**
 * @typedef {Object} Component
 * @property {string} materialId
 * @property {number} qty
 * @property {string} [unit]    Unit of `qty`; defaults to the material's own unit.
 */

/**
 * @typedef {Object} Product
 * @property {string} id
 * @property {string} [name]
 * @property {number} [price]   Sale price, used by the margin module.
 * @property {Component[]} components
 */

/** Index an array of materials by id, for lookup during costing. */
export function indexMaterials(materials) {
  const byId = Object.create(null);
  for (const m of materials) {
    if (!m || m.id == null) throw new TypeError("every material needs an id");
    byId[m.id] = m;
  }
  return byId;
}

/**
 * Cost one product from its components.
 *
 * @param {Product} product
 * @param {Record<string, Material> | Material[]} materials  Map or array of materials.
 * @returns {{
 *   total: number,
 *   lines: Array<{materialId:string, name?:string, category?:string, qty:number, unit:string,
 *                 unitCost:number, pricedPer:string, cost:number, converted:boolean}>,
 *   missing: string[]
 * }}
 */
export function costProduct(product, materials) {
  const byId = Array.isArray(materials) ? indexMaterials(materials) : materials;
  const lines = [];
  const missing = [];
  let total = 0;

  for (const c of product.components ?? []) {
    const mat = byId[c.materialId];
    if (!mat) {
      // Surface the gap instead of silently costing it at zero. A missing
      // material makes a product look cheaper — and more profitable — than it is.
      missing.push(c.materialId);
      lines.push({
        materialId: c.materialId, qty: c.qty, unit: c.unit ?? "?",
        unitCost: 0, pricedPer: "?", cost: 0, converted: false,
      });
      continue;
    }
    const usedUnit = c.unit ?? mat.unit;
    const converted = usedUnit !== mat.unit;
    // Convert the quantity used into the unit the material is priced in.
    const qtyInPricedUnit = converted ? convert(c.qty, usedUnit, mat.unit) : c.qty;
    const cost = mat.cost * qtyInPricedUnit;
    total += cost;
    lines.push({
      materialId: mat.id, name: mat.name, category: mat.category,
      qty: c.qty, unit: usedUnit, unitCost: mat.cost, pricedPer: mat.unit,
      cost, converted,
    });
  }

  return { total: round(total), lines, missing };
}

/** Round to cents without accumulating binary-float noise. */
function round(n) {
  return Math.round((n + Number.EPSILON) * 10000) / 10000;
}
