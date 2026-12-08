# Blog revamp on Astro, light/dark theme, willmendesneto.dev

- Status: in progress
- Ticket: n/a (owner request)
- Date: 2026-12-08

## Context

The site ran Gatsby 5 with a 2021 light-only design, a dead Universal Analytics id, CircleCI on
Node 16, a manual deploy and no tests. innovacode.io was rebuilt on Astro 7 + Tailwind 4 with the
"Terminal Noir" identity and full quality gates. The owner wants both sites to look related.

## Goal

The site runs on Astro 7 + Tailwind 4 with the Terminal Noir identity and a light/dark theme, keeps every
post, URL and feature, keeps the home as the personal page, adds search, loads analytics only after
consent, passes the innovacode.io gates, deploys from GitHub Actions and is served at
https://willmendesneto.dev.

## Non-goals

- A Portuguese UI or i18n routing. The two pt-br posts stay as content.
- Editing post content, comments, newsletter, full-text search, a CMS.
- Changes to innovacode.io or a shared package between the two repos.

## Acceptance criteria

1. Every URL the Gatsby site served returns 200, including both `redirect_from` pages.
2. Every `status: active` entry publishes at its `path`, wherever its folder is; drafts do not.
3. Post pages keep images (responsive), gists, code highlighting, reading time, external links in a new tab, share links and older/newer links.
4. The home shows the full about-me content from the old home, the 6 latest posts, talks, workshops and a contact link.
5. `/posts/` lists every active post newest first, grouped by year; `/talks/`, `/workshops/` and `/contact/` exist.
6. Search on the home and `/posts/` finds posts by title, description or tags, ignoring case and accents, and works without JavaScript.
7. The theme follows the system, the toggle saves the choice, the page does not flash, and axe passes in both themes.
8. No analytics or tracking request is sent before consent; GA4 loads only with an id and after "Accept". The home sends no off-origin request at all.
9. The CSP blocks inline code and no page triggers a violation.
10. Canonical, Open Graph, JSON-LD, the feed and the sitemap use `https://willmendesneto.dev`.
11. The old service worker on the github.io origin clears its caches and unregisters itself during the transition period before the custom domain.
12. CI runs every gate on pull requests; only `main` deploys, after the gates.

## Test plan

| Criterion | Test type | Where                                                                                    |
| --------- | --------- | ---------------------------------------------------------------------------------------- |
| 1, 2      | unit, e2e | `tests/unit/content.test.ts`, `tests/e2e/urls.spec.ts`                                   |
| 3         | unit, e2e | `tests/unit/remark.test.ts`, `tests/unit/gist.test.ts`, `tests/e2e/post-content.spec.ts` |
| 4, 5      | e2e       | `tests/e2e/home.spec.ts`, `tests/e2e/pages.spec.ts`                                      |
| 6         | unit, e2e | `tests/unit/search.test.ts`, `tests/e2e/search.spec.ts`                                  |
| 7         | unit, e2e | `tests/unit/theme.test.ts`, `tests/e2e/theme.spec.ts`                                    |
| 8         | unit, e2e | `tests/unit/consent.test.ts`, `tests/e2e/perf.spec.ts`                                   |
| 9         | unit, e2e | `tests/unit/csp.test.ts`, `tests/e2e/csp.spec.ts`                                        |
| 10        | unit, e2e | `tests/unit/site.test.ts`, `tests/unit/structured-data.test.ts`, `tests/e2e/seo.spec.ts` |
| 11        | e2e       | `tests/e2e/seo.spec.ts`                                                                  |
| 12        | manual    | the CI run on the pull request                                                           |

## Docs impact

AGENTS.md (commands), `docs/README.md` router (new rows), ARCHITECTURE, DEVELOPMENT-STANDARDS,
TESTING-GUIDE, TROUBLESHOOTING, `features/SITE.md`, new CONTENT-PIPELINE, THEME, SEO-ANALYTICS, DOMAIN,
ADRs 0001 to 0007.

## Integrations

| Service      | Change                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------- |
| Formspree    | Same form id; the form now posts with `fetch` and a timeout.                                |
| GitHub Pages | Source changes to GitHub Actions; custom domain added.                                      |
| Google       | Universal Analytics removed; GA4 after consent; Search Console property for the new domain. |
| GitHub Gists | Fetched once into a committed cache, never during the build.                                |
