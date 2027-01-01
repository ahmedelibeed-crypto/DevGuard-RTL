# Local benchmark

The 68 labeled fixtures in tests/cases.json specify expected rule codes before matching them against actual results. Each detection is matched by rule code within a fixture (not by exact source position). This is a maintainer-authored synthetic regression set, not independent validation or a representative estimate of internet code. Three explicitly labeled dynamic/CSS-in-JS cases posit a missed direction-sensitive behavior; the code alone cannot prove its runtime effect. One intentional map position is a known false positive.

Observed results: 38 matched findings, 1 excess finding, 3 missed expected findings, 27 cases with neither expected nor actual findings. Precision = 38/39 = 97.44%; recall = 38/41 = 92.68%. Exact rule lists match on 64/68 cases. The benchmark intentionally asserts the known mismatches so they remain visible, rather than excluding them:
- Unannotated intentional map pin: false-positive RTL101.
- CSS custom property alignment and JSX runtime alignment: two missed expected RTL102.
- CSS-in-JS tagged template: missed expected RTL101.

All 68 single-file results also matched the bundled browser engine's complete report objects under a VM test. Real Chromium testing separately verified JSX result parity with Node, an unsafe HTML/JS input (no execution/no request), review/download/import, re-scan, responsive layouts and LTR/RTL. Multi-file CLI tests cover named import, relative paths, exclusion, rules config, invalid UTF-8 and missing path.

Reproduce: `npm ci --ignore-scripts && npm run build && npm test`; for the real Chromium browser checks run `python browser_test.py` after installing Playwright and Chromium.

The separately opt-in RTL104 rule has 10 additional fixtures, all passing expected code lists and VM browser parity; it is not included in the original precision/recall calculation.
