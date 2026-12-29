# Changelog

All notable changes to this project are documented here. This project adheres to
[Semantic Versioning](https://semver.org/).

## [0.1.0] — 2026-12-29

First release. The industry-independent costing and margin engine.

### Added
- **Unit conversion** (`units.js`) across mass, volume, count and time, with
  trade-specific units (troy ounce, pennyweight, carat) and alias handling.
  Cross-dimension conversion is refused rather than guessed.
- **Bill-of-materials costing** (`costing.js`) that converts purchase units to
  usage units and surfaces missing materials instead of costing them at zero.
- **Margin analysis** (`margin.js`): margin vs. markup kept distinct, target
  price, price-from-markup, and break-even.
- **Health bands** (`health.js`), configurable per trade.
- **Sales rollups** (`sales.js`): revenue, cost, profit, volume-weighted blended
  margin, grouping, and time-series summaries.
- **Formatting helpers** (`format.js`).
- Synthetic example data and a runnable demo for restaurant, retail and jewellery
  (`examples/`).
- 26 tests on Node's built-in runner, zero dependencies.
