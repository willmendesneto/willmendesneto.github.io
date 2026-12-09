import { site } from '../config/site';

/**
 * Schema.org JSON-LD (docs/SEO-ANALYTICS.md): the person, the website and blog, and a
 * BlogPosting on post pages. Facts only, all already on the page or in src/config/site.ts.
 */
/**
 * Topics the site covers, from the posts. Search engines and agents read them as the person's
 * `knowsAbout` and the home's `keywords` (is-agentic brand-search-accuracy reads them first).
 */
export const TOPICS = [
  'Angular',
  'React',
  'Frontend architecture',
  'Web performance',
  'Web platform',
  'AI on the web',
  'Feature flags',
  'Testing',
] as const;

export interface PostFacts {
  title: string;
  description?: string;
  path: string;
  datePublished: string;
  /** Set when the post was revised (`updated` frontmatter); dateModified falls back to datePublished. */
  dateModified?: string;
  tags: readonly string[];
  inLanguage: string;
  /** Social card of the post (path on this site); defaults to the site card. */
  image?: string;
  /** Listing page the post belongs to, for the breadcrumb. */
  section?: { name: string; path: string };
}

export interface TalkFacts {
  title: string;
  /** Slides first, then a recording or the event page; a talk with none is listed by name. */
  links: readonly { url: string }[];
}

export interface StructuredDataInput {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  post?: PostFacts;
  /** The about page: a ProfilePage about the person instead of a plain WebPage. */
  profile?: boolean;
  /** The talks page: each talk as a PresentationDigitalDocument in an ItemList. */
  talks?: readonly TalkFacts[];
}

export function buildStructuredData(input: StructuredDataInput): Record<string, unknown> {
  const home = new URL('/', site.url).href;
  const url = new URL(input.path, site.url).href;
  const personId = `${home}#person`;
  const websiteId = `${home}#website`;

  const person = {
    '@type': 'Person',
    '@id': personId,
    name: site.name,
    url: home,
    image: new URL('/icon-512.png', site.url).href,
    jobTitle: 'Principal Software Engineer',
    description: site.description,
    knowsAbout: [...TOPICS],
    address: { '@type': 'PostalAddress', addressCountry: 'BR' },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'personal',
      url: new URL('/contact/', site.url).href,
      availableLanguage: ['English', 'Portuguese'],
    },
    sameAs: [site.github, site.linkedin, 'https://twitter.com/willmendesneto'],
  };
  const website = {
    '@type': 'WebSite',
    '@id': websiteId,
    name: site.name,
    url: home,
    description: site.description,
    keywords: TOPICS.join(', '),
    inLanguage: 'en',
    author: { '@id': personId },
  };
  const blog = {
    '@type': 'Blog',
    '@id': `${home}posts/#blog`,
    name: `${site.name} blog`,
    url: new URL('/posts/', site.url).href,
    author: { '@id': personId },
    isPartOf: { '@id': websiteId },
  };
  const graph: Record<string, unknown>[] = [person, website, blog];

  if (input.noindex) return { '@context': 'https://schema.org', '@graph': graph };

  if (input.post) {
    graph.push(blogPosting(input.post, url, personId, blog['@id']));
    graph.push(breadcrumbs(url, input.post));
  } else {
    graph.push({
      '@type': input.profile ? 'ProfilePage' : 'WebPage',
      '@id': `${url}#webpage`,
      name: input.title,
      description: input.description,
      url,
      isPartOf: { '@id': websiteId },
      ...(input.profile ? { mainEntity: { '@id': personId } } : { about: { '@id': personId } }),
    });
  }
  if (input.talks?.length) graph.push(talkList(input.talks, url, personId));

  return { '@context': 'https://schema.org', '@graph': graph };
}

function blogPosting(post: PostFacts, url: string, personId: string, blogId: string) {
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#post`,
    headline: post.title,
    description: post.description,
    url,
    mainEntityOfPage: url,
    datePublished: post.datePublished,
    dateModified: post.dateModified ?? post.datePublished,
    inLanguage: post.inLanguage,
    keywords: post.tags.join(', ') || undefined,
    author: { '@id': personId },
    publisher: { '@id': personId },
    isPartOf: { '@id': blogId },
    image: new URL(post.image ?? '/og.png', site.url).href,
  };
}

/** Home › Posts (or Workshops) › post title. */
function breadcrumbs(url: string, post: PostFacts) {
  const section = post.section ?? { name: 'Posts', path: '/posts/' };
  const items = [
    { name: 'Home', item: new URL('/', site.url).href },
    { name: section.name, item: new URL(section.path, site.url).href },
    { name: post.title, item: url },
  ];
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: items.map((entry, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      ...entry,
    })),
  };
}

function talkList(talks: readonly TalkFacts[], url: string, personId: string) {
  return {
    '@type': 'ItemList',
    '@id': `${url}#talks`,
    name: 'Talks',
    itemListElement: talks.map((talk, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'PresentationDigitalDocument',
        name: talk.title,
        ...(talk.links[0] ? { url: talk.links[0].url } : {}),
        author: { '@id': personId },
      },
    })),
  };
}

/** JSON for a `<script type="application/ld+json">` block: `<` is escaped so text cannot close it. */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
