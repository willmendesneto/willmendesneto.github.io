<!-- docs-synced-at: 0ad81af35b0c -->

# Theme

**When to read:** before changing colours, fonts, shared CSS patterns or the light/dark behaviour.

## Design direction

"Terminal Noir", the same identity as innovacode.io so both sites read as related: a near-black grid
background, Space Grotesk for text, JetBrains Mono for labels and code, mono `// labels`, a teal accent
and pill buttons. The light theme uses the same layout with a white surface and a darker teal that keeps
WCAG AA contrast. Decision: [decisions/0002-design-direction.md](decisions/0002-design-direction.md).

## Tokens

`src/styles/global.css` declares the tokens in Tailwind 4 `@theme` (dark values). Light values override
the same CSS variables under `:root[data-theme='light']`. Without JavaScript, a
`prefers-color-scheme: light` block applies the light values when `data-theme` is missing.

| Token group | Examples                                                   |
| ----------- | ---------------------------------------------------------- |
| Colours     | `bg`, `surface`, `line`, `ink`, `ink-2`, `muted`, `accent` |
| Fonts       | `sans` (Space Grotesk Variable), `mono` (JetBrains Mono)   |
| Layout      | `max-w-page` (1120px), `max-w-prose` (720px), `px-gutter`  |

Components use the token classes (`bg-surface`, `text-ink-2`), never hex values.

## Shared patterns

`.label`, `.card`, `.btn`, `.btn-primary`, `.btn-ghost`, `.icon-btn`, `.field`, `.tag`, `.visually-hidden`,
`.prose` (post body) and the Prism token colours for both themes.

## Light and dark

1. `THEME_BOOT_SNIPPET` (`src/lib/theme.ts`) runs inline in `<head>` before the first paint. It reads `localStorage['wm:theme']`; when it is not `light` or `dark`, it uses `prefers-color-scheme`. It sets `data-theme` on `<html>`.
2. The CSP allows that one inline script by its SHA-256 hash (`src/lib/csp.ts`). Change the snippet and the hash follows at build time.
3. The toggle renders with `visibility: hidden` (its space kept, so no layout shift) and `src/scripts/theme-toggle.ts` shows it, flips the theme, saves the choice, updates its `aria-label` ("Switch to light theme"), and follows system changes while no choice is saved.

## Aurora trail

The home page, and only the home page, draws a soft trail in the Aurora colours (shared with
innovacode.io) that follows the mouse and fades. It runs only with a fine pointer that can hover and
with motion allowed, so phones, tablets and `prefers-reduced-motion: reduce` never start it.
The canvas sits fixed behind the content (`z-index: -1`, no pointer events, `aria-hidden`) and the
frame loop stops once the trail has faded. Dark theme blends it with `screen`, light with `multiply`.

| Part                                                              | File                                          |
| ----------------------------------------------------------------- | --------------------------------------------- |
| Pure logic (enable rule, points, time-based fade, colour parsing) | `src/lib/aurora-trail.ts`                     |
| Canvas drawing and pointer events                                 | `src/scripts/aurora-trail.ts`                 |
| Canvas element, mounted in `src/pages/index.astro`                | `src/components/AuroraTrail.astro`            |
| Colours                                                           | `--color-aurora-*` in `src/styles/global.css` |

## Testing

`tests/unit/theme.test.ts` runs the snippet in a VM (stored choice, system fallback, invalid value,
blocked storage, size under 600 bytes). `tests/e2e/theme.spec.ts` checks no flash, persistence across
reloads and axe in both themes.

## Related documentation

- [ARCHITECTURE.md](ARCHITECTURE.md)
- [SEO-ANALYTICS.md](SEO-ANALYTICS.md) (CSP)
