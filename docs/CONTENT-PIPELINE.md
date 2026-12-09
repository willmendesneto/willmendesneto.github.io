<!-- docs-synced-at: 0ad81af35b0c -->

# Content pipeline

**When to read:** before adding a post, changing frontmatter, or touching the Markdown plugins, gists or images.

## Posts

One folder per entry: `content/posts/<slug>/index.md`, with its images next to it. Folders under
`content/posts/_drafts/` follow the same rules: `status` decides, not the folder.

| Field           | Type                 | Notes                                                             |
| --------------- | -------------------- | ----------------------------------------------------------------- |
| `status`        | `active` \| `draft`  | Only `active` publishes, once `date` has come. Default `draft`.   |
| `title`         | string               | Required.                                                         |
| `description`   | string               | Optional. Used in cards, meta description and search.             |
| `date`          | date                 | Publication date; the lists sort by it, newest first.             |
| `updated`       | date                 | Optional. Set when a published post is revised (after `date`).    |
| `path`          | string               | The URL. Normalised to `/x/y/`. Never change it after publishing. |
| `category`      | `post` \| `workshop` | Default `post`. Workshops appear on `/workshops/`.                |
| `lang`          | string               | Default `en`. `pt-br`: `lang="pt-BR"`, `og:locale` `pt_BR`.       |
| `tags`          | string[]             | Shown on cards and posts, searched.                               |
| `redirect_from` | string[]             | Old URLs; each gets a meta refresh page.                          |

Other legacy fields (`layout`, `author`) are ignored. The schema is in `src/content.config.ts`.

## Markdown pipeline

`astro.config.mjs` runs `unified()` from `@astrojs/markdown-remark`:

| Step                                     | Source                                                      | Effect                                                                                                                                               |
| ---------------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `remarkGist`                             | `src/lib/remark/gist.ts`                                    | A paragraph with only `` `gist:user/id` `` or `` `gist:user/id#file` `` becomes code blocks from the cache, plus a link to the gist.                 |
| `remarkReadingTime`                      | `src/lib/remark/reading-time.ts`                            | Sets `minutesRead` for the post header.                                                                                                              |
| `rehype-raw`, `rehypeStripActiveContent` | dependency, `src/lib/remark/rehype-strip-active-content.ts` | Parses raw HTML, then drops `script`, `iframe`, `object`, `embed`, `on*` handlers and `javascript:` URLs. An embedded tweet stays as its blockquote. |
| Prism                                    | `syntaxHighlight: 'prism'`                                  | Token classes only, coloured in `global.css` for both themes.                                                                                        |
| `rehypeExternalLinks`                    | dependency                                                  | External links open in a new tab with `noopener noreferrer`.                                                                                         |
| `rehypeFocusableCode`                    | `src/lib/remark/rehype-focusable-code.ts`                   | `tabindex="0"` on `<pre>`, so keyboard users can scroll code.                                                                                        |
| `rehypeHttpsImages`                      | `src/lib/remark/rehype-https-images.ts`                     | Rewrites `http://` image sources to `https://` and lazy-loads remote images.                                                                         |
| `rehypeHeadingLevels`                    | `src/lib/remark/rehype-heading-levels.ts`                   | Renumbers body headings to start at h2 with no skipped level (posts often start at `###`).                                                           |

## Gists

The build never calls GitHub. `npm run gists` (`scripts/fetch-gists.mjs`) reads every `gist:` reference
in the posts and saves each gist to `content/.gist-cache/<id>.json`. Set `GITHUB_TOKEN` for a higher rate
limit. `--refresh` fetches cached gists again. The script exits 1 when a gist fails. Gists the API cannot serve are listed in `KNOWN_UNAVAILABLE` in the script and skipped (today one: `paulirish/5d52fb081b3570c81e3a`, HTTP 502). A gist that is not
cached renders as a link, and the build logs a warning. Commit the cache with the post.

## Images

Relative images in posts go through `astro:assets`: WebP with `srcset`, constrained layout, widths from
`image.breakpoints`. Animated GIFs are copied as they are. Remote images (Medium, YouTube thumbnails)
stay remote and must be on an origin in the CSP `img-src`.

## Adding a post

1. Create `content/posts/<slug>/index.md` with the fields above and `status: draft`.
2. Add images next to it and reference them relatively.
3. Run `npm run gists` if the post embeds a gist.
4. Set `status: active` to publish. A `date` in the future schedules it (below).
5. Run `npm run og -- <slug>` to make its social card (`public/og/<path>.png`) and commit it.
   Run it again when the title, date or tags change: the card shows them.
6. Run `npm run verify`.

To revise a published post, add `updated:` with the date. It shows as "updated <date>" on the page and
feeds `dateModified`, `article:modified_time` and the sitemap lastmod. Run `npm run og -- <slug>` again
if the title, date or tags changed.

### Scheduling a post

An active post whose `date` is still in the future is left out of everything the build makes: its page,
`/posts`, the home, search, RSS, the sitemap, `llms.txt` and the Markdown twins. `isPublished()` in
`src/lib/posts.ts` decides, and `activeByDate()` uses it, so every listing agrees.

`deploy.yml` also runs every day at 09:30 UTC (06:30 in Brazil). The first daily build on or after the
post's `date` publishes it, and the IndexNow job then pings it, because its sitemap `lastmod` is new.
So to schedule a post:

1. Set `status: active` and the `date` it should appear, for example `'2026-12-14T09:00:00.000Z'`.
   A time before 09:30 UTC goes live with that day's run.
2. Make and commit its social card (`npm run og -- <slug>`) as for any post.
3. Merge it to `main` any day before. Nothing shows until its date.

To publish earlier, change the `date` or run the deploy workflow by hand (Actions › Deploy to GitHub
Pages › Run workflow). GitHub turns scheduled workflows off after 60 days without a commit in the repo;
the Actions tab then shows a button to turn it back on.

### Social cards: what catches a forgotten one

| Where                         | What happens when an active post has no card                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test` / `npm run verify` | `tests/unit/content.test.ts` fails and prints the exact `npm run og -- <folder>` command to run.                                      |
| CI on a pull request          | `ci.yml` runs `npm run og -- --missing` before the gates: the run passes, and a warning on the post's `index.md` asks for the commit. |
| Deploy from `main`            | `deploy.yml` lists missing cards (`--list-missing`), installs Chromium only then, and makes them before `astro build`.                |

So a contributor who forgets still ships a correct page, and the warning says what to commit. A card the
pipeline made is not stored in the repo: it is made again on every deploy until someone commits it.
`npm run og -- --list-missing` prints the posts without a card, with no browser.

## Related documentation

- [features/SITE.md](features/SITE.md)
- [SEO-ANALYTICS.md](SEO-ANALYTICS.md)
