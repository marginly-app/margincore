// Synthetic example data — a fictional café. Not real business data.
// Demonstrates volume conversion: ingredients bought by the gallon / litre,
// used by the fluid ounce.

export const materials = [
  { id: "espresso_beans", name: "Espresso beans", cost: 14.0, unit: "lb",     category: "Coffee" },
  { id: "whole_milk",     name: "Whole milk",      cost: 4.20, unit: "gallon", category: "Dairy" },
  { id: "oat_milk",       name: "Oat milk",        cost: 3.80, unit: "l",      category: "Dairy alt" },
  { id: "vanilla_syrup",  name: "Vanilla syrup",   cost: 9.50, unit: "l",      category: "Syrup" },
  { id: "cup_12oz",       name: "12oz cup + lid",  cost: 0.16, unit: "each",   category: "Packaging" },
  { id: "barista_labor",  name: "Barista labour",  cost: 22.0, unit: "hr",     category: "Labour" },
];

export const products = [
  {
    id: "latte",
    name: "Vanilla Latte",
    price: 5.25,
    components: [
      { materialId: "espresso_beans", qty: 18, unit: "g" },    // 18g dose, beans priced per lb
      { materialId: "whole_milk",     qty: 8,  unit: "floz" }, // priced per gallon
      { materialId: "vanilla_syrup",  qty: 0.75, unit: "floz" },
      { materialId: "cup_12oz",       qty: 1 },
      { materialId: "barista_labor",  qty: 3,  unit: "min" },  // ~3 min to pull & steam
    ],
  },
  {
    id: "oat_cortado",
    name: "Oat Cortado",
    price: 4.75,
    components: [
      { materialId: "espresso_beans", qty: 18, unit: "g" },
      { materialId: "oat_milk",       qty: 4,  unit: "floz" },
      { materialId: "cup_12oz",       qty: 1 },
      { materialId: "barista_labor",  qty: 2.5, unit: "min" },
    ],
  },
  {
    id: "drip",
    name: "Drip Coffee",
    price: 3.25,
    components: [
      { materialId: "espresso_beans", qty: 22, unit: "g" },
      { materialId: "cup_12oz",       qty: 1 },
      { materialId: "barista_labor",  qty: 1,  unit: "min" },
    ],
  },
];
