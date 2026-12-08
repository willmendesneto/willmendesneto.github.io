# 0006. Serve the site at willmendesneto.dev

- Status: accepted
- Date: 2026-12-08
- Deciders: site owner

## Context

The site lived at willmendesneto.github.io. The owner registered willmendesneto.dev at the same registrar as innovacode.io and wants the same setup: GitHub Pages, HTTPS, Search Console, GA4.

## Decision

Set `site.url` to `https://willmendesneto.dev`, ship `public/CNAME`, and follow the cutover in [../DOMAIN.md](../DOMAIN.md): DNS first (`.dev` is HSTS preloaded), then the Pages custom domain, Enforce HTTPS, Search Console with Change of Address, and a GA4 stream.

## Alternatives considered

| Option           | Why not                                                    |
| ---------------- | ---------------------------------------------------------- |
| Keep github.io   | The owner wants a personal domain matching innovacode.io.  |
| A different host | GitHub Pages already serves innovacode.io with this setup. |

## Consequences

- github.io links keep working through the Pages redirect while the CNAME stays.
- Canonical URLs, the feed and the sitemap change host; Search Console needs the Change of Address.

## Revisit when

The domain registration lapses or the site moves host. Rollback steps are in DOMAIN.md.
