# Changelog

## 0.5.0 - 2027-01-02

- New page `docs/planta.html`: a plant taken from a production log in line-sim arrives in the link and fills in up to five calculators (capacity, value stream, Kingman, M/M/c and, with four products, EPEI). Tests check by hand that they all give the same load.

## 0.5.0 - 2027-01-02

- New page `docs/planta.html`: a plant taken from a production log in line-sim arrives in the link and fills in up to five calculators (capacity, value stream, Kingman, M/M/c and, with four products, EPEI). Tests check by hand that capacity and value stream give the same load as the page.

## 0.4.0 - 2026-12-31

- New home page with the look of the tools: a shift drawn minute by minute from your OEE data, hourly cost against your rate, nine shop-floor problems with the tools that answer them, search, routes and families. Same formulas and same example data as before.
- The index opens filtered from a link: `#q=words`, `#f=family`, `#r=route`.

## 0.3.0 - 2026-12-31

- The 91 pages share one kit (`kit/`): live chart first, sliders beside it, key figures, and a signature visual per tool (value stream, capacity pipe, risk board, skills circles, reliability blocks...). The formulas are unchanged and tests check it.
- Reusable: named cases with side-by-side comparison, a link that carries the data, client brand (name, colour, logo) across the kit, paste from Excel, rows that can be added in the A-H tables, embed and present modes.
- Export: 16:9 PNG for slides, SVG that PowerPoint converts to shapes, CSV, case file. Old A-H JSON exports still open.
- Index with real miniatures, search by problem, families and routes.
- Charts adapt to phones and read out values on hover or touch.

## 0.2.0 - 2026-12-30

- The 91-page manufacturing calculator pack is published under `docs/pack/`, served with the site: one self-contained, bilingual page per tool.
- `test_pack.py` guards the pack: every page listed in the index, every link resolving, no external requests.

## 0.1.0 - unreleased

- Hourly cost: company, person and machine, cost per piece, rate verdict.
- OEE from a shift log (CSV), with a Pareto of unplanned minutes lost by reason.
- Tests checked against hand calculations.
