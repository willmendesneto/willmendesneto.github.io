import { describe, expect, it } from 'vitest';
import { site } from '../../src/config/site';
import { TOPICS, buildStructuredData, serializeJsonLd } from '../../src/lib/structured-data';

type Node = Record<string, unknown>;
const graph = (data: Record<string, unknown>) => data['@graph'] as Node[];
const types = (data: Record<string, unknown>) => graph(data).map((node) => node['@type']);

describe('buildStructuredData', () => {
  it('describes the person, the website and the blog on every page', () => {
    const data = buildStructuredData({ title: 'Talks', description: 'd', path: '/talks/' });

    expect(types(data)).toEqual(['Person', 'WebSite', 'Blog', 'WebPage']);
  });

  it('adds a BlogPosting with absolute URLs on post pages', () => {
    const data = buildStructuredData({
      title: 'T',
      description: 'd',
      path: '/posts/a/',
      post: {
        title: 'T',
        path: '/posts/a/',
        datePublished: '2026-11-24T09:00:00.000Z',
        tags: ['ai'],
        inLanguage: 'en',
      },
    });
    const posting = graph(data).find((node) => node['@type'] === 'BlogPosting');

    expect(posting).toMatchObject({
      headline: 'T',
      url: `${site.url}/posts/a/`,
      datePublished: '2026-11-24T09:00:00.000Z',
      keywords: 'ai',
    });
  });

  it('leaves the page node out on noindex pages', () => {
    const data = buildStructuredData({
      title: '404',
      description: 'd',
      path: '/404/',
      noindex: true,
    });

    expect(types(data)).toEqual(['Person', 'WebSite', 'Blog']);
  });

  it('serialises without a raw "<", so a title cannot close the script block', () => {
    const json = serializeJsonLd({ headline: 'a </script><script>alert(1)</script>' });

    expect(json).not.toContain('<');
    expect(JSON.parse(json)).toEqual({ headline: 'a </script><script>alert(1)</script>' });
  });

  it('describes the person with topics, country and a contact point', () => {
    const data = buildStructuredData({ title: 'Home', description: 'd', path: '/' });
    const person = graph(data).find((node) => node['@type'] === 'Person');

    expect(person).toMatchObject({
      knowsAbout: [...TOPICS],
      address: { '@type': 'PostalAddress', addressCountry: 'BR' },
      contactPoint: { '@type': 'ContactPoint', url: `${site.url}/contact/` },
    });
  });
});
