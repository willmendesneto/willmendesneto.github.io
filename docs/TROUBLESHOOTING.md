<!-- docs-synced-at: 0ad81af35b0c -->

# Troubleshooting

**When to read:** when install, build, test or run fails on your machine or in CI.

## Environment

### Node version

Required: 24 (`.nvmrc`). With nvm: `nvm use`. The gist script imports a `.ts` file, which needs Node's
built-in type stripping (Node 23.6 or later).

### Install

`npm ci`. Then `npx playwright install chromium webkit` once for the e2e and Lighthouse gates.

## Build

- `[gist] <id> is not in content/.gist-cache`: a post embeds a gist that is not in `content/.gist-cache/`. Run `npm run gists` (set `GITHUB_TOKEN` to avoid the 60 requests per hour limit) and commit the new JSON file.
- `Failed to optimize image ... .gif`: Sharp does not resize animated GIFs. The GIF is served as it is; the warning is expected.
- A frontmatter error names the post: fix the field the Zod schema reports (`src/content.config.ts`).

## Tests

- `http://127.0.0.1:4400 is already used`: another server holds the e2e port. Stop it or set `E2E_PORT`.
- Axe `scrollable-region-focusable`: a new scrollable element needs `tabindex="0"` (code blocks get it from `rehypeFocusableCode`).
- A CSP error in `csp.spec.ts`: a post or component loads a resource from an origin `buildCsp` does not list, or over `http://`.

## Old service worker

Visitors of the Gatsby site may still run its offline service worker. `public/sw.js` replaces it,
clears its caches and unregisters itself, but only while github.io serves without a redirect
([DOMAIN.md](DOMAIN.md), step 3). If someone still sees the old site, a hard reload fixes it.

## Gates in CI but not locally

CI runs Chromium and WebKit with `--with-deps` on Ubuntu. A WebKit failure that does not reproduce on
macOS is usually a font or timing difference: check the uploaded Playwright report.

## Add an entry

Title the problem with the exact error text, then cause, then fix. Link the PR that fixed it.
