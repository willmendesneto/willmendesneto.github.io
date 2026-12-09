<!-- docs-synced-at: 0ad81af35b0c -->

# SEO, feed, security headers and analytics

**When to read:** before changing the page head, JSON-LD, the feed, the sitemap, the CSP, consent or
analytics, or anything in `public/`.

## Head metadata

`src/components/Seo.astro`: title (`<page> | Wilson Mendes`), description, canonical on `site.url`,
robots, Open Graph and Twitter cards (`/og.png` by default), `article:*` tags on posts, theme colour
and one JSON-LD block. The 404 page is `noindex` with no canonical. The same set as innovacode.io:

- Indexable pages: `robots` `index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1`.
- `application-name` and `author` are the site name; `og:locale` is `en_US`, `pt_BR` on posts with
  `lang: pt-br` (`locale` prop).
- Social image: `og:image:alt` and `twitter:image:alt` (`imageAlt` prop), plus `og:image:width` 1200 and
  `og:image:height` 630 for the site's own cards.
- Posts with `updated` frontmatter add `article:modified_time`.

## Social cards

`npm run og` (`scripts/generate-og.mjs`) renders the 1200x630 cards in Playwright's Chromium, in the
site's look: `public/og.png` for the site, and one card per active post and workshop at
`public/og/<path>.png` (`/posts/foo/` → `/og/posts/foo.png`, `src/lib/og.ts`) with the title, the date
and up to three tags. `npm run og -- <folder>` makes one card. The PNGs are committed (about 50 KB
each, the script fails above 200 KB); the build only reads them. `PostLayout.astro` falls back to
`/og.png` when a card is missing. A forgotten card is caught three times: the unit test locally, CI and
the deploy, which both make it (`--missing`); see
[CONTENT-PIPELINE.md](CONTENT-PIPELINE.md#social-cards-what-catches-a-forgotten-one).

## Search Console

Domain property `willmendesneto.dev` (every subdomain, http and https), verified by a `TXT` record
`google-site-verification=…` at the registrar ([DOMAIN.md](DOMAIN.md)). Keep the record: removing it
drops the verification. `https://willmendesneto.dev/sitemap-index.xml` is submitted there. Check the
JSON-LD with the Rich Results Test after a deploy.

## Structured data

`src/lib/structured-data.ts` builds one `@graph`: `Person`, `WebSite`, `Blog`, then per page:

| Page        | Nodes                                                                                                                                                |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Post        | `BlogPosting` (`dateModified` = `updated` or the publication date, `image` = the post card) and a `BreadcrumbList` Home › Posts or Workshops › title |
| `/about/`   | `ProfilePage` with `mainEntity` the person (Google's profile page result)                                                                            |
| `/talks/`   | `WebPage` and an `ItemList` of `PresentationDigitalDocument`, one per talk with its slides URL                                                       |
| Other pages | `WebPage` about the person                                                                                                                           |
| 404         | none beyond the three site nodes                                                                                                                     |

Facts only, all from the page, `src/content/talks.ts` or `src/config/site.ts`. Every URL is absolute on
`site.url`.

## Feed and sitemap

- `/rss.xml` (`src/pages/rss.xml.ts`): every active entry with its full HTML (absolute URLs) and the footer "This is an article posted to my blog", as on the Gatsby feed. Each item lists its tags as `<category>`; the channel has `<language>en</language>` and an `atom:link rel="self"` (the W3C validator asks for it).
- `/sitemap.xml` (`src/pages/sitemap.xml.ts`) with lastmod (`updated`, else `date`) for the static pages and every active post, and `/sitemap-index.xml` from `@astrojs/sitemap`, both without the 404 and redirect pages. `public/robots.txt` lists both.

## Bing Webmaster Tools and IndexNow

The site is in Bing Webmaster Tools (imported from Search Console); Bing's index also feeds DuckDuckGo
and ChatGPT search. After every deploy the `indexnow` job in `.github/workflows/deploy.yml` runs
`scripts/indexnow.mjs`: it reads the live `/sitemap.xml` and sends the home, `/posts/`, `/rss.xml`
and every URL with a lastmod in the last 7 days to `api.indexnow.org` (`src/lib/indexnow.ts`). The
key is `site.indexNowKey`, public by design and served as `public/<key>.txt`; to rotate it, change
both. A failed ping is a workflow warning, not a failure: the pages are live and the sitemap still
lists them. `node scripts/indexnow.mjs --dry-run` prints the request without sending it.

## security.txt

`/.well-known/security.txt` (RFC 9116, `src/lib/security-txt.ts`): contact page, preferred languages,
canonical URL and GitHub's private vulnerability reporting as the policy. `Expires` is one year after
the build, so every deploy renews it; deploy at least once a year. The deploy workflow uploads the
artifact with `include-hidden-files: true`, because `actions/upload-pages-artifact` drops dot folders
by default.

## Agents

What the site offers AI agents, measured with https://is-agentic.com (`npx is-agentic willmendesneto.dev`).
It scans public URLs only, so run it after a deploy.

| Signal                                                                                                                        | Where                                                                                  | is-agentic check                                                               |
| ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Markdown version of the home and every post at `<path>index.md`, announced with `<link rel="alternate" type="text/markdown">` | `src/lib/markdown-page.ts`, `src/pages/index.md.ts`, `src/pages/[...path]/index.md.ts` | content for agents                                                             |
| `/llms.txt` with a "When to use this site" section and every post                                                             | `src/lib/llms.ts`, `src/pages/llms.txt.ts`                                             | agent-instruction, agentic-search-specific                                     |
| `/sitemap.xml` with lastmod                                                                                                   | `src/lib/sitemap.ts`, `src/pages/sitemap.xml.ts`                                       | sitemap                                                                        |
| `/about/`, `/contact/`, `/privacy/` with 500+ characters                                                                      | `src/pages/`                                                                           | trust-anchors                                                                  |
| 404 with status 404 and a Markdown recovery block                                                                             | `src/pages/404.astro`                                                                  | agent-friendly-404                                                             |
| Person JSON-LD with `knowsAbout`, address and contact point; `keywords`; `is-agentic-site-type: content`                      | `src/lib/structured-data.ts`, `src/components/Seo.astro`                               | json-ld, org-schema-completeness, brand-search-accuracy, metadata-completeness |
| `robots.txt` welcomes AI crawlers and points to llms.txt                                                                      | `public/robots.txt`                                                                    | —                                                                              |

Not possible on GitHub Pages: `markdown-negotiation-vary` (answering `Accept: text/markdown` on the
HTML URL with `Vary: Accept`) needs response headers; agents use the `index.md` URLs instead. A
Markdown body on the 404 response needs the same. The API checks (OpenAPI, JSON errors, MCP server,
CLI) do not apply: the site has no API.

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

The id is `G-VST5T2ELQJ`, the web stream of the blog's existing GA4 property (the same Analytics
account as the old Universal Analytics id), so the history stays in one property.

1. `site.analyticsId` empty: no banner renders, nothing loads.
2. With an id (today): `ConsentBanner.astro` shows a bar while no choice is stored (`localStorage['wm:consent']`, `src/lib/consent.ts`).
3. Accept: `src/scripts/analytics.ts` injects gtag with ad signals off (GA4 anonymises IPs itself). Decline: nothing loads.
4. The footer button "privacy choices" reopens the bar.

`tests/e2e/consent.spec.ts` checks that the banner asks first, that nothing loads before a choice or after Decline, and that gtag loads after Accept (the tests abort every Google request). `tests/e2e/perf.spec.ts` checks that the home sends no request off the site origin and that a post sends no analytics request. Old posts load images from Medium and YouTube; those are images, not tracking.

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
