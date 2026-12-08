import { describe, expect, it } from 'vitest';
import { activeByDate, byYear, type Post } from '../../src/lib/posts';

function entry(id: string, date: string, extra: Partial<Post['data']> = {}): Post {
  return {
    id,
    collection: 'posts',
    data: {
      title: id,
      date: new Date(date),
      path: `/posts/${id}/`,
      status: 'active',
      category: 'post',
      lang: 'en',
      tags: [],
      redirect_from: [],
      ...extra,
    },
  } as Post;
}

describe('activeByDate', () => {
  it('sorts newest first', () => {
    const result = activeByDate([entry('old', '2015-01-01'), entry('new', '2026-11-24')]);

    expect(result.map((post) => post.id)).toEqual(['new', 'old']);
  });

  it('leaves drafts out', () => {
    const result = activeByDate([
      entry('a', '2020-01-01'),
      entry('b', '2021-01-01', { status: 'draft' }),
    ]);

    expect(result.map((post) => post.id)).toEqual(['a']);
  });

  it('filters by category when one is given', () => {
    const items = [entry('p', '2020-01-01'), entry('w', '2014-12-14', { category: 'workshop' })];

    expect(activeByDate(items, 'workshop').map((post) => post.id)).toEqual(['w']);
    expect(activeByDate(items, 'post').map((post) => post.id)).toEqual(['p']);
  });
});

describe('byYear', () => {
  it('groups sorted posts by their publication year, newest year first', () => {
    const groups = byYear([
      entry('a', '2026-11-24'),
      entry('b', '2026-01-02'),
      entry('c', '2025-05-05'),
    ]);

    expect(groups.map((group) => [group.year, group.posts.length])).toEqual([
      [2026, 2],
      [2025, 1],
    ]);
  });
});
