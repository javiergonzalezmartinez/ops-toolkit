# ops-toolkit

Small, readable formulas for shop-floor numbers: **hourly cost** and **OEE**.
Plain Python, no dependencies. Each function is a one-line formula you can check by hand.

Pequeñas fórmulas legibles para números de planta: **coste hora** y **OEE**. Python sin dependencias.

**Calculadora en el navegador / Browser calculator:** <https://javiergonzalezmartinez.github.io/ops-toolkit/>

[![Portada de ops-toolkit: en qué se va un turno, minuto a minuto](docs/calculadora.png)](https://javiergonzalezmartinez.github.io/ops-toolkit/)

> The numbers in the examples are illustrative inputs, not results from any real company.
> Los números de los ejemplos son datos de ejemplo, no resultados de ninguna empresa real.

## What's inside / Qué hay

| File | What it does |
|---|---|
| `ops_toolkit.py` | Formulas + a small command line |
| `test_ops_toolkit.py` | Tests that check the formulas against hand calculations |
| `oee_shifts_example.csv` | Example shift log (3 made-up shifts) |
| `docs/formulas.md` | Every formula with a worked example you can check by hand |
| `docs/index.html` | Home page (ES/EN): OEE minute by minute, hourly cost, search by problem and routes. Same formulas. Generated: edit `kit/home.*` instead |
| `docs/planta.html` | Your plant in the calculators (ES/EN): load a production log once in [line-sim](https://javiergonzalezmartinez.github.io/line-sim/plant3d.html#historico) and several open filled in. Generated: edit `kit/plant*` instead |
| `docs/planta.html` | Your plant in the calculators (ES/EN): load a production log once in [line-sim](https://javiergonzalezmartinez.github.io/line-sim/plant3d.html#historico) and several open filled in. Generated: edit `kit/plant*` instead |
| `docs/pack/` | 91 standalone calculator pages (one per tool) plus the index, served with the site. Generated: edit `kit/` instead |
| `kit/` | Source of the pages: formulas, catalogue, shared look and behaviour, and `build.py` ([how it works](kit/README.md)) |
| `test_pack.py` | Checks the pack: index lists every page, links resolve, no external requests, formulas untouched by the build |
| `.github/workflows/ci.yml` | Tests on Python 3.9 and 3.12, plus a CLI smoke test |

## Hourly cost / Coste hora

```
productive hours / month = hours per week x 52 / 12 x productive share x people
hourly cost              = monthly costs / productive hours per month
minimum rate             = hourly cost x (1 + margin)
person or machine cost   = annual cost / useful hours per year
cost per piece           = (person + machine hourly cost) / 60 x cycle time (min)
```

```
python3 ops_toolkit.py cost --monthly-costs 14000 --productive-share 0.65 --rate 110
```

With those example inputs: 112.67 productive hours/month, 124.26 EUR/h break-even, 142.90 EUR/h with a 15% margin, and a rate of 110 is below cost.

Your productive share is yours to measure. Meetings, breaks, admin and travel are not billable time.

## OEE

```
planned production time = shift time - planned stops
run time                = planned production time - unplanned stops
availability            = run time / planned production time
performance             = total pieces / (run time x ideal rate per minute)
quality                 = good pieces / total pieces
OEE                     = availability x performance x quality
```

```
python3 ops_toolkit.py oee oee_shifts_example.csv
```

It prints each shift and the unplanned minutes lost by reason, largest first.

Use a measured ideal rate (time a good cycle with a stopwatch), not the catalogue figure. OEE measures the process, not the operator.

## Calculator page

`docs/index.html` is a single static file with no dependencies, built by `python3 kit/build.py` from `kit/home.html`, `kit/home.css` and `kit/home.js`. Open it in a browser, or serve the `docs/` folder with GitHub Pages.

## 91 manufacturing calculators / 91 calculadoras de fabricación

**Índice / Index:** <https://javiergonzalezmartinez.github.io/ops-toolkit/pack/00_Indice.html>

One self-contained HTML page per tool: no dependencies, no network, bilingual (ES/EN). Move a slider and the chart answers. Save named cases and compare them, send a link that carries the data, apply a client's name, colour and logo, present full screen, embed it, or export a 16:9 PNG, an SVG, a CSV or the case file. Each page carries its own CSS and JavaScript, and a Content-Security-Policy blocks every external request.

- **Strategy and capability:** SIRI, capacity, use cases, business case, Industry 5.0.
- **Operations:** OEE and losses, VSM, capacity, KPIs, PFMEA, SPC/MSA, criticality, competences.
- **Digital:** requirements traceability, MES RFP, OT cyber security.
- **Planning:** planning and scheduling, resilience.
- **AI, energy, regulation:** AI governance, energy and CO2, circularity, GxP/CSA, ALCOA, regulatory watch.
- **Change:** roadmap, RAID, change, TCO.
- **63 extra tools:** DOE (2^k, fractional, blocking, steepest ascent), reliability (Weibull, MTBF, series/parallel), queueing (Little, M/M/c, Kingman), inventory (safety stock, ABC/XYZ, EOQ, EPQ, newsvendor, kanban), quality (acceptance sampling, Cp/Cpk, control charts, Gage R&R, FMEA/RPN), statistics (ANOVA, Kruskal-Wallis, Friedman, chi-square, Mann-Whitney, Wilcoxon, regression, tolerance intervals), takt and line balancing, SMED, tolerance stacks, break-even, EPEI.

Every page reproduces a worked example from a public source and says which one on the page, so you can check the numbers by hand. The example data is illustrative, not from any real plant.

The Excel, Word and PowerPoint consulting pack (44 assets) stays private: it is the commercial version of this work. What is published here is the calculator layer.

## Run the tests

```
python3 -c "import test_ops_toolkit as t; [getattr(t, n)() for n in dir(t) if n.startswith('test_')]"
```

(or `pytest` if you have it). See [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Author

Javier González Martínez - industrial operations and Industry 4.0 [portfolio](https://javiergonzalezmartinez.github.io/javiergonzalezmartinez/)
