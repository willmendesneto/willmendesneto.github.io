<!-- docs-synced-at: 0ad81af35b0c -->

# Content pipeline

**When to read:** before adding a post, changing frontmatter, or touching the Markdown plugins, gists or images.

## Posts

One folder per entry: `content/posts/<slug>/index.md`, with its images next to it. Folders under
`content/posts/_drafts/` follow the same rules: `status` decides, not the folder.

| Field           | Type                 | Notes                                                             |
| --------------- | -------------------- | ----------------------------------------------------------------- |
| `status`        | `active` \| `draft`  | Only `active` publishes. Default `draft`.                         |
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
4. Set `status: active` to publish.
5. Run `npm run og -- <slug>` to make its social card (`public/og/<path>.png`) and commit it. A unit
   test fails while an active post has no card; the page falls back to `/og.png`.
6. Run `npm run verify`.

To revise a published post, add `updated:` with the date. It shows as "updated <date>" on the page and
feeds `dateModified`, `article:modified_time` and the sitemap lastmod. Run `npm run og -- <slug>` again
if the title changed.

## Related documentation

- [features/SITE.md](features/SITE.md)
- [SEO-ANALYTICS.md](SEO-ANALYTICS.md)
