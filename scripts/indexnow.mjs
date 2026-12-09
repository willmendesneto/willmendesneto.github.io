// Pings IndexNow (Bing and the other IndexNow engines) with the pages that changed, after the
// deploy job publishes (docs/SEO-ANALYTICS.md). Reads the live /sitemap.xml, so it must run after
// the deploy. Usage: node scripts/indexnow.mjs [--dry-run]. A failed ping only warns: the pages are
// already live and crawlers still find them through the sitemap.
import { site } from '../src/config/site.ts';
import { indexNowBody, parseSitemap, urlsToPing } from '../src/lib/indexnow.ts';

const SITE = site.url;
const dryRun = process.argv.includes('--dry-run');
const warn = (message) => console.log(`::warning::IndexNow: ${message}`);

const key = site.indexNowKey;

try {
  const sitemap = await fetch(`${SITE}/sitemap.xml`, { signal: AbortSignal.timeout(15_000) });
  if (!sitemap.ok) throw new Error(`sitemap answered ${sitemap.status}`);
  const urls = urlsToPing(parseSitemap(await sitemap.text()), SITE, new Date());
  const body = indexNowBody(SITE, key, urls);
  if (dryRun) {
    console.log(JSON.stringify(body, null, 2));
    process.exit(0);
  }
  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  // 200 and 202 both mean accepted; 202 while the key is still being checked.
  if (response.status === 200 || response.status === 202) {
    console.log(`IndexNow accepted ${urls.length} URL(s) (HTTP ${response.status})`);
  } else {
    warn(`HTTP ${response.status} ${await response.text()}`);
  }
} catch (error) {
  // A timeout is an unknown outcome, not a rejection: the next deploy pings again.
  warn(error instanceof Error ? error.message : String(error));
}
