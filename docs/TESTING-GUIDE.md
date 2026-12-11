<!-- docs-synced-at: 0ad81af35b0c -->

# Testing guide

**When to read:** before adding or changing tests, or when a gate fails and you need to know what it checks.

## Runners and commands

| Level       | Runner                              | Command            | Where tests live    |
| ----------- | ----------------------------------- | ------------------ | ------------------- |
| Unit        | Vitest                              | `npm test`         | `tests/unit/`       |
| End to end  | Playwright + `@axe-core/playwright` | `npm run test:e2e` | `tests/e2e/`        |
| Performance | Lighthouse CI                       | `npm run lhci`     | `lighthouserc.json` |

Install the browsers once: `npx playwright install chromium webkit`.

## What to test

- Unit: everything in `src/lib/` (paths, posts, search, theme, CSP, feed, share, contact, consent, JSON-LD, gist, remark and rehype plugins). Small inputs, no DOM.
- Content: `tests/unit/content.test.ts` parses every `index.md` against the schema rules and checks the URL fixture.
- E2E: pages, URL parity, post content (images, gists, code, external links), search, contact, theme, SEO, CSP, perf budgets, and axe in both themes.
- Unhappy paths: missing gist, Formspree error and network failure, search index failure, no search results, blocked `localStorage` (unit tests).

## Fixtures and mocks

- `tests/fixtures/urls.json`: every URL the Gatsby site served. A post URL must never disappear from it.
- Formspree is mocked with `page.route`; nothing in the suite calls the network.
- The colour scheme comes from `page.emulateMedia`.

## Playwright setup

`playwright.config.ts` builds the site and serves `dist/` with `scripts/serve-dist.mjs` on port 4400
(`E2E_PORT` overrides it). It never reuses a running server. Projects: `chromium-desktop`,
`mobile-chrome` and `webkit`; the URL parity spec runs on `chromium-desktop` only.

<!-- pack:testing -->

### Rules that apply to every test

- A test must fail when the behaviour it covers is broken. Never wrap assertions in `if`; assert presence first, then act.
- Arrange, act, assert, in that order, with a blank line between them. One behaviour per test; name it after the behaviour.
- Mock only at the boundary (HTTP, time, environment). Do not mock our own modules.
- Pin the clock when dates matter.
- Keep fixtures small and local to the test file unless three or more files share them.

<!-- /pack:testing -->

## Budgets

| Budget                             | Where                          | Value                                        |
| ---------------------------------- | ------------------------------ | -------------------------------------------- |
| JavaScript on the home page        | `tests/e2e/perf.spec.ts`, LHCI | under 30 KB                                  |
| JavaScript on the 404 page         | `tests/e2e/perf.spec.ts`       | under 30 KB                                  |
| Layout shift (home and 404)        | `perf.spec.ts`, LHCI           | 0.02 or less                                 |
| Off-origin requests before consent | `perf.spec.ts`                 | none                                         |
| Lighthouse categories              | `lighthouserc.json`            | perf 0.9, a11y 1, best practices 0.95, SEO 1 |
| LCP and page weight                | `lighthouserc.json`            | 2 s, 250 KB                                  |

Lighthouse runs on `/`, `/posts/` and one post with images and code. Never loosen a budget without a
note in the PR and an ADR update.

## Coverage and CI

`.github/workflows/ci.yml` runs every gate on each pull request. `deploy.yml` runs the same workflow
before publishing `main`. Failed runs upload the Playwright and Lighthouse reports.

## Flaky or slow tests

None known. The full e2e suite runs in about 20 seconds on a laptop.

## Related documentation

- [DEVELOPMENT-STANDARDS.md](DEVELOPMENT-STANDARDS.md)
- [CODE-REVIEW-STANDARDS.md](CODE-REVIEW-STANDARDS.md)
