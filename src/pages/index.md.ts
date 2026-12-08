// Markdown version of the home page (docs/SEO-ANALYTICS.md#agents).
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../config/site';
import { homeMarkdown } from '../lib/markdown-page';
import { activeByDate } from '../lib/posts';

export const GET: APIRoute = async () =>
  new Response(
    homeMarkdown({
      siteUrl: site.url,
      posts: activeByDate(await getCollection('posts')).map((post) => ({
        title: post.data.title,
        path: post.data.path,
        date: post.data.date,
      })),
    }),
    { headers: { 'content-type': 'text/markdown; charset=utf-8' } },
  );
