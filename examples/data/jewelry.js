// Synthetic example data — a fictional jewellery studio. Not real business data.
// Demonstrates precious-metal and gemstone conversion: gold bought by the troy
// ounce, set by the gram; melee diamonds priced per carat; bench time per hour.
//
// Metal prices here are illustrative round numbers, not a live quote.

export const materials = [
  { id: "gold_14k",     name: "14k gold casting grain", cost: 1950, unit: "ozt",  category: "Metal" },
  { id: "silver_925",   name: "Sterling silver",        cost: 32,   unit: "ozt",  category: "Metal" },
  { id: "melee_diamond",name: "Melee diamonds",         cost: 320,  unit: "ct",   category: "Stone" },
  { id: "ring_finding", name: "Ring finding / shank",   cost: 6.50, unit: "each", category: "Finding" },
  { id: "bench_labor",  name: "Bench labour",           cost: 45,   unit: "hr",   category: "Labour" },
  { id: "plating",      name: "Rhodium plating",        cost: 4.00, unit: "each", category: "Finishing" },
];

export const products = [
  {
    id: "solitaire_ring",
    name: "14k Solitaire Ring",
    price: 680,
    components: [
      { materialId: "gold_14k",      qty: 3.2, unit: "g" },   // ~3.2g of gold, priced per troy oz
      { materialId: "melee_diamond", qty: 0.45, unit: "ct" },
      { materialId: "ring_finding",  qty: 1 },
      { materialId: "bench_labor",   qty: 50, unit: "min" },
      { materialId: "plating",       qty: 1 },
    ],
  },
  {
    id: "silver_pendant",
    name: "Sterling Pendant",
    price: 88,
    components: [
      { materialId: "silver_925",   qty: 5.5, unit: "g" },
      { materialId: "bench_labor",  qty: 25, unit: "min" },
      { materialId: "plating",      qty: 1 },
    ],
  },
];
