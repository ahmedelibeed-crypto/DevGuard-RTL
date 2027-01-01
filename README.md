<p align="center"><img src="assets/logo.png" width="144" alt="DevGuard RTL shield logo"></p>

# DevGuard RTL

Static review of direction-sensitive layouts for Arabic, Persian, Hebrew, Urdu and multilingual web applications.

**0.5.0 development preview (not released)** · [العربية](README.ar.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

The [published v0.4.0 demo](https://devguard-rtl-demo.ahmed-elobaid.chatgpt.site) is unchanged. This feature branch adds a live scanner and is intended for maintainer review.

## Quick start

Install Node.js 22.12+ and Git. From a checkout of this preview:

```sh
npm ci --ignore-scripts
node cli.cjs examples/before.html --format text
node cli.cjs path/to/project --strict
```

To install a local executable, create and install the tarball (not published to npm):

```sh
npm pack
npm install -g ./devguard-rtl-0.5.0.tgz
devguard-rtl path/to/project --strict --format text
```

The CLI handles HTML/HTM, CSS, JS/JSX and TS/TSX in one report. For example, a real result from the legacy fixture is:

```text
before.html:1:46 RTL101 warning margin-left is physical — Review margin-inline-start or its opposite inline side
```

JSON is the default format and contains `version`, `scanned`, `issues` and `errors`. Each finding has relative file, 1-based line and column, rule, severity, confidence, reason, message, suggested review and exception. Source columns for entity-encoded inline CSS may be approximate. Old Python and React entrypoints remain wrappers around the shared engine; install Node dependencies first.

- `--tailwind`: opt in to low-confidence static directional utility token review (RTL104).
- `--strict`: exit 1 on any review finding; parse diagnostics or I/O errors always exit 2.
- `--format json|text`: choose report format.
- `--exclude path`: repeatable literal root-relative file/directory prefixes (not globs); common dependency/build folders and symlinks are skipped.
- `--config rules.json`: settings file containing e.g. `{"disabledRules":["RTL103"]}`. Document any disabled rule.
- Exit 0 = scan completed (without strict, findings can remain); 1 = strict review findings; 2 = invalid arguments, missing/no supported files, bad encoding, oversized files, I/O or parse errors.
- UTF-8 only, 2 MB per source file.

## Browser review

```sh
npm run build
python -m http.server 8000
```

Open http://localhost:8000/dashboard.html. Select **Live Scan**, choose HTML, CSS or JSX/TSX and paste up to 100,000 characters. It scans locally after a short delay, with clickable explanations, code lines, copyable suggestions and JSON download. Enable the optional Tailwind utility checkbox if your project uses those classes. It does not execute, fetch or persist pasted code. Import reports into Overview for manual review states and local persistence. Imports support old v0.4.0 reports and mobile measurements (limit 3 MB). Reports may contain sensitive paths/messages; review before sharing. Use HTTP for the comparison fixture counts; opening the dashboard as a file still supports basic Live Scan when the bundled assets are present.

The practical comparison includes an Arabic student dashboard with eight physical-property findings in RTL before and zero after. LTR compares the same visual content; the deliberately LTR Arabic document itself adds one RTL001 finding to each side. The original three/zero fixture remains separate.

## Rules and exceptions

| Rule | Review | Exception |
| --- | --- | --- |
| RTL001 | Missing/mismatched direction in an explicitly RTL-language element | An intentional document override or explicit nested LTR island |
| RTL101 | Physical positioning, padding, margins, border variants, corners and scroll spacing | Fixed map/chart coordinates, media controls or intentionally physical decoration |
| RTL102 | Physical text-align, float, clear | Intentionally physical alignment or explicit LTR region |
| RTL103 | Some unequal physical shorthand values | Symmetric or intentionally physical spacing |
| RTL104 | Opt-in static Tailwind-style directional utility tokens | Custom naming, fixed physical positioning, LTR islands |
| PARSE | Static parser diagnostic | Incomplete or unsupported syntax; fix or review input |

For intentional CSS declarations, use a preceding comment stating the reason, for example:

```css
.map-pin {
  /* devguard-ignore physical coordinate, should never mirror */
  left: 20px;
}
```

Get developer review before fixing anything. The scanner uses PostCSS, parse5 and the TypeScript AST. It scans direct inline styles, typed CSSProperties, simple same-file top-level const objects/spreads/literal values, and CLI-only named local imports of exported const style objects. It does not execute code, solve arbitrary dynamic data flow or resolve CSS cascades, aliases, package imports, CSS-in-JS tagged templates, or every JSX scope/override. Explicit LTR islands are exempt from styling findings; do not rely on this to validate their semantics. The browser cannot resolve project imports because it receives only one file. No guaranteed accessibility or layout correctness is claimed. See [benchmark](docs/BENCHMARK.md) and [roadmap](docs/ROADMAP.md).

## Continuous integration (after branch is available)

Use a reviewed exact commit SHA from DevGuard for both placeholders; the reusable workflow installs the scanner separately and checks the caller's project.

```yaml
name: RTL review
on: [push, pull_request]
jobs:
  review:
    uses: ahmedelibeed-crypto/DevGuard-RTL/.github/workflows/scan.yml@REVIEWED_SHA
    with:
      scanner-ref: REVIEWED_SHA
      path: src
      strict: true
      config: .devguard.json
```

Remove `config` if no settings file exists. Strict mode fails CI on any enabled finding. Hosted CI on Linux, Windows and macOS is configured but not verified in this local preview.

## Optional mobile overflow and testing

Only use trusted local HTML. The mobile scanner disables scripts and external requests, measuring document overflow at 360 and 390 pixels. It cannot render runtime React.

```sh
npm run build
npm test
python -m unittest -v
python -m pip install playwright
python -m playwright install chromium
python mobile.py examples/after.html
python dashboard_test.py
python browser_test.py
```

Set CHROMIUM_PATH if using a compatible installed Chromium. Mobile tests are optional for users of the reusable static CLI.

## Adoption and support

See [pilot protocol](docs/PILOT.md) and [maintenance](MANAGEMENT.md). [Private testing policy](docs/SELF_TEST.md). No external adoption is claimed. Share minimal sanitized reproductions in [Issues](https://github.com/ahmedelibeed-crypto/DevGuard-RTL/issues). Do not share project secrets. [Apache-2.0](LICENSE).
