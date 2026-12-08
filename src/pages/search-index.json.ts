import { getCollection } from 'astro:content';
import { isoDay } from '../lib/format';
import { activeByDate } from '../lib/posts';
import type { SearchEntry } from '../lib/search';

/** Search index of every active post and workshop, newest first (docs/features/SITE.md#search). */
export async function GET() {
  const entries: SearchEntry[] = activeByDate(await getCollection('posts')).map((post) => ({
    title: post.data.title,
    description: post.data.description ?? '',
    tags: post.data.tags,
    date: isoDay(post.data.date),
    path: post.data.path,
  }));
  return new Response(JSON.stringify(entries), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}
