# v0.5.0 local handoff — review required

## Baseline and delivery

Cloned actual GitHub `main` and verified that `v0.4.0` points to the same commit:
`926c4cf4da62c6e2dcc0eee4ab9bb985ca6aaf9e`. Changes are on local `feature/v0.5.0`, retaining Git history. No tag, release, npm publish, hosted demo deployment, merge or OSS program submission was made. GitHub CLI had no authenticated host and a Git push dry run could not obtain credentials. The handoff archive includes a Git bundle for restoring the branch.

## Verified local changes

- One static engine (PostCSS, parse5, TypeScript AST) behind the unified CLI, old entrypoints and bundled Live Scan. Reports include rule, severity, confidence, source location, reason, suggestion and exception.
- Local live scan, review and JSON download/import; inert malicious HTML/JS; optional Tailwind static class review.
- Practical before/after comparison: 8 → 0 RTL; 9 → 1 LTR including intentional Arabic document direction override. Legacy fixture still 3 → 0.
- Local Chromium screenshot evidence at widths 360, 390 and 1280, both directions; real browser recording of new TSX input, findings, explanation and corrected re-scan.
- Local npm tarball installation and execution; name registry lookup returned 404 at time of check, not a reservation or proof of future availability. Package remains private.

## Checks observed on Linux

| Check | Result |
|---|---|
| npm ci --ignore-scripts and npm run build | Passed |
| node --test via npm test | 88/88 |
| Python unittest legacy | 9/9 |
| Original dashboard Chromium test | Passed |
| Extended real Chromium tests | Passed |
| Legacy sample | 3 before, 0 after |
| Practical RTL sample | 8 before, 0 after |
| Dashboard strict source scan | 0 findings |
| Mobile after example | 0 px at 360 and 390 |
| Mobile overflow regression | 20 px at 360, 0 at 390 |
| npm pack and install from local tarball | Passed; clean scan exit 0 and flagged strict scan exit 1 |
| Hosted GitHub Actions and Windows/macOS actual runs | Configured, unverified |

The environment's original Chromium binary was missing and the Playwright download returned HTTP 403; a temporary compatible Chromium npm distribution enabled real browser tests without adding it to project dependencies.

## Accuracy and pilot

68 benchmark cases: TP 38, FP 1, FN 3, TN 27; precision 97.44%, recall 92.68% on these curated cases only, 64/68 exact code lists. 10 separate opt-in Tailwind tests pass with browser-bundle parity. See BENCHMARK.md. Private project-specific test details are retained outside this public repository. No independent validation, actual accepted fix or external user claim. See SELF_TEST.md and PILOT.md.

## Dependabot review

Fetched actual PR refs #1 and #2. PR #1 changes checkout@v4 to checkout@v7. Kept v4 because hosted runner compatibility has not been tested. PR #2 proposes TypeScript 7.1.2; a separate install showed createSourceFile, forEachChild and isJsxElement were undefined. Kept and pinned 5.9.3 for AST compatibility. No PRs were merged or closed.

## Remaining limitations

No runtime CSS cascade, complete data-flow analysis, arbitrary project import resolution, dynamic class composition, CSS-in-JS tagged templates or automated code modification. Browser single-file scanning cannot resolve imports across files. Findings need developer judgment, source columns after HTML entity decoding may be approximate, and the browser bundle is relatively large. Actual external developer pilot, cross-platform hosted CI, PR push and maintainer release approval remain outstanding.

## Production dependency check
A final `npm audit --omit=dev` exposed a high-severity advisory in parse5 7.3.0 (GHSA-wp8c-jm64-5g84). Upgraded to parse5 8.1.1, raised the package's Node requirement to 22.12+ for CommonJS loading of ESM, rebuilt the bundle and reran tests. The subsequent production-dependency audit returned 0 known vulnerabilities at the time of check; this is not a security audit of the scanner. Local Node version was 24.24.0.
