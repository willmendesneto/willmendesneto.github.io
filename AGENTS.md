<!-- docs-synced-at: 0ad81af35b0c -->

# Agent instructions (willmendesneto.github.io)

Instructions for every coding agent and for humans working in this repository. The `docs/` folder is
the source of truth for architecture and conventions; this file tells you when to read what.

## Commands

| Task              | Command                                                      |
| ----------------- | ------------------------------------------------------------ |
| Install           | `npm ci`, then `npx playwright install chromium webkit` once |
| Run locally       | `npm start` (Astro dev server)                               |
| Lint              | `npm run lint`                                               |
| Format check      | `npm run format:check`                                       |
| Types             | `npm run typecheck`                                          |
| Unit tests        | `npm test`                                                   |
| Build             | `npm run build`                                              |
| E2E + axe         | `npm run test:e2e`                                           |
| Lighthouse budget | `npm run lhci`                                               |
| Every gate        | `npm run verify` (the order CI runs them)                    |
| Gist cache        | `npm run gists` after adding a post with a gist              |

Node 24 from .nvmrc. Package manager: npm. Astro 7 + Tailwind 4, TypeScript strict.
Deploy: GitHub Actions publishes `main` to GitHub Pages at https://willmendesneto.dev ([docs/DOMAIN.md](docs/DOMAIN.md)).

## Mandatory for every change to application code

| Step           | Requirement                                                                                                                                                                                                                      |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Before coding  | Read [docs/README.md](docs/README.md) and open every doc its table maps to the paths you will touch. Read the matching `docs/features/*` entry when the area is product-specific. State which docs you read.                     |
| While coding   | Keep the change atomic: no drive-by refactors, no unrelated files. Handle unhappy paths for every new external call. Tests first for behaviour changes; match the conventions in [docs/TESTING-GUIDE.md](docs/TESTING-GUIDE.md). |
| Before handoff | Run `npm run verify` and fix failures; never hand off with a red gate. Update support files in the same PR (below). Summarise what was verified and how.                                                                         |

## Support files travel with the code

A change that makes a doc, rule or template wrong or incomplete fixes it in the same PR. Check
`docs/README.md`'s table for the docs that cover the paths you changed. When nothing needs an update,
say so explicitly in the PR description: `Support files: no update needed`.

## Path to doc routing

See the table in [docs/README.md](docs/README.md). Add a row whenever a new area gets a doc.

## Git

- Branch from `main`; name branches `feat/<slug> or fix/<slug>`.
- Commit only when asked. Never force-push shared branches. Small, reviewable PRs.
- Never commit secrets or `.env*` files. Reference where a secret lives, not its value.

## Content

- Posts live in `content/posts/<slug>/index.md`. `status: active` publishes once `date` has come (a future date schedules it; a daily deploy picks it up), wherever the folder is; `path` is the URL and never changes after publishing.
- A post with a `gist:` embed needs `npm run gists` and the new file in `content/.gist-cache/` committed.
- Every active post needs its social card: run `npm run og -- <folder>` and commit `public/og/<path>.png`
  (run it again when the title, date or tags change). Locally `npm test` fails while a card is missing;
  CI and the deploy make missing cards themselves and warn on the post, so the site never ships without
  one. Details: [docs/CONTENT-PIPELINE.md](docs/CONTENT-PIPELINE.md#adding-a-post).

## Documentation rules

- Feature behaviour lives in `docs/features/`, updated in the same PR as the code.
- Architectural decisions that change a boundary get an ADR in `docs/decisions/`.
- Keep this file under 200 lines; move detail into `docs/`.
