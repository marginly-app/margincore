// sales.js — roll individual sales up into revenue, cost, profit and blended margin.
//
// Per-product margins tell you which items to fix; the blend tells you how the
// business is actually doing, because it weights each item by how much it sells.
// A high-margin item nobody buys barely moves the blend.

/**
 * @typedef {Object} SaleLine
 * @property {string} [productId]
 * @property {number} qty
 * @property {number} price      Unit sale price.
 * @property {number} unitCost   Unit cost to make/acquire.
 * @property {string} [group]    Optional grouping key (category, day, channel…).
 */

/**
 * Total a list of sale lines.
 * @param {SaleLine[]} lines
 */
export function rollup(lines) {
  let revenue = 0, cost = 0, units = 0;
  for (const l of lines) {
    const q = l.qty ?? 0;
    revenue += (l.price ?? 0) * q;
    cost += (l.unitCost ?? 0) * q;
    units += q;
  }
  const profit = revenue - cost;
  return {
    units,
    revenue: round(revenue),
    cost: round(cost),
    profit: round(profit),
    // Blended margin: profit as a share of revenue across everything sold.
    marginPct: revenue > 0 ? round((profit / revenue) * 100) : 0,
  };
}

/**
 * Roll up and break out by a key (category, day, channel…).
 * @param {SaleLine[]} lines
 * @param {(line: SaleLine) => string} keyFn
 */
export function rollupBy(lines, keyFn) {
  const groups = new Map();
  for (const l of lines) {
    const k = keyFn(l);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(l);
  }
  const out = {};
  for (const [k, ls] of groups) out[k] = rollup(ls);
  return out;
}

/**
 * Summarise a revenue/cost time series (e.g. daily totals), adding profit and
 * margin per period and overall.
 * @param {Array<{period:string, revenue:number, cost:number}>} series
 */
export function summarizeSeries(series) {
  const periods = series.map((p) => ({
    period: p.period,
    revenue: round(p.revenue),
    cost: round(p.cost),
    profit: round(p.revenue - p.cost),
    marginPct: p.revenue > 0 ? round(((p.revenue - p.cost) / p.revenue) * 100) : 0,
  }));
  const total = rollupTotals(periods);
  return { periods, total };
}

function rollupTotals(periods) {
  const revenue = periods.reduce((s, p) => s + p.revenue, 0);
  const cost = periods.reduce((s, p) => s + p.cost, 0);
  const profit = revenue - cost;
  return {
    revenue: round(revenue),
    cost: round(cost),
    profit: round(profit),
    marginPct: revenue > 0 ? round((profit / revenue) * 100) : 0,
  };
}

function round(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
