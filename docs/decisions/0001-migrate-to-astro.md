# 0001. Migrate the site from Gatsby to Astro

- Status: accepted
- Date: 2026-12-08
- Deciders: site owner

## Context

The site ran Gatsby 5 with styled-components, React on every page, a Universal Analytics id that no longer collects data, CircleCI on Node 16 and a manual `gh-pages` deploy. There were no tests. innovacode.io, the owner's company site, was rebuilt on Astro 7 + Tailwind 4 with full quality gates, and the two sites should share a design direction and tooling.

## Decision

Rebuild the site on Astro 7 (static output) with Tailwind CSS 4 and TypeScript strict. Posts stay in `content/posts/<slug>/index.md` with the same frontmatter and URLs, read by a content collection (glob loader). Pages ship no framework runtime; small TypeScript modules add the toggle, search and form.

## Alternatives considered

| Option                  | Why not                                                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Keep Gatsby and restyle | Keeps React and GraphQL on a content site that needs neither; no shared tooling with innovacode.io.                      |
| Next.js static export   | Ships a React runtime for static pages; heavier than needed.                                                             |
| Eleventy                | Fine for content, but no typed content collections or image pipeline out of the box, and a second toolchain to maintain. |

## Consequences

- Pages ship about 10 KB of JavaScript instead of the React runtime.
- URL parity is a test (`tests/e2e/urls.spec.ts` against the Gatsby URL list).
- Gatsby plugins were replaced by small remark/rehype plugins with unit tests (gists, reading time, scripts).

## Revisit when

An Astro major release drops the content collection glob loader or the static output mode.
