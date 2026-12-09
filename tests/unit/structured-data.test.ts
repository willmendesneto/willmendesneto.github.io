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

  const post = {
    title: 'T',
    path: '/posts/a/',
    datePublished: '2026-11-24T09:00:00.000Z',
    tags: [],
    inLanguage: 'en',
  };

  it('uses datePublished as dateModified and the site card until a post says otherwise', () => {
    const data = buildStructuredData({ title: 'T', description: 'd', path: '/posts/a/', post });
    const posting = graph(data).find((node) => node['@type'] === 'BlogPosting');

    expect(posting).toMatchObject({
      dateModified: '2026-11-24T09:00:00.000Z',
      image: `${site.url}/og.png`,
    });
    expect(posting?.keywords).toBeUndefined();
  });

  it('takes the revision date and the post card when given', () => {
    const data = buildStructuredData({
      title: 'T',
      description: 'd',
      path: '/posts/a/',
      post: { ...post, dateModified: '2026-12-01T00:00:00.000Z', image: '/og/posts/a.png' },
    });
    const posting = graph(data).find((node) => node['@type'] === 'BlogPosting');

    expect(posting).toMatchObject({
      dateModified: '2026-12-01T00:00:00.000Z',
      image: `${site.url}/og/posts/a.png`,
    });
  });

  it('adds a Home › section › post breadcrumb on post pages', () => {
    const data = buildStructuredData({
      title: 'T',
      description: 'd',
      path: '/posts/a/',
      post: { ...post, section: { name: 'Workshops', path: '/workshops/' } },
    });
    const crumbs = graph(data).find((node) => node['@type'] === 'BreadcrumbList');

    expect(crumbs?.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${site.url}/` },
      { '@type': 'ListItem', position: 2, name: 'Workshops', item: `${site.url}/workshops/` },
      { '@type': 'ListItem', position: 3, name: 'T', item: `${site.url}/posts/a/` },
    ]);
  });

  it('makes the about page a ProfilePage about the person', () => {
    const data = buildStructuredData({
      title: 'A',
      description: 'd',
      path: '/about/',
      profile: true,
    });
    const page = graph(data).find((node) => node['@type'] === 'ProfilePage');

    expect(page?.mainEntity).toEqual({ '@id': `${site.url}/#person` });
    expect(types(data)).not.toContain('WebPage');
  });

  it('lists talks as presentations, with a url only when the talk has a link', () => {
    const data = buildStructuredData({
      title: 'Talks',
      description: 'd',
      path: '/talks/',
      talks: [
        { title: 'Talk', links: [{ url: 'https://slides.example/t' }] },
        { title: 'Panel', links: [] },
      ],
    });
    const list = graph(data).find((node) => node['@type'] === 'ItemList');

    expect(list?.itemListElement).toEqual([
      {
        '@type': 'ListItem',
        position: 1,
        item: {
          '@type': 'PresentationDigitalDocument',
          name: 'Talk',
          url: 'https://slides.example/t',
          author: { '@id': `${site.url}/#person` },
        },
      },
      {
        '@type': 'ListItem',
        position: 2,
        item: {
          '@type': 'PresentationDigitalDocument',
          name: 'Panel',
          author: { '@id': `${site.url}/#person` },
        },
      },
    ]);
  });

  it('adds no talk list when the list is empty', () => {
    const data = buildStructuredData({ title: 'T', description: 'd', path: '/talks/', talks: [] });

    expect(types(data)).toEqual(['Person', 'WebSite', 'Blog', 'WebPage']);
  });
});
