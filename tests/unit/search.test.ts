import { describe, expect, it } from 'vitest';
import { search, terms, type SearchEntry } from '../../src/lib/search';

const entry = (title: string, date: string, extra: Partial<SearchEntry> = {}): SearchEntry => ({
  title,
  description: '',
  tags: [],
  date,
  path: `/posts/${date}/`,
  ...extra,
});

const index = [
  entry('WebMCP — exposing your web app tools to browser agents', '2026-10-09', {
    tags: ['ai', 'chrome'],
  }),
  entry('Agents acting for users', '2026-12-01', { description: 'WebMCP and A2A in context' }),
  entry('Frontend na Era da IA', '2026-11-19', { tags: ['frontend'] }),
  entry('Angular modules', '2016-01-01', { tags: ['angular'] }),
];

describe('terms', () => {
  it('splits on punctuation and lowercases', () => {
    expect(terms('  WebMCP, Agents! ')).toEqual(['webmcp', 'agents']);
  });
});

describe('search', () => {
  it('ranks title hits before newer description hits', () => {
    expect(search(index, 'webmcp').map((result) => result.date)).toEqual([
      '2026-10-09',
      '2026-12-01',
    ]);
  });

  it('ignores accents and case', () => {
    expect(search(index, 'ÉRA')[0]?.title).toBe('Frontend na Era da IA');
  });

  it('matches tags', () => {
    expect(search(index, 'angular').map((result) => result.title)).toEqual(['Angular modules']);
  });

  it('needs every word to match', () => {
    expect(search(index, 'webmcp angular')).toEqual([]);
  });

  it('returns nothing for an empty query', () => {
    expect(search(index, '   ')).toEqual([]);
  });

  it('caps the number of results', () => {
    expect(search(index, 'a', 2)).toHaveLength(2);
  });
});
