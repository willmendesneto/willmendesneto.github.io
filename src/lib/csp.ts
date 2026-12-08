import { createHash } from 'node:crypto';

/**
 * Content Security Policy, delivered as a <meta http-equiv> by BaseLayout (docs/SEO-ANALYTICS.md).
 * Ported from innovacode.io. Build-time only (node:crypto). Any new third-party origin goes into
 * DIRECTIVES below, with a test. A meta CSP ignores frame-ancestors and reporting.
 */
/** Path-limited: only gtag.js (`/gtag/js`) may run, not other Tag Manager containers. */
const GTAG_SCRIPTS = 'https://www.googletagmanager.com/gtag/';
const GA = ['https://*.google-analytics.com', 'https://*.analytics.google.com'];
const FORMSPREE = 'https://formspree.io';
const POST_IMAGES = ['https://cdn-images-1.medium.com', 'https://img.youtube.com'];

/** CSP source expression for an inline script: 'sha256-<base64 of the exact UTF-8 bytes>'. */
export function scriptHash(source: string): string {
  return `'sha256-${createHash('sha256').update(source, 'utf8').digest('base64')}'`;
}

export interface CspOptions {
  /** The only inline script on the site: THEME_BOOT_SNIPPET from src/lib/theme.ts. */
  bootSnippet: string;
}

export function buildCsp({ bootSnippet }: CspOptions): string {
  const directives: [string, ...string[]][] = [
    ['default-src', "'self'"],
    ['script-src', "'self'", scriptHash(bootSnippet), GTAG_SCRIPTS],
    ['style-src', "'self'"],
    // Older posts embed images from Medium's CDN and YouTube thumbnails (docs/CONTENT-PIPELINE.md).
    ['img-src', "'self'", 'data:', ...POST_IMAGES, GA[0], 'https://*.googletagmanager.com'],
    ['font-src', "'self'"],
    ['connect-src', "'self'", FORMSPREE, ...GA, 'https://*.googletagmanager.com'],
    ['form-action', "'self'", FORMSPREE],
    ['base-uri', "'self'"],
    ['object-src', "'none'"],
    ['frame-src', "'none'"],
    ['manifest-src', "'self'"],
  ];
  return directives.map((tokens) => tokens.join(' ')).join('; ');
}
