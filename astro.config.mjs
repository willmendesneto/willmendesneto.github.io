// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import rehypeExternalLinks from 'rehype-external-links';
import { remarkGist } from './src/lib/remark/gist.ts';
import { remarkReadingTime } from './src/lib/remark/reading-time.ts';
import { rehypeFocusableCode } from './src/lib/remark/rehype-focusable-code.ts';
import { rehypeHeadingLevels } from './src/lib/remark/rehype-heading-levels.ts';
import { rehypeHttpsImages } from './src/lib/remark/rehype-https-images.ts';
import { rehypeStripActiveContent } from './src/lib/remark/rehype-strip-active-content.ts';
import rehypeRaw from 'rehype-raw';
import { site } from './src/config/site.ts';
import { redirectPaths } from './src/lib/redirect-paths.ts';

const redirects = redirectPaths();

export default defineConfig({
  site: site.url,
  output: 'static',
  // Post URLs keep the Gatsby shape: /posts/<slug>/ (docs/features/SITE.md).
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'never' },
  // Post pipeline (docs/CONTENT-PIPELINE.md). Prism emits classes only, so code needs no inline
  // styles under the CSP's style-src 'self'; the theme colours live in src/styles/global.css.
  markdown: {
    syntaxHighlight: 'prism',
    processor: unified({
      remarkPlugins: [remarkGist, remarkReadingTime],
      rehypePlugins: [
        // Parse raw HTML in posts first, so every plugin below sees it as elements.
        rehypeRaw,
        rehypeStripActiveContent,
        [rehypeExternalLinks, { target: '_blank', rel: ['noopener', 'noreferrer'] }],
        rehypeFocusableCode,
        rehypeHttpsImages,
        rehypeHeadingLevels,
      ],
    }),
  },
  // Markdown images get srcset and sizes (Gatsby used 320-1920 breakpoints).
  image: { layout: 'constrained', breakpoints: [320, 768, 1024, 1280, 1920] },
  integrations: [
    sitemap({
      // No 404 and no redirect_from pages: both are noindex.
      filter: (page) =>
        !page.endsWith('/404/') && !redirects.has(page.slice(site.url.length) || '/'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    build: { assetsInlineLimit: 0 },
  },
});
