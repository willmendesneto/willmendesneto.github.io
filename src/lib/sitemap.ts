import { isoDay } from './format';

/**
 * /sitemap.xml with a lastmod per URL (docs/SEO-ANALYTICS.md). @astrojs/sitemap still writes
 * /sitemap-index.xml, but it has no dates and agents look for /sitemap.xml first.
 */
export interface SitemapUrl {
  loc: string;
  lastmod: Date;
}

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function sitemapXml(urls: readonly SitemapUrl[]): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(
      (url) => `<url><loc>${escape(url.loc)}</loc><lastmod>${isoDay(url.lastmod)}</lastmod></url>`,
    ),
    '</urlset>',
    '',
  ].join('\n');
}
