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

| Token group | Examples                                                                     |
| ----------- | ---------------------------------------------------------------------------- |
| Colours     | `bg`, `surface`, `line`, `ink`, `ink-2`, `muted`, `accent`, `ice` (404 tank) |
| Fonts       | `sans` (Space Grotesk Variable), `mono` (JetBrains Mono)                     |
| Layout      | `max-w-page` (1120px), `max-w-prose` (720px), `px-gutter`                    |

Components use the token classes (`bg-surface`, `text-ink-2`), never hex values.

## Shared patterns

`.label`, `.link` (inline text link outside `.prose`: accent, underlined, semibold; links in `.prose`
look the same), `.card`, `.btn`, `.btn-primary`, `.btn-ghost`, `.icon-btn`, `.field`, `.tag`, `.visually-hidden`,
`.prose` (post body) and the Prism token colours for both themes.

## Menu

`.nav-link` styles the header menu items. The current page (`aria-current="page"`) is a bold pill filled
with the accent colour and `on-accent` text; a page inside a section (a post under posts,
`aria-current="true"`) is a bold pill with an accent border and an 18% accent tint. Hover turns other
items accent. Both themes use their own accent and `on-accent` tokens, so contrast stays AA.

Motion: a pressed item sinks to 94% scale. Moving between pages uses a cross-document view transition
(`@view-transition { navigation: auto; }`, CSS only): the page crossfades in 220 ms and the current pill
(`view-transition-name: nav-current`) slides from the old item to the new one in 380 ms. Browsers without
view transitions load the next page as before. All of it is off under `prefers-reduced-motion: reduce`.

## Cursor

`.cursor` is a terminal cursor (`_`) after the header logo `<willmendesneto/>` and on the last prompt line
of the home `whoami` card. It blinks in steps every 1.6 s (`cursor-blink`), and stays on, without
blinking, under `prefers-reduced-motion: reduce`. The card's lines come from `terminal` in
`src/content/about.ts`.

## Light and dark

1. `THEME_BOOT_SNIPPET` (`src/lib/theme.ts`) runs inline in `<head>` before the first paint. It reads `localStorage['wm:theme']`; when it is not `light` or `dark`, it uses `prefers-color-scheme`. It sets `data-theme` on `<html>`.
2. The CSP allows that one inline script by its SHA-256 hash (`src/lib/csp.ts`). Change the snippet and the hash follows at build time.
3. The toggle renders with `visibility: hidden` (its space kept, so no layout shift) and `src/scripts/theme-toggle.ts` shows it, flips the theme, saves the choice, updates its `aria-label` ("Switch to light theme"), and follows system changes while no choice is saved.
4. A click crossfades the change: `theme-toggle.ts` puts `.theme-fading` on `<html>` for `THEME_FADE_MS` (450 ms, `src/lib/theme.ts`) plus a 50 ms margin. While it is there, `global.css` transitions background, text, border, fill, stroke and shadow colours on every element, and the toggle's new icon turns in (rotate and scale). The class then goes away, so hover transitions keep their own timing. With `prefers-reduced-motion: reduce` the theme flips instantly and no class is set. A change of the system setting, or the first paint, never fades. Picked from three options (circle reveal, crossfade, scanline) on 2026-12-09: the crossfade works in every browser with CSS alone.

## Aurora trail

The home page, and only the home page, draws a soft trail in the Aurora colours (shared with
innovacode.io) that follows the mouse and fades. It runs only with a fine pointer that can hover and
with motion allowed, so phones, tablets and `prefers-reduced-motion: reduce` never start it.
The canvas sits fixed behind the content (`z-index: -1`, no pointer events, `aria-hidden`) and the
frame loop stops once the trail has faded.

Each theme sets its own look through `--trail-*` custom properties in `src/styles/global.css`:

| Theme | Colours                                 | Canvas composite | Peak alpha | CSS blend  |
| ----- | --------------------------------------- | ---------------- | ---------- | ---------- |
| Dark  | the Aurora palette (`--color-aurora-*`) | `lighter`        | 0.11       | `screen`   |
| Light | deeper tones (blue, teal, amber, red)   | `source-over`    | 0.11       | `multiply` |

Added light (`lighter`) turns white where glows overlap, and white disappears under `multiply` on the
pale ground, so the light theme paints the colours instead. The script reads the tokens each time a
new trail starts, so switching the theme applies to the next mouse move.

| Part                                                              | File                                   |
| ----------------------------------------------------------------- | -------------------------------------- |
| Pure logic (enable rule, points, time-based fade, colour parsing) | `src/lib/aurora-trail.ts`              |
| Canvas drawing and pointer events                                 | `src/scripts/aurora-trail.ts`          |
| Canvas element, mounted in `src/pages/index.astro`                | `src/components/AuroraTrail.astro`     |
| Colours, alpha, composite and blend per theme                     | `--trail-*` in `src/styles/global.css` |

## Hero decode

On the home page the name in the `<h1>` decodes: random code glyphs (`<>/{}[]=+*#01$%&;:`) resolve
left to right into "Wilson Mendes" in 1.1 s, like a build finishing (option B of the animation canvas,
picked 2026-12-09). The real name is always the heading's text, so readers, search engines and
visitors without JavaScript get it from the first frame. While `data-decode-state="playing"`, the
text turns transparent but keeps its box (no layout shift) and an `aria-hidden` overlay draws the
resolved part in ink and the pending glyphs in the accent. It plays on the first visit of
a tab (`sessionStorage['wm:hero-decoded']`) and again on every reload (performance navigation type
`reload`). Coming back to the home from another page, or through back and forward, does not replay
it, so it never stands between a reader and the content mid-visit. It never plays with
`prefers-reduced-motion: reduce`.

| Part                                                 | File                         |
| ---------------------------------------------------- | ---------------------------- |
| Pure logic (frame at a given progress, when to play) | `src/lib/hero-decode.ts`     |
| Timer, session flag, reload check, DOM updates       | `src/scripts/hero-decode.ts` |
| Markup (`data-decode`, overlay spans)                | `src/pages/index.astro`      |
| `.decode`, `.decode-glyphs` and the playing state    | `src/styles/global.css`      |

## 404 tank

The 404 page (`src/pages/404.astro`) is a terminal card, `~/404 — /dev/null`, whose bottom is a tank of
water drawn with mono glyphs (`~ ≈ ·`) in the accent colour. The digits 4·0·4 float on it in JetBrains
Mono, tilt with the slope and drift downhill. Picked on 2026-12-11 from three prototypes (glyph aquarium,
crashed pile, oscilloscope), after a "Lost at Sea" 404 that sloshes when the browser window is shaken.

| Input                       | Effect                                                                     |
| --------------------------- | -------------------------------------------------------------------------- |
| Dragging the browser window | `screenX`/`screenY`, polled every frame: the water lags behind the window  |
| Dragging across the water   | The pointer movement sloshes it the same way                               |
| Shaking a phone             | `devicemotion` over 12 m/s² (without gravity), at most one push per 200 ms |
| Shake button                | Six alternating pushes, for keyboard and touch                             |
| Freeze button               | `SIGSTOP`: the water turns to ice (`aria-pressed`); press again to resume  |

On iOS Safari motion events need the reader's permission, which can only be asked from a tap: the
first press of Shake asks for it. A refusal changes nothing, the button still works. On touch screens
the status line says "Shake your phone, or tap Shake."

While frozen, the water and the digits stop and turn to the `ice` colour. Each shake adds cracks
(capped per push); at 700 the ice breaks into glyph shards, the water runs again and the status line
says "SIGCONT: the ice broke." (`crackIce`, about three presses of Shake).

The heading, the copy, the links and the agents' guide sit in the HTML over a canvas that is
`aria-hidden`; nothing depends on the script. The tank (canvas and controls) comes after the copy
in the DOM, so the heading is read first. On phones (under 768 px) CSS shows the tank first, under the
window bar and above the copy, so the digits and the Shake and Freeze buttons are in view on arrival.
From 768 px the tank fills the card behind the copy and the card's bottom padding is the water's room
(`waterTop` starts the water under the copy). Either way the card has its final size before the
script runs (no layout shift). The status line (`role="status"`) says
"Making waves in /dev/null." after the first push; its copy comes from `data-msg-*` on the card.
The script redraws only while the water moves, then keeps a cheap frame loop that only reads the
window position. With `prefers-reduced-motion: reduce` it draws one still frame and the controls stay
hidden. Colours come from the theme tokens and follow a theme switch.

| Part                                                                 | File                      |
| -------------------------------------------------------------------- | ------------------------- |
| Pure model (waves, slosh, digits, window and phone shake, ice)       | `src/lib/dev-null.ts`     |
| Canvas drawing, frame loop, window polling, pointer, motion, buttons | `src/scripts/dev-null.ts` |
| Markup, copy and status messages (`data-msg-*`)                      | `src/pages/404.astro`     |
| `.dev-null*` layout (water room, canvas, controls), `--color-ice`    | `src/styles/global.css`   |

## Testing

`tests/unit/theme.test.ts` runs the snippet in a VM (stored choice, system fallback, invalid value,
blocked storage, size under 600 bytes). `tests/e2e/theme.spec.ts` checks no flash, persistence across
reloads, the crossfade (class, 0.45 s transition, class removed afterwards), the instant switch with
reduced motion and axe in both themes. `tests/unit/hero-decode.test.ts` and
`tests/e2e/hero-decode.spec.ts` cover the decode (frames, accessible name, replay on reload only, reduced
motion, no layout shift). `tests/unit/dev-null.test.ts` and `tests/e2e/not-found.spec.ts` cover the 404
tank (waves, limits, digits, window shake, controls, reduced motion, axe in both themes).

## Related documentation

- [ARCHITECTURE.md](ARCHITECTURE.md)
- [SEO-ANALYTICS.md](SEO-ANALYTICS.md) (CSP)
