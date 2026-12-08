---
paths: ['src/**/*.astro', 'src/scripts/**/*.ts', 'src/lib/**/*.ts', 'src/styles/**/*.css']
---

# Astro components, scripts and styles

- Components render HTML only. Browser behaviour lives in `src/scripts/*.ts`, loaded from a `<script>` in the component; pure logic lives in `src/lib/*.ts` with Vitest tests and no DOM access.
- Props are an `interface Props` in the frontmatter; defaults in the destructuring.
- No inline code: no `style=""` attributes, no `<style>` blocks that Astro would inline, no inline `<script>` besides `THEME_BOOT_SNIPPET`. The meta CSP (`src/lib/csp.ts`) blocks them. A new third-party origin goes into `buildCsp` with a test.
- Colours, fonts and spacing come from the `@theme` tokens in `src/styles/global.css`, never hex values in components. Both themes must keep WCAG AA contrast.
- Copy that lists posts, talks or workshops reads from the content collection or `src/content/*.ts`, never hardcoded in a page.
- Scripts read text from the DOM (`data-*` attributes); they never hold copy.
