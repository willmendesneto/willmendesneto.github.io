import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection, render } from 'astro:content';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { site } from '../config/site';
import { absolutize, feedFooter } from '../lib/feed';
import { activeByDate } from '../lib/posts';

export async function GET(context: APIContext) {
  const origin = (context.site ?? new URL(site.url)).origin;
  const host = new URL(origin).host;
  const container = await AstroContainer.create();
  const posts = activeByDate(await getCollection('posts'), 'post');
  const items = await Promise.all(
    posts.map(async (post) => {
      const { Content } = await render(post);
      const link = new URL(post.data.path, origin).href;
      const html = await container.renderToString(Content);
      return {
        title: post.data.title,
        link,
        pubDate: post.data.date,
        description: post.data.description,
        content: absolutize(html, origin) + feedFooter(link, host),
        categories: post.data.tags,
      };
    }),
  );
  return rss({
    title: site.rssTitle,
    description: site.description,
    site: origin,
    items,
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    // The self link and language the W3C feed validator asks for.
    customData: `<language>en</language><atom:link href="${origin}/rss.xml" rel="self" type="application/rss+xml"/>`,
  });
}
