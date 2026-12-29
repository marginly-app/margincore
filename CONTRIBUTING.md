# Contributing

Thanks for your interest. This project aims to stay small, correct, and
dependency-free.

## Ground rules

- **No runtime dependencies.** The whole point is that it runs anywhere with
  nothing to install. Dev-only tooling is fine to discuss, but the library in
  `src/` must stay dependency-free.
- **Everything is tested.** Add or update tests in `test/` for any behaviour
  change. Run `npm test` (Node's built-in runner — no framework needed).
- **Correctness over cleverness**, especially in `units.js` and `costing.js`.
  A wrong conversion is worse than a missing feature, because it looks right.

## Development

```bash
npm test        # run the suite
npm run demo    # see the three-industry example
```

No build step. Source is plain ES modules in `src/`.

## Adding a unit

Add it to `UNITS` in `src/units.js` with its dimension and its factor to that
dimension's base (gram / millilitre / each / hour), add any spelling variants to
`ALIASES`, and add a conversion test with a value you can verify by hand.

## Scope

In scope: costing, margins, pricing math, unit conversion, sales rollups —
things any small business needs. Out of scope: storage, auth, hosting, UI, and
anything industry-specific that doesn't generalise. Those belong in an
application built *on top of* this library, not in it.

## Reporting issues

A failing conversion or a wrong number? Please include the inputs and the
expected result so it can go straight into the test suite.
