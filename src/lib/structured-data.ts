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
  tags: readonly string[];
  inLanguage: string;
}

export interface StructuredDataInput {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  post?: PostFacts;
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

  if (!input.noindex && input.post) {
    graph.push({
      '@type': 'BlogPosting',
      '@id': `${url}#post`,
      headline: input.post.title,
      description: input.post.description,
      url,
      mainEntityOfPage: url,
      datePublished: input.post.datePublished,
      inLanguage: input.post.inLanguage,
      keywords: input.post.tags.join(', ') || undefined,
      author: { '@id': personId },
      publisher: { '@id': personId },
      isPartOf: { '@id': blog['@id'] },
      image: new URL('/og.png', site.url).href,
    });
  } else if (!input.noindex) {
    graph.push({
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      name: input.title,
      description: input.description,
      url,
      isPartOf: { '@id': websiteId },
      about: { '@id': personId },
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

/** JSON for a `<script type="application/ld+json">` block: `<` is escaped so text cannot close it. */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
