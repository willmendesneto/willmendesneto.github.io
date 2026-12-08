import { describe, expect, it } from 'vitest';
import { sitemapXml } from '../../src/lib/sitemap';

describe('sitemapXml', () => {
  it('lists every URL with its lastmod day', () => {
    const xml = sitemapXml([
      { loc: 'https://willmendesneto.dev/', lastmod: new Date('2026-11-24T09:00:00Z') },
      { loc: 'https://willmendesneto.dev/posts/a&b/', lastmod: new Date('2021-04-22T00:00:00Z') },
    ]);

    expect(xml).toMatch(
      /^<\?xml version="1.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">/,
    );
    expect(xml).toContain(
      '<url><loc>https://willmendesneto.dev/</loc><lastmod>2026-11-24</lastmod></url>',
    );
    expect(xml).toContain('<loc>https://willmendesneto.dev/posts/a&amp;b/</loc>');
    expect(xml.trim().endsWith('</urlset>')).toBe(true);
  });
});
