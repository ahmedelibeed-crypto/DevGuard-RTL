# Pilot protocol / تجربة خارجية

Goal: invite 3–5 real developers who consent to participate, independently of the maintainer. This is an internal goal, not a grant requirement. No incentives for stars, fabricated feedback, or public disclosure of private code.

1. Obtain consent to run DevGuard on a permitted project. Record anonymized project ID, platform, version, scope, and whether the pilot is a maintainer self-test or independent.
2. Run `devguard-rtl <path> --format json` locally; record wall time, files scanned, tool errors and rule counts. Retain sanitized findings only with permission.
3. Ask developer to classify each finding as confirmed, intentional/false positive, ambiguous, or duplicate. Record any known missed issues discovered by manual inspection.
4. Invite them to accept or reject suggested logical-property fixes. Record only accepted changes and voluntary comments; never change code automatically.
5. Report aggregate counts and limitations, separating internal fixtures/self-tests and independent use.

| Pilot ID | Consent confirmed | Scope | Version/OS | Files | Seconds | Confirmed | False positive | Ambiguous | Missed | Accepted fixes |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| *No external pilot completed at delivery.* | | | | | | | | | | |

No personal data or private source should be uploaded or published. Participants can withdraw their feedback.
