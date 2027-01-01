<p align="center"><img src="assets/logo.png" width="144" alt="DevGuard RTL shield logo"></p>

# DevGuard RTL

An open-source toolkit for finding common right-to-left layout issues in web interfaces, including Arabic, Persian, Hebrew and Urdu.

[![RTL checks](https://github.com/ahmedelibeed-crypto/DevGuard-RTL/actions/workflows/check.yml/badge.svg)](https://github.com/ahmedelibeed-crypto/DevGuard-RTL/actions/workflows/check.yml) [![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)

**Version 0.3.1** · [Arabic documentation](README.ar.md) · [Contributing](CONTRIBUTING.md)

## What it does

- Static HTML and CSS checks for document direction, physical positioning and text alignment.
- TypeScript AST-based checks for React JSX/TSX inline styles and typed CSSProperties.
- Chromium-based horizontal overflow measurements at 360 and 390 pixels for trusted local static HTML.
- An Arabic review dashboard with search, filters, manual review states, JSON import/export and local storage.

## Quick start

Clone the repository and run the commands from its root. Python 3.10+ and Node.js 20+ are recommended.

```sh
python -m unittest -v
python guard.py examples/before.html
python guard.py examples/after.html --strict
npm ci --ignore-scripts
node --test react.test.cjs
node react.cjs examples
```

The before and React examples intentionally produce three findings. Both scanners return JSON. Strict mode exits 1 if findings exist. No supported files exits 2.

### Scan your project

```sh
python guard.py path/to/project > web.json
node react.cjs path/to/project > react.json
```

### Mobile overflow checks

```sh
python -m pip install playwright
python -m playwright install chromium
python mobile.py examples/mobile.html
python mobile.py examples/after.html
python dashboard_test.py
```

The mobile fixture intentionally overflows by 20 pixels at width 360. The command exits 1 when overflow is present. Set CHROMIUM_PATH to use an existing compatible browser. Use only trusted local HTML; scripts and external requests are disabled during measurement.

### Review findings

Open or download `dashboard.html` and open it in a browser. Import JSON reports from the scanners or try `examples/web.json` and `examples/phone.json`. Review states are manual, stored in the browser when available, and can be exported. The dashboard does not run the scanners or modify source files. Reports may include private paths; review before sharing them.

## Rules

| Rule | Description |
| --- | --- |
| RTL001 | Review document direction for RTL languages |
| RTL101 | Review physical left/right CSS properties |
| RTL102 | Review physical text alignment |
| PARSE | JavaScript/TypeScript syntax diagnostic |
| MOBILE | Horizontal document overflow |

## Limitations

Findings are review suggestions. Physical properties may be intentional. Static analysis is approximate, does not resolve dynamic styles, and may miss issues. The mobile check does not execute React applications. The dashboard records review states and does not measure accessibility or an overall quality score.

## Maintenance

GitHub Actions is configured to run checks on pushes, pull requests, manual dispatch, and Mondays at 07:00 UTC. See [maintenance](MANAGEMENT.md) for triage and release practices. The project is early-stage and external adoption is not yet documented.

## License

[Apache License 2.0](LICENSE).
