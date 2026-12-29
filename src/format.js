// format.js — small display helpers. Presentation only; no business logic.

/** Currency, two decimals. `money(5.1)` → "$5.10". Symbol is configurable. */
export function money(n, symbol = "$") {
  const v = Number(n);
  return `${v < 0 ? "-" : ""}${symbol}${Math.abs(v).toFixed(2)}`;
}

/** Compact currency for dashboards. `compact(1240)` → "$1.2k". */
export function compact(n, symbol = "$") {
  const v = Number(n);
  const abs = Math.abs(v);
  const sign = v < 0 ? "-" : "";
  if (abs >= 1_000_000) return `${sign}${symbol}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${symbol}${(abs / 1_000).toFixed(1)}k`;
  return `${sign}${symbol}${abs.toFixed(0)}`;
}

/** Percentage, one decimal. `percent(72.5)` → "72.5%". */
export function percent(n, decimals = 1) {
  return `${Number(n).toFixed(decimals)}%`;
}
