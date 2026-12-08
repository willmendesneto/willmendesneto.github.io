<!-- docs-synced-at: 0ad81af35b0c -->

# Documentation index

Start here. The table maps areas of the codebase to the doc you must read before changing them.
Agents and `docs` tooling parse this table, so keep its three columns and the glob syntax.

## If you change X, read Y

| Doc                                                  | Covers                                                  | Paths                                                                                                                                                                                                                         |
| ---------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ARCHITECTURE.md](ARCHITECTURE.md)                   | Modules, boundaries, data flow                          | `src/**`, `astro.config.mjs`                                                                                                                                                                                                  |
| [DEVELOPMENT-STANDARDS.md](DEVELOPMENT-STANDARDS.md) | Language, formatting, imports, errors                   | `src/**`, `astro.config.mjs`, `scripts/**`, `.claude/rules/**`, `.prettierrc.json`, `eslint.config.js`, `tsconfig.json`                                                                                                       |
| [TESTING-GUIDE.md](TESTING-GUIDE.md)                 | Runners, fixtures, what to test, budgets                | `tests/**`, `playwright.config.ts`, `vitest.config.ts`, `lighthouserc.json`, `scripts/serve-dist.mjs`, `scripts/lhci.mjs`                                                                                                     |
| [CODE-REVIEW-STANDARDS.md](CODE-REVIEW-STANDARDS.md) | Review lenses and severity                              | `**`                                                                                                                                                                                                                          |
| [TROUBLESHOOTING.md](TROUBLESHOOTING.md)             | Environment and build problems                          | `package.json`, `.nvmrc`, `**/*.config.*`, `.github/workflows/**`                                                                                                                                                             |
| [features/SITE.md](features/SITE.md)                 | Pages, home, post template, search, contact             | `src/pages/**`, `src/components/**`, `src/layouts/**`, `src/content/**`, `src/assets/**`, `src/config/nav.ts`, `src/scripts/search.ts`, `src/scripts/contact-form.ts`, `src/lib/{search,contact,share,posts,format,paths}.ts` |
| [CONTENT-PIPELINE.md](CONTENT-PIPELINE.md)           | Posts, frontmatter, Markdown plugins, gists, images     | `content/**`, `src/content.config.ts`, `src/lib/remark/**`, `src/lib/gist.ts`, `src/lib/redirect-paths.ts`, `scripts/fetch-gists.mjs`                                                                                         |
| [THEME.md](THEME.md)                                 | Design tokens, light/dark theme, boot snippet           | `src/styles/**`, `src/lib/{theme,aurora-trail}.ts`, `src/scripts/{theme-toggle,aurora-trail}.ts`, `src/components/AuroraTrail.astro`                                                                                          |
| [SEO-ANALYTICS.md](SEO-ANALYTICS.md)                 | Head metadata, JSON-LD, feed, sitemap, CSP, GA4 consent | `src/components/Seo.astro`, `src/lib/csp.ts`, `src/lib/structured-data.ts`, `src/scripts/analytics.ts`, `src/lib/{consent,feed}.ts`, `src/components/ConsentBanner.astro`, `scripts/generate-*.mjs`, `public/**`              |
| [DOMAIN.md](DOMAIN.md)                               | willmendesneto.dev, DNS, HTTPS, Pages, Search Console   | `public/CNAME`, `src/config/site.ts`, `.github/workflows/deploy.yml`                                                                                                                                                          |
| [decisions/](decisions/README.md)                    | Architecture decision records                           | `**`                                                                                                                                                                                                                          |
| [specs/](specs/README.md)                            | Feature specs in progress                               | `**`                                                                                                                                                                                                                          |

## Conventions for this folder

- One topic per file, UPPER-KEBAB-CASE names, H1 is the title, first paragraph says when to read it.
- Each doc starts with a `docs-synced-at` marker; tooling uses it to detect drift against the code.
- Update docs in the same PR as the code they describe. No new top-level doc for routine work; extend an existing one.
