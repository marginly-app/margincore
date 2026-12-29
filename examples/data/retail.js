// Synthetic example data — a fictional outdoor-goods shop. Not real business data.
// Demonstrates count-based assembly (a gift bundle built from parts) alongside
// straight resale (cost vs price, no bill of materials).

export const materials = [
  { id: "water_bottle",  name: "Insulated bottle",   cost: 11.0, unit: "each",  category: "Goods" },
  { id: "trail_mix",     name: "Trail mix (bulk)",   cost: 6.40, unit: "lb",    category: "Food" },
  { id: "bundle_box",    name: "Gift box",           cost: 1.20, unit: "each",  category: "Packaging" },
  { id: "card",          name: "Printed card",       cost: 0.35, unit: "each",  category: "Packaging" },
  { id: "pack_labor",    name: "Pack & wrap labour", cost: 18.0, unit: "hr",    category: "Labour" },
  // A plain resale item: no components, just cost vs price.
  { id: "wool_socks",    name: "Merino socks",       cost: 7.50, unit: "pair",  category: "Goods" },
];

export const products = [
  {
    id: "trail_gift_set",
    name: "Trailhead Gift Set",
    price: 44.0,
    components: [
      { materialId: "water_bottle", qty: 1 },
      { materialId: "trail_mix",    qty: 8, unit: "oz" },   // scooped by the ounce, priced per lb
      { materialId: "bundle_box",   qty: 1 },
      { materialId: "card",         qty: 1 },
      { materialId: "pack_labor",   qty: 6, unit: "min" },
    ],
  },
  {
    // Straight resale modelled as a one-line "bill of materials".
    id: "merino_socks",
    name: "Merino Wool Socks",
    price: 19.0,
    components: [
      { materialId: "wool_socks", qty: 1, unit: "pair" },
    ],
  },
];
