/**
 * IndexNow ping after a deploy (docs/SEO-ANALYTICS.md, scripts/indexnow.mjs). No imports, so the
 * Node script can load this file directly. Sends the pages that list posts plus every URL whose
 * sitemap lastmod is recent, which covers a new or revised post without pinging all 70 URLs.
 */
export interface SitemapEntry {
  loc: string;
  lastmod?: Date;
}

/** Reads `<loc>` and `<lastmod>` from a sitemap urlset. */
export function parseSitemap(xml: string): SitemapEntry[] {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].flatMap(([, body]) => {
    const loc = body?.match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim();
    if (!loc) return [];
    const lastmod = body?.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    const date = lastmod ? new Date(lastmod) : undefined;
    return [{ loc, lastmod: date && !Number.isNaN(date.getTime()) ? date : undefined }];
  });
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** The home, /posts/ and /rss.xml always; other URLs only when lastmod is within `days`. */
export function urlsToPing(
  entries: SitemapEntry[],
  siteUrl: string,
  now: Date,
  days = 7,
): string[] {
  const always = ['/', '/posts/', '/rss.xml'].map((path) => new URL(path, siteUrl).href);
  const recent = entries
    .filter((entry) => entry.lastmod && now.getTime() - entry.lastmod.getTime() <= days * DAY_MS)
    .map((entry) => entry.loc);
  return [...new Set([...always, ...recent])];
}

/** Body of POST https://api.indexnow.org/indexnow. */
export function indexNowBody(siteUrl: string, key: string, urls: string[]) {
  return {
    host: new URL(siteUrl).host,
    key,
    keyLocation: new URL(`/${key}.txt`, siteUrl).href,
    urlList: urls,
  };
}
