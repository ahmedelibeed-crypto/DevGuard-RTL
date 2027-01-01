# Maintenance

DevGuard RTL is at version 0.3.1. External adoption is not yet documented.

- Triage incoming reports weekly. Prioritize issues preventing use and confirmed regressions.
- Classify findings as confirmed, intentional, false positive or requiring design review.
- Add regression cases before fixing repeated issues.
- Run tests on every push and pull request, and weekly using GitHub Actions.
- Review dependency updates and run tests before merging them.
- Release only when meaningful changes pass checks. Document changed behavior and known limitations.
- Track actual usage only with permission. Do not count automated checks or examples as external users.

## Roadmap

- Pilot with consenting projects and record confirmed, sanitized findings.
- Improve imported and dynamic style coverage.
- Extend mobile measurement to trusted dynamic pages.
- Translate dashboard and rule explanations into English.
- Document integration patterns and publish stable releases.

## Pilot log

| Date | Project | Files scanned | Confirmed findings | False positives | Public evidence |
| --- | --- | --- | --- | --- | --- |
