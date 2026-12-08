<!-- docs-synced-at: 0ad81af35b0c -->

# SEO, feed, security headers and analytics

**When to read:** before changing the page head, JSON-LD, the feed, the sitemap, the CSP, consent or
analytics, or anything in `public/`.

## Head metadata

`src/components/Seo.astro`: title (`<page> | Wilson Mendes`), description, canonical on `site.url`,
robots, Open Graph and Twitter cards (`/og.png` by default), `article:*` tags on posts, theme colour
and one JSON-LD block. The 404 page is `noindex` with no canonical.

## Structured data

`src/lib/structured-data.ts` builds one `@graph`: `Person`, `WebSite`, `Blog`, plus a `BlogPosting` on
post pages or a `WebPage` elsewhere. Facts only, all from the page or `src/config/site.ts`. Every URL is
absolute on `site.url`.

## Feed and sitemap

- `/rss.xml` (`src/pages/rss.xml.ts`): every active entry with its full HTML (absolute URLs) and the footer "This is an article posted to my blog", as on the Gatsby feed.
- `/sitemap-index.xml` from `@astrojs/sitemap`, without the 404 page. `public/robots.txt` points to it.

## Content Security Policy

GitHub Pages sends no custom headers, so the policy is a `<meta http-equiv>` tag, the second element of
`<head>` (`src/lib/csp.ts`, `buildCsp`). Only built pages carry it: `astro dev` injects CSS as `<style>` tags, which the policy would block. Decision: [decisions/0004-meta-csp.md](decisions/0004-meta-csp.md).

- `script-src 'self'`, the hash of the theme boot snippet, and the Google Tag Manager loader.
- `style-src 'self'`: no inline styles anywhere. Shiki would need them, so code uses Prism classes.
- `img-src` adds Medium and YouTube thumbnails (used by old posts) and the GA origins.
- `connect-src` and `form-action` allow Formspree.
- `frame-src 'none'`: no post embeds an iframe. A new embed needs its origin here and a test.

A meta CSP cannot set `frame-ancestors` or reporting. `tests/e2e/csp.spec.ts` fails on any violation.

## Analytics after consent

GA4 loads only when `site.analyticsId` is set **and** the visitor accepts. Decision:
[decisions/0003-analytics-after-consent.md](decisions/0003-analytics-after-consent.md).

1. `site.analyticsId` empty (today): no banner renders, nothing loads.
2. With an id: `ConsentBanner.astro` shows a bar while no choice is stored (`localStorage['wm:consent']`, `src/lib/consent.ts`).
3. Accept: `src/scripts/analytics.ts` injects gtag with ad signals off (GA4 anonymises IPs itself). Decline: nothing loads.
4. The footer button "privacy choices" reopens the bar.

`tests/e2e/perf.spec.ts` checks that the home sends no request off the site origin and that a post sends no analytics request. Old posts load images from Medium and YouTube; those are images, not tracking.

## The old service worker

The Gatsby site registered an offline service worker at `https://willmendesneto.github.io/sw.js`.
`public/sw.js` replaces it: it clears every cache, unregisters itself and reloads open tabs
(`tests/e2e/seo.spec.ts`). It only reaches old workers while the github.io origin still serves the
new build without a redirect: browsers refuse a redirected service worker script. So the cutover
keeps github.io unredirected for a transition period before the custom domain is set
([DOMAIN.md](DOMAIN.md), step 3). Keep the file until 2027-12.

## Static files

| File                                                          | Made by         |
| ------------------------------------------------------------- | --------------- |
| `public/favicon.svg`                                          | by hand         |
| `public/icon-512.png`, `apple-touch-icon.png`                 | `npm run icons` |
| `public/og.png` (1200×630, < 200 KB)                          | `npm run og`    |
| `public/manifest.webmanifest`, `robots.txt`, `CNAME`, `sw.js` | by hand         |

## Related documentation

- [DOMAIN.md](DOMAIN.md)
- [THEME.md](THEME.md)
