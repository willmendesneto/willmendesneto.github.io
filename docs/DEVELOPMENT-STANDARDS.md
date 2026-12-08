<!-- docs-synced-at: 0ad81af35b0c -->

# Development standards

**When to read:** before writing or reviewing code in this repository. These are the conventions the
code follows; keep new code consistent with them.

## Toolchain

| Concern         | Tool                                                        | Command             |
| --------------- | ----------------------------------------------------------- | ------------------- |
| Framework       | Astro 7 (static output)                                     | `npm run build`     |
| Language        | TypeScript strict (`astro/tsconfigs/strict`)                | `npm run typecheck` |
| Styles          | Tailwind CSS 4 (`@theme` tokens in `src/styles/global.css`) |                     |
| Formatting      | Prettier 3 + `prettier-plugin-astro` (`.prettierrc.json`)   | `npm run format`    |
| Linting         | ESLint 10 flat config (`eslint.config.js`)                  | `npm run lint`      |
| Package manager | npm, `npm ci` from `package-lock.json`                      |                     |
| Node            | 24 (`.nvmrc`)                                               | `nvm use`           |

## File and naming conventions

- Components and layouts: `PascalCase.astro` in `src/components/` and `src/layouts/`. They render HTML only.
- Pages: `src/pages/`; the file name is the route. `[...path].astro` renders every post at its frontmatter `path`.
- Pure logic: `kebab-case.ts` in `src/lib/`, one module per concern, with a unit test in `tests/unit/`.
- Browser behaviour: `src/scripts/*.ts`, one `initX()` per feature, imported from a `<script>` in the component.
- Posts: one kebab-case folder in `content/posts/<slug>/index.md` ([CONTENT-PIPELINE.md](CONTENT-PIPELINE.md)).

### Quality gates

Run these before handing off, in this order. All must pass. `npm run verify` runs them all.

1. `npm run lint`
2. `npm run format:check`
3. `npm run typecheck`
4. `npm test`
5. `npm run build`
6. `npm run test:e2e`
7. `npm run lhci`

### Conventions

- Code style, Astro and testing rules live in `.claude/rules/` and are summarised here. The formatter is the source of truth for layout.
- No inline styles or inline scripts: the meta CSP blocks them ([SEO-ANALYTICS.md](SEO-ANALYTICS.md)).
- Colours and fonts come from the theme tokens ([THEME.md](THEME.md)).
- Commits: imperative subject under 72 characters, body explains why. One logical change per commit.

## Error handling and logging

- Build: a post with invalid frontmatter fails the build (Zod schema in `src/content.config.ts`). A gist missing from the cache renders a link and logs a warning.
- Browser: every `fetch` has a timeout and a visible failure state (contact form, search index). Storage access is wrapped in `try`, because it throws when blocked.
- No runtime logging; `console.warn` only in build-time code.

## Dependencies

- Add a dependency only when the platform or an existing dependency cannot do the job.
- Exact versions for tooling that breaks on minor bumps (Astro, Tailwind, ESLint, Prettier, TypeScript, Vitest, Playwright); `^` for small libraries.

## Git and commits

- Branch from `main`, pattern `feat/<slug>` or `fix/<slug>`.
- Commit messages: Conventional Commits prefix (`feat:`, `fix:`, `docs:`).

## Related documentation

- [TESTING-GUIDE.md](TESTING-GUIDE.md)
- [CODE-REVIEW-STANDARDS.md](CODE-REVIEW-STANDARDS.md)
