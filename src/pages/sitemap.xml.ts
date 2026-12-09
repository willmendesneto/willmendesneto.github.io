// /sitemap.xml: every indexable page with a lastmod (docs/SEO-ANALYTICS.md).
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../config/site';
import { activeByDate } from '../lib/posts';
import { sitemapXml } from '../lib/sitemap';

/** Pages that list or describe the posts change when a post is published. */
const STATIC_PAGES = [
  '/',
  '/about/',
  '/posts/',
  '/talks/',
  '/workshops/',
  '/contact/',
  '/privacy/',
];

export const GET: APIRoute = async () => {
  const entries = activeByDate(await getCollection('posts'));
  const latest = entries[0]?.data.date ?? new Date();
  return new Response(
    sitemapXml([
      ...STATIC_PAGES.map((path) => ({ loc: new URL(path, site.url).href, lastmod: latest })),
      ...entries.map((post) => ({
        loc: new URL(post.data.path, site.url).href,
        lastmod: post.data.updated ?? post.data.date,
      })),
    ]),
    { headers: { 'content-type': 'application/xml; charset=utf-8' } },
  );
};
