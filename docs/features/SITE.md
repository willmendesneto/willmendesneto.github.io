<!-- docs-synced-at: 0ad81af35b0c -->

# Site (`/`)

> **Current state:** Astro site with the home as the personal page, 61 active posts and 1 workshop, search, light/dark theme, contact form. Deployed by GitHub Actions to https://willmendesneto.dev.

## When to read this doc

- You add or change a page, the post layout or a component
- You change the home copy, the talks list, search or the contact form
- You change SEO, RSS or redirects (also read [SEO-ANALYTICS.md](../SEO-ANALYTICS.md))

## Routes

| Route                         | Purpose                                                                           | Source                                                     |
| ----------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `/`                           | Home: hero, about me, latest posts with search, talks and workshops, contact CTA  | `src/pages/index.astro`                                    |
| `/posts/`                     | Every active post, newest first, grouped by year, with a filter box               | `src/pages/posts.astro`                                    |
| `/posts/<slug>/`              | One post (any `frontmatter.path`)                                                 | `src/pages/[...path].astro`                                |
| `/talks/`                     | Every talk, newest first: events and links (slides, video, event), no dates       | `src/pages/talks.astro`                                    |
| `/workshops/`                 | Every workshop, newest first, same card as talks (`SessionCard.astro`)            | `src/pages/workshops.astro`                                |
| `/about/`                     | About me (same text as the home block, highlights, links)                         | `src/pages/about.astro`                                    |
| `/contact/`                   | Contact form (Formspree)                                                          | `src/pages/contact.astro`                                  |
| `/privacy/`                   | What the site stores and sends (keep in step with consent, theme and form code)   | `src/pages/privacy.astro`                                  |
| `/index.md`, `<path>index.md` | Markdown versions of the home and of every post, for agents                       | `src/pages/index.md.ts`, `src/pages/[...path]/index.md.ts` |
| `/llms.txt`                   | Site guide for AI agents                                                          | `src/pages/llms.txt.ts`                                    |
| `/sitemap.xml`                | Sitemap with lastmod dates                                                        | `src/pages/sitemap.xml.ts`                                 |
| `/rss.xml`                    | Feed of active posts, full content                                                | `src/pages/rss.xml.ts`                                     |
| `/search-index.json`          | Search index of active posts and workshops                                        | `src/pages/search-index.json.ts`                           |
| `/sitemap-index.xml`          | Sitemap (`@astrojs/sitemap`), 404 left out                                        | `astro.config.mjs`                                         |
| 404                           | `404.html`, noindex: the "Lost in /dev/null" tank and a Markdown guide for agents | `src/pages/404.astro`                                      |

Header navigation (`src/config/nav.ts`): about (`/about/`), posts, talks, workshops, contact, theme toggle. The footer links privacy.
The about text lives in `src/components/AboutText.astro`, shared by the home and `/about/` (titled "About Me").

## 404

GitHub Pages serves `404.html` for any unknown URL, with status 404. The page keeps "Page not found",
links to all posts and the home, and the Markdown guide for agents. Its card is the "Lost in /dev/null"
tank: glyph water and floating 4·0·4 digits that slosh when the reader drags the browser window, drags
across the water, shakes the phone or presses Shake. Freeze turns the water to ice that shaking breaks. Drawing, inputs and motion rules: [THEME.md](../THEME.md#404-tank).

## Breadcrumbs

Every page but the home and the 404 opens with a breadcrumb trail (`src/components/Breadcrumbs.astro`) in
place of the mono `// section` label: `// home / posts` on a listing or page, `// home / posts / <title>`
(or `workshops`) on a post. It is a `nav` named "Breadcrumb" with an ordered list; every item but the last
is a link, and the last carries `aria-current="page"`. A long post title stays on one line and is
truncated with an ellipsis (the full title is the `h1` right below). Posts also describe the same trail
as a `BreadcrumbList` in their JSON-LD ([SEO-ANALYTICS.md](../SEO-ANALYTICS.md)).

## Home

The home is also the page people land on to find Wilson, so it keeps the full about-me content.

| Section         | Component / data                                                                                        |
| --------------- | ------------------------------------------------------------------------------------------------------- |
| Hero            | name, roles, photo (`src/assets/profile.png`), intro, CTAs, `whoami` card (`terminal`) — `about.ts`     |
| About me        | GDE, MVP, e-book, open source, Code Quick Tips, company, events — `about.ts`; highlight cards — `facts` |
| Latest posts    | 6 newest active posts (`activeByDate(..., 'post')`), `Search` in dropdown mode                          |
| Talks/workshops | 3 newest of each from `src/content/talks.ts`, links to the dedicated pages                              |
| Contact CTA     | link to `/contact/`                                                                                     |

On desktop (mouse, motion allowed) the home also draws the Aurora mouse trail behind the content: `AuroraTrail.astro`, see [THEME.md](../THEME.md#aurora-trail).

Only the owner changes the facts in `about.ts`.

## Post page

`src/layouts/PostLayout.astro` uses the full page width (1120 px) like every other page, so the
breadcrumb and title line up with the logo. From 1280 px wide the body is a 720 px reading column,
and a post with two or more sections shows an "on this page" list of its `h2`/`h3` headings in a
sticky column beside the body. Below 1280 px the list is hidden and the body fills the page width, like the other pages. The page has a
breadcrumb (home / posts or workshops / title), title, long date, "updated" date when the frontmatter
has `updated`, reading time (remark plugin), tags,
the Markdown body in `.prose`, share links (X, LinkedIn, Facebook, WhatsApp as plain URLs from
`src/lib/share.ts`), and links to the older and newer entry of the same category. Posts with
`lang: pt-br` get `lang="pt-BR"` on the article; the UI stays English.

## Search

- Index: `/search-index.json` (title, description, tags, date, path), built from the collection.
- Matching (`src/lib/search.ts`): every word must appear in title, description or tags; case and accents are ignored; title hits rank first, then newer posts; up to 8 results.
- Home (`mode="dropdown"`): the index is fetched on first focus; results appear under the box; arrows move through them, Escape clears. A live region announces the count.
- `/posts/` (`mode="list"`): filters the list already on the page, hides empty year groups, keeps `?q=` in the URL.
- Without JavaScript the form submits `GET /posts/?q=`, and `/posts/` shows every post.

## Contact

The form posts to `https://formspree.io/f/mjyrknrn` (`site.formspreeId`). Formspree delivers to `me@willmendesneto.dev`, a registrar forward to the owner's inbox, as innovacode.io does with its own alias. Without JavaScript it posts
natively. With JavaScript (`src/scripts/contact-form.ts`) it validates (`src/lib/contact.ts`), posts
with `fetch` (15 s timeout) and shows the result in a status region; on failure the values stay.

## Redirects

Each `redirect_from` entry becomes a page with `<meta http-equiv="refresh">` and a canonical link to
the new path (GitHub Pages cannot send 301s). The old `willmendesneto.github.io` URLs redirect to
`willmendesneto.dev` through GitHub Pages ([DOMAIN.md](../DOMAIN.md)).

## Data flow

| Data             | Source                                        |
| ---------------- | --------------------------------------------- |
| Posts            | `getCollection('posts')` + `src/lib/posts.ts` |
| About me         | `src/content/about.ts`                        |
| Talks, workshops | `src/content/talks.ts` (`talks`, `workshops`) |
| Site settings    | `src/config/site.ts`                          |

### Talks and workshops

`src/content/talks.ts` holds one entry per talk or workshop (`Session`: title, links, events), even
when it was given at several events. Order is by the last time it was given, newest first; the site
shows no dates, so the order in the file is the only record of it. To add one: put it at the top. A
talk given again moves to the top with the new event first in `events`. Links: slides first, then a
recording, then the event page; an entry with no public link shows its title as plain text. Workshop
posts (`category: workshop`) keep their own pages; link to them from the workshop's entry.

## Analytics

GA4 after consent, off while `site.analyticsId` is empty ([SEO-ANALYTICS.md](../SEO-ANALYTICS.md)).

## Testing

| Area                       | Where                                                     |
| -------------------------- | --------------------------------------------------------- |
| URL parity with Gatsby     | `tests/e2e/urls.spec.ts`, `tests/fixtures/urls.json`      |
| Home, dedicated pages      | `tests/e2e/home.spec.ts`, `tests/e2e/pages.spec.ts`       |
| Search                     | `tests/unit/search.test.ts`, `tests/e2e/search.spec.ts`   |
| Contact                    | `tests/unit/contact.test.ts`, `tests/e2e/contact.spec.ts` |
| Post ordering, share links | `tests/unit/posts.test.ts`, `tests/unit/share.test.ts`    |
| Talks and workshops data   | `tests/unit/talks.test.ts`                                |
| Breadcrumbs, page copy     | `tests/e2e/breadcrumbs.spec.ts`                           |

## Key source files

- `src/pages/index.astro`, `src/pages/posts.astro`, `src/pages/[...path].astro`
- `src/layouts/BaseLayout.astro`, `src/layouts/PostLayout.astro`
- `src/content/about.ts`, `src/content/talks.ts`
- `src/lib/posts.ts`, `src/lib/search.ts`

## Related documentation

- [ARCHITECTURE](../ARCHITECTURE.md)
- [CONTENT-PIPELINE](../CONTENT-PIPELINE.md)
- [THEME](../THEME.md)
