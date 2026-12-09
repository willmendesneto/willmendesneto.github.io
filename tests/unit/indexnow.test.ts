import { describe, expect, it } from 'vitest';
import { indexNowBody, parseSitemap, urlsToPing } from '../../src/lib/indexnow';

const xml = `<?xml version="1.0"?><urlset>
<url><loc>https://x.dev/</loc><lastmod>2026-12-01</lastmod></url>
<url><loc>https://x.dev/posts/new/</loc><lastmod>2026-12-07</lastmod></url>
<url><loc>https://x.dev/posts/old/</loc><lastmod>2020-01-01</lastmod></url>
<url><loc>https://x.dev/posts/undated/</loc></url>
<url><loc>https://x.dev/posts/bad/</loc><lastmod>not a date</lastmod></url>
</urlset>`;
const now = new Date('2026-12-08T12:00:00Z');

describe('parseSitemap', () => {
  it('reads every loc, with lastmod when it is a valid date', () => {
    const entries = parseSitemap(xml);

    expect(entries.map((entry) => entry.loc)).toHaveLength(5);
    expect(entries[1]?.lastmod?.toISOString()).toBe('2026-12-07T00:00:00.000Z');
    expect(entries[3]?.lastmod).toBeUndefined();
    expect(entries[4]?.lastmod).toBeUndefined();
  });

  it('returns nothing for a body that is not a sitemap', () => {
    expect(parseSitemap('<html>502 Bad Gateway</html>')).toEqual([]);
  });
});

describe('urlsToPing', () => {
  it('sends the listing pages and the recently changed URLs, once each', () => {
    expect(urlsToPing(parseSitemap(xml), 'https://x.dev', now)).toEqual([
      'https://x.dev/',
      'https://x.dev/posts/',
      'https://x.dev/rss.xml',
      'https://x.dev/posts/new/',
    ]);
  });

  it('still sends the listing pages when the sitemap is empty', () => {
    expect(urlsToPing([], 'https://x.dev', now)).toHaveLength(3);
  });
});

describe('indexNowBody', () => {
  it('names the host and the key file on the site', () => {
    expect(indexNowBody('https://x.dev', 'abc', ['https://x.dev/'])).toEqual({
      host: 'x.dev',
      key: 'abc',
      keyLocation: 'https://x.dev/abc.txt',
      urlList: ['https://x.dev/'],
    });
  });
});
