/**
 * Markdown versions of the pages for AI agents (docs/SEO-ANALYTICS.md#agents). Each post is also
 * published at `<path>index.md`, the home at `/index.md`. The post source is already Markdown; this
 * module only resolves what the HTML pipeline resolves: gists from the cache, local images (no
 * stable URL, so their alt text) and raw script tags.
 */
import { about } from '../content/about';
import { talks } from '../content/talks';
import { filesToShow, gistUrl, parseGistRef, type CachedGist } from './gist';
import { isoDay } from './format';

export type GistLookup = (id: string) => CachedGist | null;

const INLINE_GIST = /^`(gist:[^`]+)`$/;
const LOCAL_IMAGE = /!\[([^\]]*)\]\((?!https?:\/\/)[^)]*\)/g;
const SCRIPT = /<script\b[^>]*>[\s\S]*?<\/script>/gi;

function gistMarkdown(value: string, lookup: GistLookup): string | null {
  const ref = parseGistRef(value);
  if (!ref) return null;
  const link = `[View this gist on GitHub](${gistUrl(ref)})`;
  const gist = lookup(ref.id);
  if (!gist) return link;
  const blocks = filesToShow(gist, ref).map(
    (file) =>
      `\`\`\`${file.language} title="${file.name}"\n${file.content.replace(/\n$/, '')}\n\`\`\``,
  );
  return [...blocks, link].join('\n\n');
}

/** A post body as agents should read it. Code fences are left exactly as written. */
export function postBodyToMarkdown(body: string, lookup: GistLookup): string {
  let fenced = false;
  return body
    .split('\n')
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
      if (fenced || /^\s*(```|~~~)/.test(line)) return line;
      const gist = line.trim().match(INLINE_GIST);
      if (gist) return gistMarkdown(gist[1], lookup) ?? line;
      return line
        .replace(SCRIPT, '')
        .replace(LOCAL_IMAGE, (_match, alt: string) => (alt ? `_Image: ${alt}_` : ''));
    })
    .join('\n')
    .trim();
}

export interface PostMarkdownInput {
  title: string;
  description?: string;
  date: Date;
  url: string;
  tags: readonly string[];
  body: string;
  lookup: GistLookup;
}

export function postMarkdown(input: PostMarkdownInput): string {
  const facts = [
    `- Author: ${about.name}`,
    `- Published: ${isoDay(input.date)}`,
    `- URL: ${input.url}`,
    ...(input.tags.length ? [`- Tags: ${input.tags.join(', ')}`] : []),
  ];
  return [
    `# ${input.title}`,
    '',
    ...(input.description ? [`> ${input.description}`, ''] : []),
    ...facts,
    '',
    postBodyToMarkdown(input.body, input.lookup),
    '',
  ].join('\n');
}

export interface HomeMarkdownInput {
  siteUrl: string;
  posts: readonly { title: string; path: string; date: Date }[];
}

const link = (item: { label: string; href: string }) => `[${item.label}](${item.href})`;

/** The home page facts in Markdown: who Wilson is, every post with its Markdown URL, the talks. */
export function homeMarkdown({ siteUrl, posts }: HomeMarkdownInput): string {
  return [
    `# ${about.name}`,
    '',
    `${about.roles.join(' · ')}. ${about.intro}`,
    '',
    '## About',
    '',
    `- ${link(about.gde)}`,
    `- ${link(about.mvp)}`,
    `- Free e-book ${link(about.ebook)}, ${about.ebookText}`,
    `- Open source contributions: ${about.openSource.map(link).join(', ')}, and own ${link(about.ownProjects)} ${about.ownProjectsText}`,
    `- Video series ${link(about.videos)}. ${about.videosText.join(' ')}`,
    `- Works at ${link(about.company)}`,
    `- Speaker at ${about.events.map(link).join(', ')}`,
    '',
    '## Posts',
    '',
    ...posts.map(
      (post) => `- ${isoDay(post.date)} [${post.title}](${siteUrl}${post.path}index.md)`,
    ),
    '',
    '## Talks',
    '',
    ...talks.map((talk) =>
      talk.links[0] ? `- [${talk.title}](${talk.links[0].url})` : `- ${talk.title}`,
    ),
    '',
    '## More',
    '',
    `- Every post as HTML: ${siteUrl}/posts/`,
    `- Site guide for agents: ${siteUrl}/llms.txt`,
    `- Contact: ${siteUrl}/contact/`,
    '',
  ].join('\n');
}
