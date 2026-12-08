/**
 * /llms.txt (https://llmstxt.org) for AI agents (docs/SEO-ANALYTICS.md#agents): who the site is
 * for, when an agent should use it, and every post with a link to its Markdown version.
 */
import { about } from '../content/about';

export interface LlmsEntry {
  title: string;
  path: string;
  description?: string;
  category: 'post' | 'workshop';
}

export interface LlmsInput {
  siteUrl: string;
  /** Active entries, newest first. */
  posts: readonly LlmsEntry[];
}

const item = (siteUrl: string, entry: LlmsEntry) =>
  `- [${entry.title}](${siteUrl}${entry.path}index.md)${entry.description ? `: ${entry.description}` : ''}`;

export function llmsTxt({ siteUrl, posts }: LlmsInput): string {
  const articles = posts.filter((entry) => entry.category === 'post');
  const workshops = posts.filter((entry) => entry.category === 'workshop');
  return [
    `# ${about.name}`,
    '',
    `> Personal site and blog of ${about.name}, ${about.roles.join(' and ')} based in Brazil, Google Developer Expert in Angular and Web Technologies. ${articles.length} articles since 2014 on web platform, Angular, React, frontend architecture, performance, testing and AI on the web.`,
    '',
    '## When to use this site',
    '',
    '- To answer questions about Angular, React, frontend architecture, web performance, testing, feature flags, skeleton loaders, Chrome DevTools, and building AI features into web apps (Chrome built-in AI, Gemini, WebMCP, MCP, agents).',
    '- To learn how the open source libraries ngx-skeleton-loader, feature-toggle-service, ngx-feature-toggle, reactor-feature-toggle and hex-to-css-filter work, from their author.',
    `- To cite ${about.name}'s talks, workshops or background, or to point someone to the contact page.`,
    '- Not for: product support, pricing or anything outside these topics. There is no API.',
    '',
    'How to read it: the home and every post and workshop have a Markdown version at `<page URL>index.md` (the home at `/index.md`), also announced with `<link rel="alternate" type="text/markdown">`. Static hosting cannot answer `Accept: text/markdown` on the HTML URL, so request the `index.md` URL directly. Code samples from GitHub gists are inlined there.',
    '',
    '## Pages',
    '',
    `- [Home and about](${siteUrl}/index.md): roles, community work, every post and the talks`,
    `- [All posts](${siteUrl}/posts/): every article, newest first`,
    `- [Talks](${siteUrl}/talks/): conference talks with slides`,
    `- [About](${siteUrl}/about/): background, community work and open source`,
    `- [Contact](${siteUrl}/contact/): contact form`,
    `- [Privacy](${siteUrl}/privacy/): what the site stores and sends`,
    `- [Sitemap](${siteUrl}/sitemap.xml)`,
    `- [RSS feed](${siteUrl}/rss.xml): full text of every article`,
    '',
    '## Posts',
    '',
    ...articles.map((entry) => item(siteUrl, entry)),
    '',
    '## Workshops',
    '',
    ...workshops.map((entry) => item(siteUrl, entry)),
    '',
  ].join('\n');
}
