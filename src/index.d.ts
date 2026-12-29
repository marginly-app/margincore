// Type declarations for margincore. Hand-authored to match src/index.js.

export type Dimension = "mass" | "volume" | "count" | "time";

export interface Material {
  id: string;
  name?: string;
  /** Cost per `unit`. */
  cost: number;
  /** The unit `cost` is priced per (e.g. "gallon", "ozt", "each"). */
  unit: string;
  category?: string;
}

export interface Component {
  materialId: string;
  qty: number;
  /** Unit of `qty`; defaults to the material's own unit. */
  unit?: string;
}

export interface Product {
  id: string;
  name?: string;
  /** Sale price; required by the margin functions. */
  price?: number;
  components: Component[];
}

export interface CostLine {
  materialId: string;
  name?: string;
  category?: string;
  qty: number;
  unit: string;
  unitCost: number;
  pricedPer: string;
  cost: number;
  converted: boolean;
}

export interface CostResult {
  /** Total cost (higher precision for aggregation). */
  total: number;
  lines: CostLine[];
  /** Ids of components whose material was not found. */
  missing: string[];
}

export interface MarginResult {
  productId: string;
  name?: string;
  price: number;
  /** Cost, rounded to the cent. */
  cost: number;
  profit: number;
  marginPct: number;
  markupPct: number;
  missing: string[];
  lines: CostLine[];
}

export interface Band {
  key: string;
  label: string;
  /** Inclusive lower bound of marginPct for this band. */
  min: number;
}

export interface ProductAnalysis extends MarginResult {
  health: string;
  healthLabel: string;
}

export interface SaleLine {
  productId?: string;
  qty: number;
  price: number;
  unitCost: number;
  group?: string;
}

export interface RollupResult {
  units: number;
  revenue: number;
  cost: number;
  profit: number;
  marginPct: number;
}

export interface SeriesPoint {
  period: string;
  revenue: number;
  cost: number;
}

// ─── units ───────────────────────────────────────────────────────────────────
export function convert(qty: number, from: string, to: string): number;
export function canConvert(from: string, to: string): boolean;
export function dimensionOf(unit: string): Dimension;
export function registerUnit(name: string, dim: Dimension, factor: number): string;
export function knownUnits(dim?: Dimension): string[];

// ─── costing ─────────────────────────────────────────────────────────────────
export function costProduct(
  product: Product,
  materials: Record<string, Material> | Material[]
): CostResult;
export function indexMaterials(materials: Material[]): Record<string, Material>;

// ─── margin ──────────────────────────────────────────────────────────────────
export function marginPct(price: number, cost: number): number;
export function markupPct(price: number, cost: number): number;
/** Price for a target gross margin. Rounded to the cent (a chargeable price). */
export function targetPrice(cost: number, targetMarginPct: number): number;
/** Price for a target markup. Rounded to the cent. */
export function priceFromMarkup(cost: number, markup: number): number;
export function breakEvenUnits(fixedCosts: number, unitContribution: number): number;
export function analyzeMargin(
  product: Product,
  materials: Record<string, Material> | Material[]
): MarginResult;

// ─── health ──────────────────────────────────────────────────────────────────
export const DEFAULT_BANDS: Band[];
export function health(marginPercent: number, bands?: Band[]): Band;
export function makeBands(spec: Record<string, number>): Band[];

// ─── sales ───────────────────────────────────────────────────────────────────
export function rollup(lines: SaleLine[]): RollupResult;
export function rollupBy(lines: SaleLine[], keyFn: (line: SaleLine) => string): Record<string, RollupResult>;
export interface SeriesTotal {
  revenue: number;
  cost: number;
  profit: number;
  marginPct: number;
}
export function summarizeSeries(series: SeriesPoint[]): {
  periods: Array<SeriesPoint & { profit: number; marginPct: number }>;
  total: SeriesTotal;
};

// ─── format ──────────────────────────────────────────────────────────────────
export function money(n: number, symbol?: string): string;
export function compact(n: number, symbol?: string): string;
export function percent(n: number, decimals?: number): string;

// ─── convenience ─────────────────────────────────────────────────────────────
export function analyzeProduct(
  product: Product,
  materials: Record<string, Material> | Material[],
  opts?: { bands?: Band[] }
): ProductAnalysis;
