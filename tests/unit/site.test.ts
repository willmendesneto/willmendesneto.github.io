import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { site } from '../../src/config/site';

describe('site domain', () => {
  it('serves from willmendesneto.dev over HTTPS', () => {
    expect(site.url).toBe('https://willmendesneto.dev');
  });

  it('keeps public/CNAME, robots.txt and the site URL on the same host', () => {
    const host = new URL(site.url).host;

    expect(readFileSync('public/CNAME', 'utf8').trim()).toBe(host);
    expect(readFileSync('public/robots.txt', 'utf8')).toContain(
      `Sitemap: ${site.url}/sitemap-index.xml`,
    );
  });

  it('leaves analytics off until a GA4 id is set', () => {
    expect(site.analyticsId === '' || /^G-[A-Z0-9]+$/.test(site.analyticsId)).toBe(true);
  });

  it('serves the IndexNow key file at the site root with the key as its body', () => {
    expect(site.indexNowKey).toMatch(/^[0-9a-f]{32}$/);
    expect(readFileSync(`public/${site.indexNowKey}.txt`, 'utf8')).toBe(site.indexNowKey);
  });
});
