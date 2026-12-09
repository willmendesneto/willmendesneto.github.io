import { normalizePath } from './paths';

/**
 * Social card of a post (docs/SEO-ANALYTICS.md): a 1200x630 PNG per active post, made by
 * `npm run og` and committed under public/og/. The file name follows the post URL, which never
 * changes after publishing: /posts/foo/ → /og/posts/foo.png.
 */
export function ogImagePath(postPath: string): string {
  return `/og${normalizePath(postPath).replace(/\/$/, '')}.png`;
}

/** Open Graph locale of a post's language: the two pt-br posts get pt_BR, the rest en_US. */
export function ogLocale(lang: string): string {
  return lang.toLowerCase() === 'pt-br' ? 'pt_BR' : 'en_US';
}

/** Schema.org `inLanguage` (BCP 47) for a post's `lang` frontmatter. */
export function bcp47(lang: string): string {
  return lang.toLowerCase() === 'pt-br' ? 'pt-BR' : 'en';
}
