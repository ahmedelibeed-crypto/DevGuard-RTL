# Roadmap based on observed issues

- RTL104 handles simple literal utility strings as opt-in; future work: conditional class construction, class composition helpers, variants, Tailwind version compatibility and intent review.

- Unannotated intentional map positioning: benchmark reports RTL101 for a physically anchored map pin. Investigate better scoped, explainable exclusions.
- Runtime alignment: benchmark misses CSS custom-property and JSX runtime alignment; explore static constant propagation without execution.
- CSS-in-JS tagged templates: benchmark misses a styled-components-style template. Implement syntax-aware parsing and regression tests only after clear scope.
- Imported styles: only simple named local imports resolve; investigate shadowing, path aliases, re-exports and safe data-flow.
- Inline CSS positions after entities are approximate: add decoded-to-source offset mapping.
- Browser bundle is relatively large (bundled TypeScript compiler): measure startup and consider lazy-loading the TS parser.
- Verify reusable workflow and cross-platform matrix on GitHub after authentication; run independent pilots only with consent.
