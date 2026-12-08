---
paths: ['tests/**/*.ts', 'src/lib/**/*.ts']
---

# Testing

- Unit tests (Vitest) in `tests/unit/` cover `src/lib/` and the remark plugins. No DOM; feed small objects, never the whole content folder unless the test is about content.
- E2E tests (Playwright + axe) in `tests/e2e/` run against the built site served by `scripts/serve-dist.mjs`. Query by role and accessible name first, then label and text; `data-*` hooks only for elements without semantics.
- Assert presence before acting. No `if (el)` around assertions.
- Mock only the boundary: Formspree with `page.route`, the clock, the colour scheme with `emulateMedia`. Never mock our own modules.
- Cover the unhappy path for every happy path: empty search, failed send, missing gist, blocked storage.
- Never start an ad-hoc server on the e2e port (4400); Playwright starts its own and does not reuse one.
