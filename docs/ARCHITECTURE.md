<!-- docs-synced-at: 0ad81af35b0c -->

# Architecture

**When to read:** before adding a module, changing a boundary between modules, or touching how data
flows in and out of the system.

## What this project is

Personal website and blog of Wilson Mendes: the home page is the personal page (about me, latest
posts, talks, workshops), and the blog holds every post since 2014. It is a static
[Astro](https://astro.build) 7 build with Tailwind CSS 4 and TypeScript strict, deployed by GitHub
Actions to GitHub Pages at https://willmendesneto.dev ([DOMAIN.md](DOMAIN.md)). It shares its design
direction and quality gates with innovacode.io, but no code. Why: [decisions/](decisions/README.md).

## Modules

| Module                  | Responsibility                                                                                                   | Doc                                                                                              |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `content/posts/`        | Markdown posts and workshops, one folder per entry with `index.md` and its images                                | [CONTENT-PIPELINE.md](CONTENT-PIPELINE.md)                                                       |
| `content/.gist-cache/`  | GitHub gists the posts embed, fetched by `npm run gists`; the build never calls GitHub                           | [CONTENT-PIPELINE.md](CONTENT-PIPELINE.md)                                                       |
| `src/content.config.ts` | The `posts` content collection and its frontmatter schema                                                        | [CONTENT-PIPELINE.md](CONTENT-PIPELINE.md)                                                       |
| `src/pages/`            | One file per URL: home, posts, talks, workshops, contact, 404, the post catch-all, feed, search index            | [features/SITE.md](features/SITE.md)                                                             |
| `src/layouts/`          | `BaseLayout` (head, CSP, theme boot, header, footer) and `PostLayout`                                            | [features/SITE.md](features/SITE.md)                                                             |
| `src/components/`       | Astro components. They render HTML only; behaviour lives in `src/scripts/`                                       | [features/SITE.md](features/SITE.md)                                                             |
| `src/content/`          | Typed copy that is not a post: `about.ts` (home), `talks.ts`                                                     | [features/SITE.md](features/SITE.md)                                                             |
| `src/config/`           | `site.ts` (URL, names, ids), `nav.ts`                                                                            | [DOMAIN.md](DOMAIN.md)                                                                           |
| `src/lib/`              | Pure TypeScript with unit tests: posts, paths, search, theme, CSP, feed, share, contact, JSON-LD, remark plugins | One doc per area in the router                                                                   |
| `src/scripts/`          | Browser modules: theme toggle, search, contact form, analytics after consent                                     | [THEME.md](THEME.md), [features/SITE.md](features/SITE.md), [SEO-ANALYTICS.md](SEO-ANALYTICS.md) |
| `src/styles/global.css` | Tailwind entry, `@theme` tokens for both themes, shared patterns, post prose, Prism colours                      | [THEME.md](THEME.md)                                                                             |
| `public/`               | Served as is: icons, OG image, robots, manifest, CNAME, the old service worker kill switch                       | [SEO-ANALYTICS.md](SEO-ANALYTICS.md)                                                             |
| `scripts/`              | Node scripts: static server for e2e, Lighthouse runner, gist cache, icon and OG generators                       | [TESTING-GUIDE.md](TESTING-GUIDE.md)                                                             |

## Boundaries

- Content lives in Markdown under `content/posts/` and in `src/content/*.ts`; pages never hardcode post data.
- `status: active` publishes an entry once its `date` has come (`isPublished()` in `src/lib/posts.ts`; a daily deploy picks up scheduled posts); `path` in frontmatter is its URL (with a trailing slash).
- Logic that can run without a browser lives in `src/lib/` and has no DOM access. `src/scripts/` wires it to the page.
- No inline code: the meta CSP (`src/lib/csp.ts`) allows one inline script, the theme boot snippet, by hash. Every external origin is listed in `buildCsp`.
- Only `main` deploys, and every deploy runs the full CI gates first.

## Data flow

1. Build: the glob loader reads `content/posts/**/index.md`; the Markdown pipeline (unified, `@astrojs/markdown-remark`) turns gists into code, adds reading time, strips raw scripts, highlights code with Prism classes and optimises images.
2. `src/pages/[...path].astro` renders each active entry at its `path`, plus a meta refresh page for each `redirect_from`.
3. `/posts/`, `/workshops/`, the home, `/rss.xml` and `/search-index.json` read the same collection through `src/lib/posts.ts` (active only, newest first).
4. Page load: the boot snippet sets `data-theme` before first paint. Module scripts add the toggle, search, contact form and (with consent and an id) GA4.

## External services

| Service                  | Used for                              | Configured in                            | Failure behaviour                                            |
| ------------------------ | ------------------------------------- | ---------------------------------------- | ------------------------------------------------------------ |
| GitHub Pages and Actions | Hosting, HTTPS, CI and deploy         | `.github/workflows/`, Settings › Pages   | A red gate blocks the deploy; the live site stays.           |
| DNS registrar            | `willmendesneto.dev` records          | Registrar panel ([DOMAIN.md](DOMAIN.md)) | —                                                            |
| Formspree                | Contact form (`mjyrknrn`)             | `site.formspreeId`                       | The form keeps the values and says the message was not sent. |
| Google Analytics 4       | Visit statistics, after consent only  | `site.analyticsId` (empty: off)          | A blocked or failed load is ignored.                         |
| GitHub Gists API         | `npm run gists` only, never the build | `scripts/fetch-gists.mjs`                | The gist renders as a link; the script exits 1.              |

## Build and runtime

- Build: `npm run build` into `dist/`. Node 24 (`.nvmrc`), npm.
- No server-side rendering and no service worker (`public/sw.js` only removes the Gatsby one).

## Known constraints

- GitHub Pages sends no custom headers, so the CSP is a `<meta>` tag (no `frame-ancestors`, no reporting) and redirects are meta refresh pages.
- One gist (`paulirish/5d52fb081b3570c81e3a`) fails on the GitHub API with HTTP 502 and renders as a link.
- Animated GIFs in posts are served as they are (Sharp does not resize them).

## Related documentation

- [DEVELOPMENT-STANDARDS.md](DEVELOPMENT-STANDARDS.md)
- [TESTING-GUIDE.md](TESTING-GUIDE.md)
- [decisions/](decisions/README.md)
