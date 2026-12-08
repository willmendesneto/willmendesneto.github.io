// Markdown version of every active post at `<path>index.md` (docs/SEO-ANALYTICS.md#agents).
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../../config/site';
import { postMarkdown } from '../../lib/markdown-page';
import { routeParam } from '../../lib/paths';
import { activeByDate, type Post } from '../../lib/posts';
import { readCache } from '../../lib/remark/gist';

export const getStaticPaths = (async () =>
  activeByDate(await getCollection('posts')).map((post) => ({
    params: { path: routeParam(post.data.path) },
    props: { post },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ post: Post }> = ({ props: { post } }) =>
  new Response(
    postMarkdown({
      title: post.data.title,
      description: post.data.description,
      date: post.data.date,
      url: new URL(post.data.path, site.url).href,
      tags: post.data.tags,
      body: post.body ?? '',
      lookup: (id) => readCache(id),
    }),
    { headers: { 'content-type': 'text/markdown; charset=utf-8' } },
  );
