# 0005. Use the innovacode.io quality gates and an Actions deploy

- Status: accepted
- Date: 2026-12-08
- Deciders: site owner

## Context

The old site had no tests, built on CircleCI with Node 16, and deployed by hand with `gh-pages`. A full redesign needs proof that no URL and no post feature was lost.

## Decision

Run lint, format check, typecheck, Vitest, the build, Playwright (Chromium desktop, mobile Chrome, WebKit, with axe) and Lighthouse CI on every pull request (`.github/workflows/ci.yml`). `deploy.yml` runs the same gates, then publishes `main` with `actions/deploy-pages`. `npm run verify` runs the same order locally. Budgets: under 30 KB of JavaScript, CLS 0.02, LCP 2 s, 250 KB per page, Lighthouse accessibility and SEO 1.

## Alternatives considered

| Option         | Why not                                                      |
| -------------- | ------------------------------------------------------------ |
| Keep CircleCI  | A second CI system, and Pages deploys from Actions natively. |
| Fewer browsers | WebKit catches Safari issues the owner's readers hit.        |

## Consequences

- A change can only reach the live site through a green CI run.
- The CI run takes several minutes because of three browsers and three Lighthouse runs per page.

## Revisit when

CI time passes 15 minutes, or a budget needs loosening (record the measured value here).
