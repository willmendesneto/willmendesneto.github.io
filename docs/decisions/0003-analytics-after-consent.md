# 0003. Load GA4 only after consent

- Status: accepted
- Date: 2026-12-08
- Deciders: site owner

## Context

The Gatsby site loaded Universal Analytics on every visit, which stopped collecting data in 2023. innovacode.io loads GA4 only after the visitor accepts, with no request to Google before that.

## Decision

Port the innovacode.io consent flow: a bottom bar (not a modal), choice stored in `localStorage['wm:consent']`, gtag injected only after "Accept", no ad signals (GA4 anonymises IPs itself). The bar renders only when `site.analyticsId` holds a GA4 id; until the owner creates the stream, the site loads no analytics at all.

## Alternatives considered

| Option                       | Why not                                                                 |
| ---------------------------- | ----------------------------------------------------------------------- |
| GA4 on every visit           | Sets cookies without consent.                                           |
| Cookieless analytics service | A new vendor and account; GA4 matches innovacode.io and Search Console. |
| No analytics                 | The owner wants visit numbers.                                          |

## Consequences

- `tests/e2e/perf.spec.ts` checks that a first visit sends no off-origin request.
- Numbers undercount visitors who decline or never answer.

## Revisit when

The owner moves both sites to another analytics tool, or a consent rule changes.
