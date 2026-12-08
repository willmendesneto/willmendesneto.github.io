// /llms.txt for AI agents (docs/SEO-ANALYTICS.md#agents).
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../config/site';
import { llmsTxt } from '../lib/llms';
import { activeByDate } from '../lib/posts';

export const GET: APIRoute = async () =>
  new Response(
    llmsTxt({
      siteUrl: site.url,
      posts: activeByDate(await getCollection('posts')).map((post) => ({
        title: post.data.title,
        path: post.data.path,
        description: post.data.description,
        category: post.data.category,
      })),
    }),
    { headers: { 'content-type': 'text/plain; charset=utf-8' } },
  );
